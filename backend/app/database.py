
from libsql_client import create_client
from app.config import settings


# =========================================================
# TURSO DATABASE CONFIGURATION
# =========================================================

if not settings.turso_database_url:
    raise RuntimeError("TURSO_DATABASE_URL is missing")

DATABASE_URL = settings.turso_database_url.replace(
    "libsql://",
    "https://"
)


# =========================================================
# DATABASE EXECUTION
# =========================================================

async def execute(sql: str, args: list | tuple = ()):
    async with create_client(
        DATABASE_URL,
        auth_token=settings.turso_auth_token
    ) as client:

        if args:
            return await client.execute(sql, list(args))

        return await client.execute(sql)


def rows_as_dicts(result):
    return [
        dict(zip(result.columns, row))
        for row in result.rows
    ]


# =========================================================
# SAFE DATABASE MIGRATION
# =========================================================

async def add_column_if_missing(
    table: str,
    column: str,
    definition: str
):
    result = await execute(
        f"PRAGMA table_info({table})"
    )

    existing_columns = [
        row["name"]
        for row in rows_as_dicts(result)
    ]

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
        # LEGACY WEDDING SETTINGS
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

        # -------------------------------------------------
        # WEDDING PROJECTS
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
            design TEXT DEFAULT 'khmer',
            status TEXT DEFAULT 'draft',
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
        """
    ]

    # Create tables
    for sql in statements:
        await execute(sql)

    print("Database tables checked.")


    # =====================================================
    # USERS TABLE MIGRATION
    # =====================================================

    await add_column_if_missing(
        "users",
        "password_hash",
        "TEXT"
    )

    user_columns = rows_as_dicts(
        await execute("PRAGMA table_info(users)")
    )

    user_names = [
        column["name"]
        for column in user_columns
    ]

    # Preserve old password column data
    if "password" in user_names:
        await execute(
            """
            UPDATE users
            SET password_hash = password
            WHERE password_hash IS NULL
            """
        )


    # =====================================================
    # WEDDING SETTINGS MIGRATIONS
    # =====================================================

    migrations = {

        "wedding_settings": [

            ("wedding_id", "INTEGER"),

            ("wedding_time", "TEXT DEFAULT ''"),
            ("address", "TEXT DEFAULT ''"),
            ("map_url", "TEXT DEFAULT ''"),
            ("phone", "TEXT DEFAULT ''"),
            ("message", "TEXT DEFAULT ''"),

            # ---------------------------------------------
            # IMAGES
            # ---------------------------------------------

            ("cover_image", "TEXT DEFAULT ''"),
            ("background_image", "TEXT DEFAULT ''"),

            # ---------------------------------------------
            # BACKGROUND COLOR
            # ---------------------------------------------

            ("background_color", "TEXT DEFAULT '#21121F'"),

            # ---------------------------------------------
            # CUSTOM TEXT AND ACCENT COLORS
            # ---------------------------------------------

            ("text_color", "TEXT DEFAULT '#F5F0E6'"),
            ("accent_color", "TEXT DEFAULT '#D4AF37'"),
            ("border_color", "TEXT DEFAULT '#C5A880'"),
            ("card_background_color", "TEXT DEFAULT '#392635'"),

            # ---------------------------------------------
            # BACKGROUND OVERLAY
            # ---------------------------------------------

            ("overlay_color", "TEXT DEFAULT '#190D18'"),
            ("overlay_opacity", "REAL DEFAULT 0.55"),

            # ---------------------------------------------
            # BACKGROUND IMAGE POSITIONING
            # ---------------------------------------------

            ("background_position", "TEXT DEFAULT 'center center'"),
            ("background_size", "TEXT DEFAULT 'cover'"),

            # ---------------------------------------------
            # MUSIC AND VIDEO
            # ---------------------------------------------

            ("music_url", "TEXT DEFAULT ''"),
            ("video_url", "TEXT DEFAULT ''"),

            # ---------------------------------------------
            # UPDATED TIME
            # ---------------------------------------------

            ("updated_at", "TEXT")
        ],


        # =================================================
        # WEDDING EVENTS
        # =================================================

        "wedding_events": [

            ("wedding_id", "INTEGER"),
            ("description", "TEXT DEFAULT ''"),
            ("sort_order", "INTEGER DEFAULT 0")

        ],


        # =================================================
        # GUESTS
        # =================================================

        "guests": [

            ("wedding_id", "INTEGER"),
            ("group_name", "TEXT DEFAULT ''"),
            ("invitation_code", "TEXT")

        ],


        # =================================================
        # RSVPS
        # =================================================

        "rsvps": [

            ("wedding_id", "INTEGER"),
            ("guest_name", "TEXT DEFAULT ''"),
            ("phone", "TEXT DEFAULT ''"),
            ("attendance", "TEXT DEFAULT ''"),
            ("guests_count", "INTEGER DEFAULT 1"),
            ("message", "TEXT DEFAULT ''")

        ],


        # =================================================
        # GALLERY
        # =================================================

        "gallery": [

            ("wedding_id", "INTEGER"),
            ("sort_order", "INTEGER DEFAULT 0")

        ]

    }


    # Apply all migrations
    for table, columns in migrations.items():

        for column, definition in columns:

            await add_column_if_missing(
                table,
                column,
                definition
            )


    # =====================================================
    # PRESERVE OLD WEDDING SETTINGS
    # =====================================================

    old_settings = rows_as_dicts(
        await execute(
            "SELECT * FROM wedding_settings WHERE id = 1"
        )
    )

    if old_settings:

        old = old_settings[0]

        # Check legacy project
        existing_legacy = rows_as_dicts(
            await execute(
                """
                SELECT id
                FROM weddings
                WHERE slug = ?
                """,
                ["legacy-wedding"]
            )
        )

        # Create legacy project if it does not exist
        if not existing_legacy:

            await execute(
                """
                INSERT INTO weddings (
                    groom_name,
                    bride_name,
                    slug,
                    wedding_date,
                    venue,
                    status
                )
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                [
                    old.get("groom_name") or "Groom",
                    old.get("bride_name") or "Bride",
                    "legacy-wedding",
                    old.get("wedding_date") or "",
                    old.get("venue") or "",
                    "published"
                ]
            )

        # Get legacy project ID
        legacy = rows_as_dicts(
            await execute(
                """
                SELECT id
                FROM weddings
                WHERE slug = ?
                """,
                ["legacy-wedding"]
            )
        )

        legacy_id = legacy[0]["id"]

        # Connect old settings to legacy project
        await execute(
            """
            UPDATE wedding_settings
            SET wedding_id = ?
            WHERE id = 1
            AND wedding_id IS NULL
            """,
            [legacy_id]
        )

        # Connect old related records
        for table in [
            "wedding_events",
            "guests",
            "rsvps",
            "gallery"
        ]:

            await execute(
                f"""
                UPDATE {table}
                SET wedding_id = ?
                WHERE wedding_id IS NULL
                """,
                [legacy_id]
            )

