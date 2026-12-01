
from libsql_client import create_client
from app.config import settings


if not settings.turso_database_url:
    raise RuntimeError("TURSO_DATABASE_URL is missing")

DATABASE_URL = settings.turso_database_url.replace(
    "libsql://", "https://"
)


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


async def add_column_if_missing(table, column, definition):
    result = await execute(f"PRAGMA table_info({table})")
    existing = [row["name"] for row in rows_as_dicts(result)]

    if column not in existing:
        await execute(
            f"ALTER TABLE {table} ADD COLUMN {column} {definition}"
        )


async def init_db():

    # Core tables
    statements = [
        """
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            email TEXT UNIQUE,
            password_hash TEXT,
            role TEXT DEFAULT 'admin'
        )
        """,

        """
        CREATE TABLE IF NOT EXISTS wedding_settings (
            id INTEGER PRIMARY KEY,
            groom_name TEXT,
            bride_name TEXT,
            wedding_date TEXT,
            venue TEXT
        )
        """,

        """
        CREATE TABLE IF NOT EXISTS wedding_events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT,
            event_date TEXT,
            event_time TEXT,
            location TEXT
        )
        """,

        """
        CREATE TABLE IF NOT EXISTS guests (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            phone TEXT,
            email TEXT
        )
        """,

        """
        CREATE TABLE IF NOT EXISTS rsvps (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            guest_id INTEGER,
            status TEXT
        )
        """,

        """
        CREATE TABLE IF NOT EXISTS gallery (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            image_url TEXT,
            caption TEXT
        )
        """,

        # New multi-wedding projects table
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

    for sql in statements:
        await execute(sql)

    # Migrate old users table
    await add_column_if_missing(
        "users", "password_hash", "TEXT"
    )

    user_columns = rows_as_dicts(
        await execute("PRAGMA table_info(users)")
    )
    user_names = [c["name"] for c in user_columns]

    if "password" in user_names:
        await execute("""
            UPDATE users
            SET password_hash = password
            WHERE password_hash IS NULL
        """)

    # Add fields needed by the new system
    migrations = {
        "wedding_settings": [
            ("wedding_id", "INTEGER"),
            ("wedding_time", "TEXT DEFAULT ''"),
            ("address", "TEXT DEFAULT ''"),
            ("map_url", "TEXT DEFAULT ''"),
            ("phone", "TEXT DEFAULT ''"),
            ("message", "TEXT DEFAULT ''"),
            ("cover_image", "TEXT DEFAULT ''"),
            ("music_url", "TEXT DEFAULT ''"),
            ("video_url", "TEXT DEFAULT ''"),
            ("updated_at", "TEXT")
        ],
        "wedding_events": [
            ("wedding_id", "INTEGER"),
            ("description", "TEXT DEFAULT ''"),
            ("sort_order", "INTEGER DEFAULT 0")
        ],
        "guests": [
            ("wedding_id", "INTEGER"),
            ("group_name", "TEXT DEFAULT ''"),
            ("invitation_code", "TEXT")
        ],
        "rsvps": [
            ("wedding_id", "INTEGER"),
            ("guest_name", "TEXT DEFAULT ''"),
            ("phone", "TEXT DEFAULT ''"),
            ("attendance", "TEXT DEFAULT ''"),
            ("guests_count", "INTEGER DEFAULT 1"),
            ("message", "TEXT DEFAULT ''")
        ],
        "gallery": [
            ("wedding_id", "INTEGER"),
            ("sort_order", "INTEGER DEFAULT 0")
        ]
    }

    for table, columns in migrations.items():
        for column, definition in columns:
            await add_column_if_missing(
                table, column, definition
            )

    # Create the original wedding project from old settings
    old_settings = rows_as_dicts(
        await execute(
            "SELECT * FROM wedding_settings WHERE id = 1"
        )
    )

    if old_settings:
        old = old_settings[0]

        existing_legacy = rows_as_dicts(
            await execute(
                "SELECT id FROM weddings WHERE slug = ?",
                ["legacy-wedding"]
            )
        )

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

        legacy = rows_as_dicts(
            await execute(
                "SELECT id FROM weddings WHERE slug = ?",
                ["legacy-wedding"]
            )
        )

        legacy_id = legacy[0]["id"]

        # Connect old data to the original project
        await execute(
            """
            UPDATE wedding_settings
            SET wedding_id = ?
            WHERE id = 1 AND wedding_id IS NULL
            """,
            [legacy_id]
        )

        for table in ["wedding_events", "guests", "rsvps", "gallery"]:
            await execute(
                f"""
                UPDATE {table}
                SET wedding_id = ?
                WHERE wedding_id IS NULL
                """,
                [legacy_id]
            )

    print("Database migration completed.")
