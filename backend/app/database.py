
import secrets
import string
from contextlib import AsyncExitStack
from typing import Any, Dict, List, Optional

from libsql_client import create_client
from app.config import settings


# =========================================================
# TURSO CONFIGURATION
# =========================================================

if not settings.turso_database_url:
    raise RuntimeError("TURSO_DATABASE_URL is missing")

if not settings.turso_auth_token:
    raise RuntimeError("TURSO_AUTH_TOKEN is missing")

# Use HTTPS because the current Turso connection works over HTTP.
# libsql-client 0.3.1 does not support transaction()
# with HTTP/HTTPS connections.

DATABASE_URL = settings.turso_database_url.replace(
    "libsql://",
    "https://",
)

DATABASE_AUTH_TOKEN = settings.turso_auth_token


# =========================================================
# DATABASE CLIENT - REUSABLE CLIENT
# =========================================================

_database_client = None
_database_exit_stack: Optional[AsyncExitStack] = None


async def connect_database():
    """
    Open one reusable Turso HTTP client during application startup.
    Safe to call more than once.
    """

    global _database_client
    global _database_exit_stack

    if _database_client is not None:
        return _database_client

    exit_stack = AsyncExitStack()

    try:
        client = await exit_stack.enter_async_context(
            create_client(
                DATABASE_URL,
                auth_token=DATABASE_AUTH_TOKEN,
            )
        )

        _database_client = client
        _database_exit_stack = exit_stack

        return _database_client

    except Exception:
        await exit_stack.aclose()
        raise


async def close_database():
    """
    Close the reusable Turso client during application shutdown.
    """

    global _database_client
    global _database_exit_stack

    if _database_exit_stack is not None:
        await _database_exit_stack.aclose()

    _database_client = None
    _database_exit_stack = None


def get_database_client():
    """
    Return the existing database client.
    """

    if _database_client is None:
        raise RuntimeError(
            "Database client is not initialized. "
            "Call connect_database() during application startup."
        )

    return _database_client


# =========================================================
# RESULT CONVERTER
# =========================================================

def rows_as_dicts(result) -> List[Dict[str, Any]]:

    if result is None:
        return []

    columns = getattr(result, "columns", None)
    rows = getattr(result, "rows", None)

    if columns is None or rows is None:
        return []

    column_names = list(columns)

    converted = []

    for row in rows:
        converted.append({
            column_names[index]: value
            for index, value in enumerate(row)
            if index < len(column_names)
        })

    return converted


# =========================================================
# EXECUTE SQL
# =========================================================

async def execute(
    sql: str,
    args: Optional[List[Any]] = None,
):

    client = get_database_client()

    return await client.execute(
        sql,
        args or [],
    )


# =========================================================
# FETCH ALL
# =========================================================

async def fetch_all(
    sql: str,
    args: Optional[List[Any]] = None,
) -> List[Dict[str, Any]]:

    result = await execute(sql, args)

    return rows_as_dicts(result)


# =========================================================
# FETCH ONE
# =========================================================

async def fetch(
    sql: str,
    args: Optional[List[Any]] = None,
) -> Optional[Dict[str, Any]]:

    rows = await fetch_all(sql, args)

    return rows[0] if rows else None


# =========================================================
# TABLE EXISTS
# =========================================================

async def table_exists(table_name: str) -> bool:

    row = await fetch(
        """
        SELECT name
        FROM sqlite_master
        WHERE type = 'table'
          AND name = ?
        LIMIT 1
        """,
        [table_name],
    )

    return row is not None


# =========================================================
# GET TABLE COLUMNS
# =========================================================

async def get_table_columns(
    table_name: str,
) -> List[str]:

    safe_name = table_name.replace('"', '""')

    result = await execute(
        f'PRAGMA table_info("{safe_name}")'
    )

    rows = rows_as_dicts(result)

    return [
        str(row["name"])
        for row in rows
        if row.get("name")
    ]


# =========================================================
# ADD COLUMN IF MISSING
# =========================================================

async def add_column_if_missing(
    table_name: str,
    column_name: str,
    column_definition: str,
):

    columns = await get_table_columns(table_name)

    if column_name not in columns:

        safe_table = table_name.replace('"', '""')
        safe_column = column_name.replace('"', '""')

        await execute(
            f'ALTER TABLE "{safe_table}" '
            f'ADD COLUMN "{safe_column}" {column_definition}'
        )


# =========================================================
# MIGRATION HELPER
# =========================================================

async def migrate_table_columns(
    table_name: str,
    columns: Dict[str, str],
):
    """
    Check existing columns once, then add only missing columns.
    Reduces unnecessary Turso HTTP requests during startup.
    """

    safe_table = table_name.replace('"', '""')

    existing_columns = set(
        await get_table_columns(table_name)
    )

    for column_name, definition in columns.items():

        if column_name in existing_columns:
            continue

        safe_column = column_name.replace('"', '""')

        await execute(
            f'ALTER TABLE "{safe_table}" '
            f'ADD COLUMN "{safe_column}" {definition}'
        )

        existing_columns.add(column_name)


# =========================================================
# CREATE INDEX
# =========================================================

async def create_index(
    index_name: str,
    table_name: str,
    columns: str,
    unique: bool = False,
):

    safe_index = index_name.replace('"', '""')
    safe_table = table_name.replace('"', '""')

    unique_sql = "UNIQUE" if unique else ""

    await execute(
        f"""
        CREATE {unique_sql} INDEX IF NOT EXISTS "{safe_index}"
        ON "{safe_table}" ({columns})
        """
    )


# =========================================================
# CHECK DUPLICATE DATA BEFORE UNIQUE INDEX
# =========================================================

async def ensure_unique_index(
    index_name: str,
    table_name: str,
    columns: str,
    duplicate_query: str,
    duplicate_args: Optional[List[Any]] = None,
):

    duplicate = await fetch(
        duplicate_query,
        duplicate_args,
    )

    if duplicate:
        raise RuntimeError(
            f"Cannot create unique index '{index_name}'. "
            f"Duplicate data exists in table '{table_name}'. "
            f"Please clean duplicate records before restarting."
        )

    await create_index(
        index_name=index_name,
        table_name=table_name,
        columns=columns,
        unique=True,
    )


# =========================================================
# USERS TABLE
# =========================================================

async def create_users_table():

    await execute(
        """
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            role TEXT DEFAULT 'admin',
            is_active INTEGER DEFAULT 1,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
        """
    )


# =========================================================
# WEDDINGS TABLE
# =========================================================

async def create_weddings_table():

    await execute(
        """
        CREATE TABLE IF NOT EXISTS weddings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            groom_name TEXT,
            bride_name TEXT,
            slug TEXT UNIQUE,
            wedding_date TEXT,
            wedding_time TEXT,
            venue TEXT,
            address TEXT,
            phone TEXT,
            message TEXT,
            design TEXT DEFAULT 'floral3d',
            status TEXT DEFAULT 'draft',
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
        """
    )


# =========================================================
# WEDDING SETTINGS TABLE
# =========================================================

async def create_wedding_settings_table():

    await execute(
        """
        CREATE TABLE IF NOT EXISTS wedding_settings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            wedding_id INTEGER NOT NULL,

            groom_name TEXT,
            bride_name TEXT,

            groom_father_name TEXT,
            groom_mother_name TEXT,
            bride_father_name TEXT,
            bride_mother_name TEXT,

            groom_image TEXT,
            groom_image_public_id TEXT,

            bride_image TEXT,
            bride_image_public_id TEXT,

            couple_video TEXT,
            couple_video_public_id TEXT,

            wedding_date TEXT,
            wedding_time TEXT,
            venue TEXT,
            address TEXT,
            map_url TEXT,
            phone TEXT,
            message TEXT,

            cover_image TEXT,
            background_image TEXT,

            background_color TEXT,
            primary_color TEXT,
            secondary_color TEXT,
            text_color TEXT,
            accent_color TEXT,
            border_color TEXT,
            card_background_color TEXT,

            font_family TEXT,
            font_size TEXT,

            overlay_color TEXT,
            overlay_opacity REAL DEFAULT 0.25,

            background_position TEXT,
            background_size TEXT,

            background_video TEXT,
            background_music TEXT,
            video_url TEXT,
            intro_video_url TEXT,
            music_url TEXT,
            video_opacity REAL DEFAULT 0.2,

            flower_animation INTEGER DEFAULT 1,
            flower_color TEXT,
            flower_density INTEGER DEFAULT 20,
            flower_image TEXT,
            flower_position TEXT,

            updated_at TEXT DEFAULT CURRENT_TIMESTAMP,

            FOREIGN KEY (wedding_id)
                REFERENCES weddings(id)
                ON DELETE CASCADE
        )
        """
    )


# =========================================================
# WEDDING EVENTS TABLE
# =========================================================

async def create_wedding_events_table():

    await execute(
        """
        CREATE TABLE IF NOT EXISTS wedding_events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            wedding_id INTEGER NOT NULL,
            title TEXT NOT NULL,
            event_date TEXT,
            event_time TEXT,
            location TEXT,
            description TEXT,
            session TEXT DEFAULT 'morning',
            sort_order INTEGER DEFAULT 0,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,

            FOREIGN KEY (wedding_id)
                REFERENCES weddings(id)
                ON DELETE CASCADE
        )
        """
    )


# =========================================================
# GUESTS TABLE
# =========================================================

async def create_guests_table():

    await execute(
        """
        CREATE TABLE IF NOT EXISTS guests (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            wedding_id INTEGER NOT NULL,
            name TEXT NOT NULL,
            phone TEXT,
            email TEXT,
            group_name TEXT,
            invitation_code TEXT,
            invitation_token TEXT UNIQUE,
            invitation_type TEXT DEFAULT 'individual',
            max_guests INTEGER DEFAULT 1,
            invitation_title TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP,

            FOREIGN KEY (wedding_id)
                REFERENCES weddings(id)
                ON DELETE CASCADE
        )
        """
    )


# =========================================================
# RSVP TABLE
# =========================================================

async def create_rsvps_table():

    await execute(
        """
        CREATE TABLE IF NOT EXISTS rsvps (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            wedding_id INTEGER NOT NULL,
            guest_id INTEGER,
            guest_name TEXT NOT NULL,
            phone TEXT,
            attendance TEXT,
            guests_count INTEGER DEFAULT 1,
            message TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP,

            FOREIGN KEY (wedding_id)
                REFERENCES weddings(id)
                ON DELETE CASCADE,

            FOREIGN KEY (guest_id)
                REFERENCES guests(id)
                ON DELETE SET NULL
        )
        """
    )


# =========================================================
# GALLERY TABLE
# =========================================================

async def create_gallery_table():

    await execute(
        """
        CREATE TABLE IF NOT EXISTS gallery (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            wedding_id INTEGER NOT NULL,
            image_url TEXT NOT NULL,
            caption TEXT,
            sort_order INTEGER DEFAULT 0,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,

            FOREIGN KEY (wedding_id)
                REFERENCES weddings(id)
                ON DELETE CASCADE
        )
        """
    )


# =========================================================
# PROJECT IMAGES TABLE
# =========================================================

async def create_project_images_table():

    await execute(
        """
        CREATE TABLE IF NOT EXISTS project_images (
            public_id TEXT PRIMARY KEY,
            wedding_id INTEGER NOT NULL,
            category TEXT DEFAULT 'gallery',
            image_url TEXT NOT NULL,
            sort_order INTEGER DEFAULT 0,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            image_type TEXT,
            title TEXT,
            description TEXT,

            FOREIGN KEY (wedding_id)
                REFERENCES weddings(id)
                ON DELETE CASCADE
        )
        """
    )


# =========================================================
# MIGRATE WEDDINGS
# =========================================================

async def migrate_weddings():

    await migrate_table_columns(
        "weddings",
        {
            "name": "TEXT",
            "groom_name": "TEXT",
            "bride_name": "TEXT",
            "slug": "TEXT",
            "wedding_date": "TEXT",
            "wedding_time": "TEXT",
            "venue": "TEXT",
            "address": "TEXT",
            "phone": "TEXT",
            "message": "TEXT",
            "design": "TEXT DEFAULT 'floral3d'",
            "status": "TEXT DEFAULT 'draft'",
            "created_at": "TEXT",
            "updated_at": "TEXT",
        },
    )


# =========================================================
# MIGRATE WEDDING SETTINGS
# =========================================================

async def migrate_wedding_settings():

    await migrate_table_columns(
        "wedding_settings",
        {
            "wedding_id": "INTEGER",

            "groom_name": "TEXT",
            "bride_name": "TEXT",

            "groom_father_name": "TEXT",
            "groom_mother_name": "TEXT",
            "bride_father_name": "TEXT",
            "bride_mother_name": "TEXT",

            "groom_image": "TEXT",
            "groom_image_public_id": "TEXT",

            "bride_image": "TEXT",
            "bride_image_public_id": "TEXT",

            "couple_video": "TEXT",
            "couple_video_public_id": "TEXT",

            "wedding_date": "TEXT",
            "wedding_time": "TEXT",
            "venue": "TEXT",
            "address": "TEXT",
            "map_url": "TEXT",
            "phone": "TEXT",
            "message": "TEXT",

            "cover_image": "TEXT",
            "background_image": "TEXT",

            "background_color": "TEXT",
            "primary_color": "TEXT",
            "secondary_color": "TEXT",
            "text_color": "TEXT",
            "accent_color": "TEXT",
            "border_color": "TEXT",
            "card_background_color": "TEXT",

            "font_family": "TEXT",
            "font_size": "TEXT",

            "overlay_color": "TEXT",
            "overlay_opacity": "REAL DEFAULT 0.25",

            "background_position": "TEXT",
            "background_size": "TEXT",

            "background_video": "TEXT",
            "background_music": "TEXT",
            "video_url": "TEXT",
            "intro_video_url": "TEXT",
            "music_url": "TEXT",
            "video_opacity": "REAL DEFAULT 0.2",

            "flower_animation": "INTEGER DEFAULT 1",
            "flower_color": "TEXT",
            "flower_density": "INTEGER DEFAULT 20",
            "flower_image": "TEXT",
            "flower_position": "TEXT",

            "updated_at": "TEXT",
        },
    )


# =========================================================
# MIGRATE EVENTS
# =========================================================

async def migrate_wedding_events():

    await migrate_table_columns(
        "wedding_events",
        {
            "wedding_id": "INTEGER",
            "title": "TEXT",
            "event_date": "TEXT",
            "event_time": "TEXT",
            "location": "TEXT",
            "description": "TEXT",
            "session": "TEXT DEFAULT 'morning'",
            "sort_order": "INTEGER DEFAULT 0",
            "created_at": "TEXT",
        },
    )


# =========================================================
# MIGRATE GUESTS
# =========================================================

async def migrate_guests():

    await migrate_table_columns(
        "guests",
        {
            "wedding_id": "INTEGER",
            "name": "TEXT",
            "phone": "TEXT",
            "email": "TEXT",
            "group_name": "TEXT",
            "invitation_code": "TEXT",
            "invitation_token": "TEXT",
            "invitation_type": "TEXT DEFAULT 'individual'",
            "max_guests": "INTEGER DEFAULT 1",
            "invitation_title": "TEXT",
            "created_at": "TEXT",
            "updated_at": "TEXT",
        },
    )


# =========================================================
# MIGRATE RSVPS
# =========================================================

async def migrate_rsvps():

    await migrate_table_columns(
        "rsvps",
        {
            "wedding_id": "INTEGER",
            "guest_id": "INTEGER",
            "guest_name": "TEXT",
            "phone": "TEXT",
            "attendance": "TEXT",
            "guests_count": "INTEGER DEFAULT 1",
            "message": "TEXT",
            "created_at": "TEXT",
            "updated_at": "TEXT",
        },
    )


# =========================================================
# MIGRATE GALLERY
# =========================================================

async def migrate_gallery():

    await migrate_table_columns(
        "gallery",
        {
            "wedding_id": "INTEGER",
            "image_url": "TEXT",
            "caption": "TEXT",
            "sort_order": "INTEGER DEFAULT 0",
            "created_at": "TEXT",
        },
    )


# =========================================================
# MIGRATE PROJECT IMAGES
# =========================================================

async def migrate_project_images():

    await migrate_table_columns(
        "project_images",
        {
            "wedding_id": "INTEGER",
            "category": "TEXT DEFAULT 'gallery'",
            "image_url": "TEXT",
            "image_type": "TEXT",
            "title": "TEXT",
            "description": "TEXT",
            "sort_order": "INTEGER DEFAULT 0",
            "created_at": "TEXT",
        },
    )


# =========================================================
# CREATE DATABASE INDEXES
# =========================================================

async def create_database_indexes():

    # -----------------------------------------------------
    # NORMAL INDEXES
    # -----------------------------------------------------

    indexes = [
        (
            "idx_settings_wedding_id",
            "wedding_settings",
            "wedding_id",
        ),
        (
            "idx_events_wedding_id",
            "wedding_events",
            "wedding_id",
        ),
        (
            "idx_guests_wedding_id",
            "guests",
            "wedding_id",
        ),
        (
            "idx_rsvps_wedding_id",
            "rsvps",
            "wedding_id",
        ),
        (
            "idx_gallery_wedding_id",
            "gallery",
            "wedding_id",
        ),
        (
            "idx_project_images_wedding_id",
            "project_images",
            "wedding_id",
        ),
    ]

    for index_name, table_name, columns in indexes:

        await create_index(
            index_name=index_name,
            table_name=table_name,
            columns=columns,
        )

    # -----------------------------------------------------
    # ONE SETTINGS ROW PER WEDDING
    # -----------------------------------------------------

    await ensure_unique_index(
        index_name="idx_settings_wedding_id_unique",
        table_name="wedding_settings",
        columns="wedding_id",
        duplicate_query="""
            SELECT wedding_id, COUNT(*) AS total
            FROM wedding_settings
            WHERE wedding_id IS NOT NULL
            GROUP BY wedding_id
            HAVING COUNT(*) > 1
            LIMIT 1
        """,
    )

    # -----------------------------------------------------
    # ONE RSVP PER GUEST PER WEDDING
    # -----------------------------------------------------

    await execute(
        """
        CREATE UNIQUE INDEX IF NOT EXISTS
            idx_rsvps_wedding_guest_unique
        ON rsvps (wedding_id, guest_id)
        WHERE guest_id IS NOT NULL
        """
    )


# =========================================================
# INVITATION TOKEN
# =========================================================

def generate_invitation_token(
    length: int = 32,
) -> str:

    alphabet = string.ascii_letters + string.digits

    return "".join(
        secrets.choice(alphabet)
        for _ in range(length)
    )


async def create_unique_invitation_token() -> str:

    while True:

        token = generate_invitation_token()

        existing = await fetch(
            """
            SELECT id
            FROM guests
            WHERE invitation_token = ?
            LIMIT 1
            """,
            [token],
        )

        if not existing:
            return token


# =========================================================
# LEGACY SETTINGS MIGRATION
# =========================================================

async def migrate_legacy_wedding_settings():

    weddings = await fetch_all(
        """
        SELECT *
        FROM weddings
        ORDER BY id ASC
        """
    )

    for wedding in weddings:

        wedding_id = wedding["id"]

        existing = await fetch(
            """
            SELECT id
            FROM wedding_settings
            WHERE wedding_id = ?
            LIMIT 1
            """,
            [wedding_id],
        )

        if existing:
            continue

        await execute(
            """
            INSERT INTO wedding_settings (
                wedding_id,
                groom_name,
                bride_name,
                wedding_date,
                wedding_time,
                venue,
                address,
                phone,
                message
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            [
                wedding_id,
                wedding.get("groom_name"),
                wedding.get("bride_name"),
                wedding.get("wedding_date"),
                wedding.get("wedding_time"),
                wedding.get("venue"),
                wedding.get("address"),
                wedding.get("phone"),
                wedding.get("message"),
            ],
        )


# =========================================================
# DATABASE INITIALIZATION
# =========================================================

async def init_db():

    # -----------------------------------------------------
    # CREATE TABLES
    # -----------------------------------------------------

    await create_users_table()
    await create_weddings_table()
    await create_wedding_settings_table()
    await create_wedding_events_table()
    await create_guests_table()
    await create_rsvps_table()
    await create_gallery_table()
    await create_project_images_table()

    # -----------------------------------------------------
    # MIGRATE EXISTING TABLES
    # -----------------------------------------------------

    await migrate_weddings()
    await migrate_wedding_settings()
    await migrate_wedding_events()
    await migrate_guests()
    await migrate_rsvps()
    await migrate_gallery()
    await migrate_project_images()

    # -----------------------------------------------------
    # CREATE INDEXES
    # -----------------------------------------------------

    await create_database_indexes()

    # -----------------------------------------------------
    # MIGRATE OLD WEDDING DATA
    # -----------------------------------------------------

    await migrate_legacy_wedding_settings()
