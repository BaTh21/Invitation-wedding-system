
from typing import Any, Dict, List, Optional
import secrets

from libsql_client import create_client

from app.config import settings


# =========================================================
# TURSO DATABASE CONFIGURATION
# =========================================================

if not settings.turso_database_url:
    raise RuntimeError("TURSO_DATABASE_URL is missing")

if not settings.turso_auth_token:
    raise RuntimeError("TURSO_AUTH_TOKEN is missing")


DATABASE_URL = settings.turso_database_url.replace(
    "libsql://",
    "https://",
)


# =========================================================
# DATABASE EXECUTION
# =========================================================

async def execute(
    sql: str,
    args: Optional[List[Any]] = None,
):
    async with create_client(
        DATABASE_URL,
        auth_token=settings.turso_auth_token,
    ) as client:
        return await client.execute(
            sql,
            args or [],
        )


# =========================================================
# RESULT CONVERSION
# =========================================================

async def rows_as_dicts(result) -> List[Dict[str, Any]]:

    columns = list(result.columns or [])

    return [
        dict(zip(columns, row))
        for row in (result.rows or [])
    ]


# =========================================================
# FETCH HELPERS
# =========================================================

async def fetch_all(
    sql: str,
    args: Optional[List[Any]] = None,
) -> List[Dict[str, Any]]:

    result = await execute(sql, args)

    return await rows_as_dicts(result)


async def fetch_one(
    sql: str,
    args: Optional[List[Any]] = None,
) -> Optional[Dict[str, Any]]:

    rows = await fetch_all(sql, args)

    return rows[0] if rows else None


# =========================================================
# TABLE HELPERS
# =========================================================

def _validate_identifier(name: str):

    if not name:
        raise ValueError("SQL identifier cannot be empty")

    if not name.replace("_", "").isalnum():
        raise ValueError(
            f"Invalid SQL identifier: {name}"
        )


async def table_exists(table_name: str) -> bool:

    _validate_identifier(table_name)

    result = await fetch_one(
        """
        SELECT name
        FROM sqlite_master
        WHERE type = 'table'
          AND name = ?
        """,
        [table_name],
    )

    return result is not None


async def get_table_columns(
    table_name: str,
) -> List[str]:

    _validate_identifier(table_name)

    result = await execute(
        f"PRAGMA table_info({table_name})"
    )

    rows = await rows_as_dicts(result)

    return [
        row["name"]
        for row in rows
    ]


async def add_column_if_missing(
    table_name: str,
    column_name: str,
    column_definition: str,
):

    _validate_identifier(table_name)
    _validate_identifier(column_name)

    columns = await get_table_columns(table_name)

    if column_name not in columns:

        await execute(
            f"""
            ALTER TABLE {table_name}
            ADD COLUMN {column_name} {column_definition}
            """
        )

        print(
            f"[MIGRATION] Added {table_name}.{column_name}"
        )


async def create_index(
    index_name: str,
    table_name: str,
    columns: str,
    unique: bool = False,
):

    _validate_identifier(index_name)
    _validate_identifier(table_name)

    column_names = [
        item.strip()
        for item in columns.split(",")
    ]

    for column_name in column_names:
        _validate_identifier(column_name)

    unique_sql = "UNIQUE " if unique else ""

    await execute(
        f"""
        CREATE {unique_sql}INDEX IF NOT EXISTS {index_name}
        ON {table_name} ({", ".join(column_names)})
        """
    )


# =========================================================
# INVITATION TOKEN GENERATOR
# =========================================================

def generate_invitation_token() -> str:

    return secrets.token_urlsafe(32)


async def create_unique_invitation_token() -> str:
    """
    Generate a cryptographically secure unique token.
    """

    if not await table_exists("guests"):
        raise RuntimeError(
            "Guests table does not exist"
        )

    for _ in range(30):

        token = generate_invitation_token()

        existing = await fetch_one(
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

    raise RuntimeError(
        "Could not generate a unique invitation token"
    )


# =========================================================
# REPAIR EXISTING INVITATION TOKENS
# =========================================================

async def repair_invitation_tokens():
    """
    Fill missing tokens and replace duplicated tokens.
    Must run before creating the unique token index.
    """

    guests = await fetch_all(
        """
        SELECT
            id,
            invitation_token
        FROM guests
        ORDER BY id ASC
        """
    )

    used_tokens = set()

    for guest in guests:

        guest_id = guest["id"]
        token = guest.get("invitation_token")

        token = (
            str(token).strip()
            if token is not None
            else ""
        )

        if not token or token in used_tokens:

            new_token = await create_unique_invitation_token()

            await execute(
                """
                UPDATE guests
                SET invitation_token = ?
                WHERE id = ?
                """,
                [
                    new_token,
                    guest_id,
                ],
            )

            token = new_token

            print(
                f"[MIGRATION] Repaired invitation token for guest {guest_id}"
            )

        used_tokens.add(token)


# =========================================================
# USERS TABLE
# =========================================================

async def migrate_users():

    await execute(
        """
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'admin',
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
        """
    )

    columns = {
        "name": "TEXT",
        "email": "TEXT",
        "password_hash": "TEXT",
        "role": "TEXT NOT NULL DEFAULT 'admin'",
        "created_at": "TEXT",
    }

    for name, definition in columns.items():

        await add_column_if_missing(
            "users",
            name,
            definition,
        )

    await create_index(
        "idx_users_email",
        "users",
        "email",
    )


# =========================================================
# WEDDINGS TABLE
# =========================================================

async def migrate_weddings():

    await execute(
        """
        CREATE TABLE IF NOT EXISTS weddings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,

            name TEXT,

            groom_name TEXT,
            bride_name TEXT,

            slug TEXT,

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

    columns = {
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
    }

    for name, definition in columns.items():

        await add_column_if_missing(
            "weddings",
            name,
            definition,
        )

    await create_index(
        "idx_weddings_slug",
        "weddings",
        "slug",
    )

    await create_index(
        "idx_weddings_status",
        "weddings",
        "status",
    )


# =========================================================
# WEDDING SETTINGS TABLE
# =========================================================

async def migrate_wedding_settings():

    await execute(
        """
        CREATE TABLE IF NOT EXISTS wedding_settings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            wedding_id INTEGER,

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
            overlay_opacity REAL,

            background_position TEXT,
            background_size TEXT,

            music_url TEXT,
            video_url TEXT,

            background_music TEXT,
            background_video TEXT,

            video_opacity REAL,

            flower_animation INTEGER,
            flower_color TEXT,
            flower_density INTEGER,

            flower_image TEXT,
            flower_position TEXT,

            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
        """
    )

    columns = {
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
        "overlay_opacity": "REAL",

        "background_position": "TEXT",
        "background_size": "TEXT",

        "music_url": "TEXT",
        "video_url": "TEXT",

        "background_music": "TEXT",
        "background_video": "TEXT",

        "video_opacity": "REAL",

        "flower_animation": "INTEGER",
        "flower_color": "TEXT",
        "flower_density": "INTEGER",

        "flower_image": "TEXT",
        "flower_position": "TEXT",

        "updated_at": "TEXT",
    }

    for name, definition in columns.items():

        await add_column_if_missing(
            "wedding_settings",
            name,
            definition,
        )

    await create_index(
        "idx_wedding_settings_wedding_id",
        "wedding_settings",
        "wedding_id",
    )


# =========================================================
# WEDDING EVENTS TABLE
# =========================================================

async def migrate_wedding_events():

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

            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
        """
    )

    columns = {
        "wedding_id": "INTEGER",
        "title": "TEXT",

        "event_date": "TEXT",
        "event_time": "TEXT",

        "location": "TEXT",
        "description": "TEXT",

        "session": "TEXT DEFAULT 'morning'",

        "sort_order": "INTEGER DEFAULT 0",

        "created_at": "TEXT",
    }

    for name, definition in columns.items():

        await add_column_if_missing(
            "wedding_events",
            name,
            definition,
        )

    await create_index(
        "idx_wedding_events_wedding_id",
        "wedding_events",
        "wedding_id",
    )


# =========================================================
# GUESTS TABLE
# =========================================================

async def migrate_guests():

    await execute(
        """
        CREATE TABLE IF NOT EXISTS guests (
            id INTEGER PRIMARY KEY AUTOINCREMENT,

            wedding_id INTEGER,

            name TEXT NOT NULL,

            phone TEXT,
            email TEXT,

            group_name TEXT,

            invitation_code TEXT,
            invitation_token TEXT,

            invitation_type TEXT DEFAULT 'individual',

            max_guests INTEGER DEFAULT 1,

            invitation_title TEXT,

            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
        """
    )

    columns = {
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
    }

    for name, definition in columns.items():

        await add_column_if_missing(
            "guests",
            name,
            definition,
        )

    # Normalize old guest records.
    await execute(
        """
        UPDATE guests
        SET invitation_type = 'individual'
        WHERE invitation_type IS NULL
           OR TRIM(invitation_type) = ''
        """
    )

    await execute(
        """
        UPDATE guests
        SET max_guests = 1
        WHERE max_guests IS NULL
           OR max_guests < 1
        """
    )

    # Repair missing and duplicated tokens.
    await repair_invitation_tokens()

    await create_index(
        "idx_guests_wedding_id",
        "guests",
        "wedding_id",
    )

    await create_index(
        "idx_guests_invitation_code",
        "guests",
        "invitation_code",
    )

    await create_index(
        "idx_guests_invitation_token",
        "guests",
        "invitation_token",
        unique=True,
    )


# =========================================================
# RSVPS TABLE
# =========================================================

async def migrate_rsvps():

    await execute(
        """
        CREATE TABLE IF NOT EXISTS rsvps (
            id INTEGER PRIMARY KEY AUTOINCREMENT,

            wedding_id INTEGER,

            guest_id INTEGER,

            invitation_code TEXT,

            guest_name TEXT,
            phone TEXT,

            status TEXT,
            attendance TEXT,

            guests_count INTEGER DEFAULT 1,

            message TEXT,

            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
        """
    )

    columns = {
        "wedding_id": "INTEGER",

        "guest_id": "INTEGER",

        "invitation_code": "TEXT",

        "guest_name": "TEXT",
        "phone": "TEXT",

        "status": "TEXT",
        "attendance": "TEXT",

        "guests_count": "INTEGER DEFAULT 1",

        "message": "TEXT",

        "created_at": "TEXT",
    }

    for name, definition in columns.items():

        await add_column_if_missing(
            "rsvps",
            name,
            definition,
        )

    await create_index(
        "idx_rsvps_wedding_id",
        "rsvps",
        "wedding_id",
    )

    await create_index(
        "idx_rsvps_guest_id",
        "rsvps",
        "guest_id",
    )


# =========================================================
# GALLERY TABLE
# =========================================================

async def migrate_gallery():

    await execute(
        """
        CREATE TABLE IF NOT EXISTS gallery (
            id INTEGER PRIMARY KEY AUTOINCREMENT,

            wedding_id INTEGER,

            image_url TEXT NOT NULL,

            caption TEXT,

            sort_order INTEGER DEFAULT 0,

            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
        """
    )

    columns = {
        "wedding_id": "INTEGER",

        "image_url": "TEXT",

        "caption": "TEXT",

        "sort_order": "INTEGER DEFAULT 0",

        "created_at": "TEXT",
    }

    for name, definition in columns.items():

        await add_column_if_missing(
            "gallery",
            name,
            definition,
        )

    await create_index(
        "idx_gallery_wedding_id",
        "gallery",
        "wedding_id",
    )


# =========================================================
# PROJECT IMAGES TABLE
# =========================================================

async def migrate_project_images():

    await execute(
        """
        CREATE TABLE IF NOT EXISTS project_images (
            public_id TEXT PRIMARY KEY,

            wedding_id INTEGER NOT NULL,

            category TEXT NOT NULL,

            image_url TEXT NOT NULL,

            sort_order INTEGER DEFAULT 0,

            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
        """
    )

    columns = {
        "public_id": "TEXT",
        "wedding_id": "INTEGER",
        "category": "TEXT",
        "image_url": "TEXT",
        "sort_order": "INTEGER DEFAULT 0",
        "created_at": "TEXT",
    }

    for name, definition in columns.items():

        await add_column_if_missing(
            "project_images",
            name,
            definition,
        )

    await create_index(
        "idx_project_images_public_id",
        "project_images",
        "public_id",
        unique=True,
    )

    await create_index(
        "idx_project_images_wedding_id",
        "project_images",
        "wedding_id",
    )

    await create_index(
        "idx_project_images_category",
        "project_images",
        "category",
    )


# =========================================================
# LEGACY WEDDING MIGRATION
# =========================================================

async def migrate_legacy_wedding():
    """
    Move old single-wedding settings and related data
    into a project when no project exists yet.
    """

    old_settings = await fetch_one(
        """
        SELECT *
        FROM wedding_settings
        WHERE id = 1
        """
    )

    if not old_settings:
        return

    existing_project = await fetch_one(
        """
        SELECT id
        FROM weddings
        LIMIT 1
        """
    )

    if existing_project:
        return

    groom = old_settings.get("groom_name") or ""
    bride = old_settings.get("bride_name") or ""

    base_slug = "legacy-wedding"

    slug = base_slug
    suffix = 1

    while await fetch_one(
        """
        SELECT id
        FROM weddings
        WHERE slug = ?
        LIMIT 1
        """,
        [slug],
    ):

        suffix += 1
        slug = f"{base_slug}-{suffix}"

    await execute(
        """
        INSERT INTO weddings (
            name,
            groom_name,
            bride_name,
            slug,
            wedding_date,
            wedding_time,
            venue,
            address,
            phone,
            message,
            design,
            status
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        [
            f"{groom} & {bride}".strip(" &"),
            groom,
            bride,
            slug,
            old_settings.get("wedding_date"),
            old_settings.get("wedding_time"),
            old_settings.get("venue"),
            old_settings.get("address"),
            old_settings.get("phone"),
            old_settings.get("message"),
            "floral3d",
            "published",
        ],
    )

    project = await fetch_one(
        """
        SELECT id
        FROM weddings
        WHERE slug = ?
        LIMIT 1
        """,
        [slug],
    )

    if not project:
        raise RuntimeError(
            "Could not retrieve legacy wedding project"
        )

    wedding_id = project["id"]

    await execute(
        """
        UPDATE wedding_settings
        SET wedding_id = ?
        WHERE id = 1
          AND wedding_id IS NULL
        """,
        [wedding_id],
    )

    for table in (
        "wedding_events",
        "guests",
        "rsvps",
        "gallery",
    ):

        if not await table_exists(table):
            continue

        columns = await get_table_columns(table)

        if "wedding_id" not in columns:
            continue

        await execute(
            f"""
            UPDATE {table}
            SET wedding_id = ?
            WHERE wedding_id IS NULL
            """,
            [wedding_id],
        )

    print(
        f"[MIGRATION] Legacy wedding moved to project {wedding_id}"
    )


# =========================================================
# RUN ALL MIGRATIONS
# =========================================================

async def run_migrations():

    print("[MIGRATION] Starting database migrations...")

    await migrate_users()

    await migrate_weddings()

    await migrate_wedding_settings()

    await migrate_wedding_events()

    await migrate_guests()

    await migrate_rsvps()

    await migrate_gallery()

    await migrate_project_images()

    await migrate_legacy_wedding()

    print(
        "[MIGRATION] All database migrations completed."
    )


# =========================================================
# INITIALIZE DATABASE
# =========================================================

async def init_db():

    print("[DATABASE] Initializing Turso database...")

    await run_migrations()

    print(
        "[DATABASE] Turso database initialized successfully."
    )
