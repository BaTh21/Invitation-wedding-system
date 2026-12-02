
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

async def execute(sql: str, args: list | tuple = ()):
    """
    Execute SQL using Turso/libSQL.

    Supports:
        await execute("SELECT * FROM weddings")
        await execute("SELECT * FROM weddings WHERE id = ?", (1,))
    """

    async with create_client(
        DATABASE_URL,
        auth_token=settings.turso_auth_token,
    ) as client:

        if args:
            return await client.execute(sql, list(args))

        return await client.execute(sql)


# =========================================================
# RESULT CONVERSION
# =========================================================

def rows_as_dicts(result):
    """
    Convert libSQL rows into list of dictionaries.
    """

    return [
        dict(zip(result.columns, row))
        for row in result.rows
    ]


# =========================================================
# SAFE TABLE COLUMN MIGRATION
# =========================================================

async def add_column_if_missing(
    table: str,
    column: str,
    definition: str,
):
    """
    Add a column only when it does not exist.

    Table and column names are supplied only by
    the fixed migration definitions below.
    """

    result = await execute(
        f"PRAGMA table_info({table})"
    )

    existing_columns = {
        row["name"]
        for row in rows_as_dicts(result)
    }

    if column not in existing_columns:

        await execute(
            f"ALTER TABLE {table} ADD COLUMN {column} {definition}"
        )

        print(f"Added column: {table}.{column}")


# =========================================================
# INITIALIZE DATABASE
# =========================================================

async def init_db():

    statements = [

        # -------------------------------------------------
        # USERS
        # -------------------------------------------------

        """
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            email TEXT UNIQUE,
            password_hash TEXT,
            role TEXT DEFAULT 'admin'
        )
        """,

        # -------------------------------------------------
        # WEDDING SETTINGS
        # Legacy table retained for existing data.
        # -------------------------------------------------

        """
        CREATE TABLE IF NOT EXISTS wedding_settings (
            id INTEGER PRIMARY KEY,
            groom_name TEXT,
            bride_name TEXT,
            wedding_date TEXT,
            venue TEXT
        )
        """,

        # -------------------------------------------------
        # WEDDINGS
        # -------------------------------------------------

        """
        CREATE TABLE IF NOT EXISTS weddings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            groom_name TEXT NOT NULL,
            bride_name TEXT NOT NULL,
            slug TEXT NOT NULL UNIQUE,
            wedding_date TEXT DEFAULT '',
            wedding_time TEXT DEFAULT '',
            venue TEXT DEFAULT '',
            address TEXT DEFAULT '',
            design TEXT DEFAULT 'floral3d',
            status TEXT DEFAULT 'draft',
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
        """,

        # -------------------------------------------------
        # WEDDING EVENTS
        # -------------------------------------------------

        """
        CREATE TABLE IF NOT EXISTS wedding_events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT,
            event_date TEXT,
            event_time TEXT,
            location TEXT
        )
        """,

        # -------------------------------------------------
        # GUESTS
        # -------------------------------------------------

        """
        CREATE TABLE IF NOT EXISTS guests (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            phone TEXT,
            email TEXT
        )
        """,

        # -------------------------------------------------
        # RSVPS
        # -------------------------------------------------

        """
        CREATE TABLE IF NOT EXISTS rsvps (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            guest_id INTEGER,
            status TEXT
        )
        """,

        # -------------------------------------------------
        # GALLERY
        # -------------------------------------------------

        """
        CREATE TABLE IF NOT EXISTS gallery (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            image_url TEXT,
            caption TEXT
        )
        """,
    ]

    for sql in statements:
        await execute(sql)

    print("Database tables checked.")

    # =====================================================
    # USERS MIGRATION
    # =====================================================

    await add_column_if_missing(
        "users",
        "password_hash",
        "TEXT",
    )

    user_columns = rows_as_dicts(
        await execute("PRAGMA table_info(users)")
    )

    user_column_names = {
        column["name"]
        for column in user_columns
    }

    # Preserve old password data if the old column exists.
    if "password" in user_column_names:

        await execute(
            """
            UPDATE users
            SET password_hash = password
            WHERE password_hash IS NULL
            """
        )

    # =====================================================
    # WEDDINGS MIGRATION
    # =====================================================

    wedding_migrations = [

        ("groom_name", "TEXT DEFAULT ''"),
        ("bride_name", "TEXT DEFAULT ''"),
        ("slug", "TEXT"),
        ("wedding_date", "TEXT DEFAULT ''"),
        ("wedding_time", "TEXT DEFAULT ''"),
        ("venue", "TEXT DEFAULT ''"),
        ("address", "TEXT DEFAULT ''"),
        ("design", "TEXT DEFAULT 'floral3d'"),
        ("status", "TEXT DEFAULT 'draft'"),

        # Use TEXT without CURRENT_TIMESTAMP here.
        # This is safe for ALTER TABLE on existing databases.
        ("created_at", "TEXT"),
    ]

    for column, definition in wedding_migrations:

        await add_column_if_missing(
            "weddings",
            column,
            definition,
        )

    # Fill missing created_at values.
    await execute(
        """
        UPDATE weddings
        SET created_at = CURRENT_TIMESTAMP
        WHERE created_at IS NULL
           OR created_at = ''
        """
    )

    # =====================================================
    # WEDDING SETTINGS MIGRATION
    # =====================================================

    settings_migrations = [

        ("wedding_id", "INTEGER"),

        ("wedding_time", "TEXT DEFAULT ''"),
        ("address", "TEXT DEFAULT ''"),
        ("map_url", "TEXT DEFAULT ''"),
        ("phone", "TEXT DEFAULT ''"),
        ("message", "TEXT DEFAULT ''"),

        # Images
        ("cover_image", "TEXT DEFAULT ''"),
        ("background_image", "TEXT DEFAULT ''"),

        # Theme colors
        ("background_color", "TEXT DEFAULT '#190D18'"),
        ("text_color", "TEXT DEFAULT '#FFF4EA'"),
        ("accent_color", "TEXT DEFAULT '#E8B86D'"),
        ("border_color", "TEXT DEFAULT '#D8A6A1'"),
        ("card_background_color", "TEXT DEFAULT '#38202F'"),

        # Overlay
        ("overlay_color", "TEXT DEFAULT '#160B14'"),
        ("overlay_opacity", "REAL DEFAULT 0.48"),

        # Background
        ("background_position", "TEXT DEFAULT 'center'"),
        ("background_size", "TEXT DEFAULT 'cover'"),

        # Music and video
        ("music_url", "TEXT DEFAULT ''"),
        ("video_url", "TEXT DEFAULT ''"),
        ("video_opacity", "REAL DEFAULT 0.2"),

        # Flower animation
        ("flower_animation", "INTEGER DEFAULT 1"),
        ("flower_color", "TEXT DEFAULT '#E8A0B0'"),
        ("flower_density", "INTEGER DEFAULT 7"),

        # Updated time
        ("updated_at", "TEXT"),
    ]

    for column, definition in settings_migrations:

        await add_column_if_missing(
            "wedding_settings",
            column,
            definition,
        )

    # =====================================================
    # WEDDING EVENTS MIGRATION
    # =====================================================

    event_migrations = [

        ("wedding_id", "INTEGER"),
        ("event_time", "TEXT DEFAULT ''"),
        ("description", "TEXT DEFAULT ''"),
        ("sort_order", "INTEGER DEFAULT 0"),
    ]

    for column, definition in event_migrations:

        await add_column_if_missing(
            "wedding_events",
            column,
            definition,
        )

    # =====================================================
    # GUESTS MIGRATION
    # =====================================================

    guest_migrations = [

        ("wedding_id", "INTEGER"),
        ("group_name", "TEXT DEFAULT ''"),
        ("invitation_code", "TEXT"),
    ]

    for column, definition in guest_migrations:

        await add_column_if_missing(
            "guests",
            column,
            definition,
        )

    # =====================================================
    # RSVPS MIGRATION
    # =====================================================

    rsvp_migrations = [

        ("wedding_id", "INTEGER"),
        ("guest_name", "TEXT DEFAULT ''"),
        ("phone", "TEXT DEFAULT ''"),
        ("attendance", "TEXT DEFAULT ''"),
        ("guests_count", "INTEGER DEFAULT 1"),
        ("message", "TEXT DEFAULT ''"),
    ]

    for column, definition in rsvp_migrations:

        await add_column_if_missing(
            "rsvps",
            column,
            definition,
        )

    # =====================================================
    # GALLERY MIGRATION
    # =====================================================

    gallery_migrations = [

        ("wedding_id", "INTEGER"),
        ("sort_order", "INTEGER DEFAULT 0"),
    ]

    for column, definition in gallery_migrations:

        await add_column_if_missing(
            "gallery",
            column,
            definition,
        )

    print("Database migrations applied.")

    # =====================================================
    # STANDARDIZE DESIGN
    # =====================================================

    # This system uses KhmerRoyalFloral3D only.
    await execute(
        """
        UPDATE weddings
        SET design = 'floral3d'
        WHERE design IS NULL
           OR design != 'floral3d'
        """
    )

    # =====================================================
    # PRESERVE LEGACY WEDDING DATA
    # =====================================================

    old_settings = rows_as_dicts(
        await execute(
            """
            SELECT *
            FROM wedding_settings
            WHERE id = 1
              AND wedding_id IS NULL
            LIMIT 1
            """
        )
    )

    if old_settings:

        old = old_settings[0]

        existing_legacy = rows_as_dicts(
            await execute(
                """
                SELECT id
                FROM weddings
                WHERE slug = ?
                LIMIT 1
                """,
                ("legacy-wedding",),
            )
        )

        # Create legacy project if missing.
        if not existing_legacy:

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
                (
                    old.get("groom_name") or "Groom",
                    old.get("bride_name") or "Bride",
                    "legacy-wedding",
                    old.get("wedding_date") or "",
                    old.get("wedding_time") or "",
                    old.get("venue") or "",
                    old.get("address") or "",
                    "floral3d",
                    "published",
                ),
            )

        # Retrieve legacy project.
        legacy = rows_as_dicts(
            await execute(
                """
                SELECT id
                FROM weddings
                WHERE slug = ?
                LIMIT 1
                """,
                ("legacy-wedding",),
            )
        )

        if legacy:

            legacy_id = legacy[0]["id"]

            # Connect old settings to legacy project.
            await execute(
                """
                UPDATE wedding_settings
                SET wedding_id = ?
                WHERE id = 1
                  AND wedding_id IS NULL
                """,
                (legacy_id,),
            )

            # Connect old related records.
            for table in (
                "wedding_events",
                "guests",
                "rsvps",
                "gallery",
            ):

                await execute(
                    f"""
                    UPDATE {table}
                    SET wedding_id = ?
                    WHERE wedding_id IS NULL
                    """,
                    (legacy_id,),
                )

    print("Database initialization completed successfully.")
