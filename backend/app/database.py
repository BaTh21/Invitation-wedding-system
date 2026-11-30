
from libsql_client import create_client
from app.config import settings


# Check database configuration
if not settings.turso_database_url:
    raise RuntimeError("TURSO_DATABASE_URL is missing")


# Use HTTP connection
DATABASE_URL = settings.turso_database_url.replace(
    "libsql://", "https://"
)


# Database execute function
async def execute(sql: str, args: list | tuple = ()):
    async with create_client(
        DATABASE_URL,
        auth_token=settings.turso_auth_token
    ) as client:

        if args:
            result = await client.execute(sql, list(args))
        else:
            result = await client.execute(sql)

        return result


# Convert database rows to dictionaries
def rows_as_dicts(result):
    return [
        dict(zip(result.columns, row))
        for row in result.rows
    ]


# Initialize database tables
async def init_db():

    statements = [

        # Users table
        """CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            email TEXT UNIQUE,
            password_hash TEXT,
            role TEXT DEFAULT 'admin'
        )""",

        # Wedding settings
        """CREATE TABLE IF NOT EXISTS wedding_settings (
            id INTEGER PRIMARY KEY,
            groom_name TEXT,
            bride_name TEXT,
            wedding_date TEXT,
            venue TEXT
        )""",

        # Wedding events
        """CREATE TABLE IF NOT EXISTS wedding_events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT,
            event_date TEXT,
            event_time TEXT,
            location TEXT
        )""",

        # Guests
        """CREATE TABLE IF NOT EXISTS guests (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            phone TEXT,
            email TEXT
        )""",

        # RSVPs
        """CREATE TABLE IF NOT EXISTS rsvps (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            guest_id INTEGER,
            status TEXT
        )""",

        # Gallery
        """CREATE TABLE IF NOT EXISTS gallery (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            image_url TEXT,
            caption TEXT
        )"""
    ]

    # Create tables
    for sql in statements:
        await execute(sql)

    # Check existing users columns
    columns = rows_as_dicts(
        await execute("PRAGMA table_info(users)")
    )

    column_names = [
        column["name"] for column in columns
    ]

    # Migrate old password column
    if "password_hash" not in column_names:
        await execute(
            "ALTER TABLE users ADD COLUMN password_hash TEXT"
        )

        if "password" in column_names:
            await execute(
                "UPDATE users SET password_hash = password"
            )

    # Insert default wedding settings
    await execute(
        "INSERT OR IGNORE INTO wedding_settings (id) VALUES (1)"
    )
