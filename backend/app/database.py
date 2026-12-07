
from typing import Any, Dict, List, Optional

from libsql_client import create_client

from app.config import settings


# =========================================================
# TURSO DATABASE CONFIGURATION
# =========================================================

if not settings.turso_database_url:
    raise RuntimeError(
        "TURSO_DATABASE_URL is missing"
    )

if not settings.turso_auth_token:
    raise RuntimeError(
        "TURSO_AUTH_TOKEN is missing"
    )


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
    """
    Execute SQL statement using Turso database.
    """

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
    """
    Convert Turso ResultSet into a list of dictionaries.
    """

    columns = list(result.columns or [])

    rows = []

    for row in result.rows or []:
        rows.append(
            dict(zip(columns, row))
        )

    return rows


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
    """
    Validate SQL identifiers used in internal migrations.
    """

    if not name:
        raise ValueError(
            "SQL identifier cannot be empty"
        )

    if not name.replace("_", "").isalnum():
        raise ValueError(
            f"Invalid SQL identifier: {name}"
        )


async def table_exists(
    table_name: str,
) -> bool:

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
    """
    Add a column only when it does not already exist.
    """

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


async def create_index(
    index_name: str,
    table_name: str,
    columns: str,
    unique: bool = False,
):
    """
    Create an index if it does not already exist.
    """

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
# USERS TABLE
# =========================================================

async def migrate_users():

    await execute(
        """
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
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
            groom_name TEXT,
            bride_name TEXT,
            slug TEXT,
            wedding_date TEXT,
            wedding_time TEXT,
            venue TEXT,
            address TEXT,
            design TEXT DEFAULT 'floral3d',
            status TEXT DEFAULT 'draft',
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
        """
    )

    columns = {
        "groom_name": "TEXT",
        "bride_name": "TEXT",
        "slug": "TEXT",
        "wedding_date": "TEXT",
        "wedding_time": "TEXT",
        "venue": "TEXT",
        "address": "TEXT",
        "design": "TEXT DEFAULT 'floral3d'",
        "status": "TEXT DEFAULT 'draft'",
        "created_at": "TEXT",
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

            overlay_color TEXT,
            overlay_opacity REAL,

            background_position TEXT,
            background_size TEXT,

            music_url TEXT,
            video_url TEXT,
            video_opacity REAL,

            flower_animation INTEGER,
            flower_color TEXT,
            flower_density INTEGER,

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

        "overlay_color": "TEXT",
        "overlay_opacity": "REAL",

        "background_position": "TEXT",
        "background_size": "TEXT",

        "music_url": "TEXT",
        "video_url": "TEXT",
        "video_opacity": "REAL",

        "flower_animation": "INTEGER",
        "flower_color": "TEXT",
        "flower_density": "INTEGER",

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
            invitation_type TEXT,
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
        "invitation_type": "TEXT",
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

    # Support existing project_images tables.
    # If public_id was missing, add it as a nullable column.
    # SQLite cannot add a PRIMARY KEY through ALTER TABLE.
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
        """,
        [slug],
    ):

        suffix += 1
        slug = f"{base_slug}-{suffix}"

    await execute(
        """
        INSERT INTO weddings (
            groom_name,
            bride_name,
            slug,
            wedding_date,
            wedding_time,
            venue,
            address,
            design,
            status
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        [
            groom,
            bride,
            slug,
            old_settings.get("wedding_date"),
            old_settings.get("wedding_time"),
            old_settings.get("venue"),
            old_settings.get("address"),
            "floral3d",
            "published",
        ],
    )

    project = await fetch_one(
        """
        SELECT id
        FROM weddings
        WHERE slug = ?
        """,
        [slug],
    )

    if not project:
        return

    wedding_id = project["id"]

    # Attach old settings to the legacy project.
    await execute(
        """
        UPDATE wedding_settings
        SET wedding_id = ?
        WHERE id = 1
          AND wedding_id IS NULL
        """,
        [wedding_id],
    )

    # Attach old records that do not belong to a project.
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

    print("[MIGRATION] All database migrations completed.")


# =========================================================
# INITIALIZE DATABASE
# =========================================================

async def init_db():

    print("[DATABASE] Initializing Turso database...")

    await run_migrations()

    print("[DATABASE] Turso database initialized successfully.")
