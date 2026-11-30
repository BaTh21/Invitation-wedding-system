from libsql_client import create_client
from app.config import settings


if not settings.turso_database_url:
    raise RuntimeError(
        "TURSO_DATABASE_URL is missing. "
        "Configure backend/.env first."
    )


async def execute(sql: str, args: list | tuple = ()):
    async with create_client(
        settings.turso_database_url,
        auth_token=settings.turso_auth_token or None
    ) as client:
        result = await client.execute({
            "sql": sql,
            "args": list(args)
        })
        return result


def rows_as_dicts(result):
    return [
        dict(zip(result.columns, row))
        for row in result.rows
    ]


async def init_db():

    statements = [

        """
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'admin',
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
        """,

        """
        CREATE TABLE IF NOT EXISTS wedding_settings (
            id INTEGER PRIMARY KEY CHECK (id = 1),
            groom_name TEXT DEFAULT '',
            bride_name TEXT DEFAULT '',
            wedding_date TEXT DEFAULT '',
            wedding_time TEXT DEFAULT '',
            venue TEXT DEFAULT '',
            address TEXT DEFAULT '',
            map_url TEXT DEFAULT '',
            phone TEXT DEFAULT '',
            message TEXT DEFAULT '',
            cover_image TEXT DEFAULT '',
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
        """,

        """
        CREATE TABLE IF NOT EXISTS wedding_events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            event_date TEXT DEFAULT '',
            event_time TEXT DEFAULT '',
            location TEXT DEFAULT '',
            description TEXT DEFAULT '',
            sort_order INTEGER DEFAULT 0
        )
        """,

        """
        CREATE TABLE IF NOT EXISTS guests (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            phone TEXT DEFAULT '',
            email TEXT DEFAULT '',
            group_name TEXT DEFAULT '',
            invitation_code TEXT UNIQUE,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
        """,

        """
        CREATE TABLE IF NOT EXISTS rsvps (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            guest_name TEXT NOT NULL,
            phone TEXT DEFAULT '',
            attendance TEXT NOT NULL,
            guests_count INTEGER DEFAULT 1,
            message TEXT DEFAULT '',
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
        """,

        """
        CREATE TABLE IF NOT EXISTS gallery (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            image_url TEXT NOT NULL,
            caption TEXT DEFAULT '',
            sort_order INTEGER DEFAULT 0,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
        """
    ]

    for sql in statements:
        await execute(sql)

    await execute(
        "INSERT OR IGNORE INTO wedding_settings (id) VALUES (1)"
    )