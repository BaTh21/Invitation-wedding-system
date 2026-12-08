
import secrets
import string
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

DATABASE_URL = settings.turso_database_url.replace(
    "libsql://",
    "https://",
)

DATABASE_AUTH_TOKEN = settings.turso_auth_token


# =========================================================
# DATABASE CLIENT
# =========================================================

def get_database_client():
    return create_client(
        DATABASE_URL,
        auth_token=DATABASE_AUTH_TOKEN,
    )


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

    try:
        return await client.execute(
            sql,
            args or [],
        )
    finally:
        await client.close()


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

async def get_table_columns(table_name: str) -> List[str]:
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
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            wedding_id INTEGER NOT NULL,
            image_url TEXT NOT NULL,
            image_type TEXT,
            title TEXT,
            description TEXT,
            sort_order INTEGER DEFAULT 0,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (wedding_id)
                REFERENCES weddings(id)
                ON DELETE CASCADE
        )
        """
    )


# =========================================================
# MIGRATION HELPER
# =========================================================

async def migrate_table_columns(
    table_name: str,
    columns: Dict[str, str],
):
    for column_name, definition in columns.items():
        await add_column_if_missing(
            table_name,
            column_name,
            definition,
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
            "image_url": "TEXT",
            "image_type": "TEXT",
            "title": "TEXT",
            "description": "TEXT",
            "sort_order": "INTEGER DEFAULT 0",
            "created_at": "TEXT",
        },
    )


# =========================================================
# CREATE INDEXES
# =========================================================

async def create_database_indexes():
    indexes = [
        ("idx_weddings_slug", "weddings", "slug", True),
        ("idx_settings_wedding_id", "wedding_settings", "wedding_id", False),
        ("idx_events_wedding_id", "wedding_events", "wedding_id", False),
        ("idx_guests_wedding_id", "guests", "wedding_id", False),
        ("idx_guests_invitation_token", "guests", "invitation_token", True),
        ("idx_rsvps_wedding_id", "rsvps", "wedding_id", False),
        ("idx_gallery_wedding_id", "gallery", "wedding_id", False),
        ("idx_project_images_wedding_id", "project_images", "wedding_id", False),
    ]

    for index_name, table_name, columns, unique in indexes:
        await create_index(
            index_name,
            table_name,
            columns,
            unique,
        )


# =========================================================
# INVITATION TOKEN
# =========================================================

def generate_invitation_token(length: int = 32) -> str:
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
    await create_users_table()
    await create_weddings_table()
    await create_wedding_settings_table()
    await create_wedding_events_table()
    await create_guests_table()
    await create_rsvps_table()
    await create_gallery_table()
    await create_project_images_table()

    await migrate_weddings()
    await migrate_wedding_settings()
    await migrate_wedding_events()
    await migrate_guests()
    await migrate_rsvps()
    await migrate_gallery()
    await migrate_project_images()

    await create_database_indexes()
    await migrate_legacy_wedding_settings()
