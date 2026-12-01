
from app.database import execute, rows_as_dicts


# Columns that may be missing in older database versions.
MIGRATIONS = {
    "weddings": {
        "wedding_time": "TEXT",
        "address": "TEXT",
        "design": "TEXT DEFAULT 'khmer'",
        "status": "TEXT DEFAULT 'draft'",
    },
    "wedding_settings": {
        "wedding_id": "INTEGER",
        "wedding_time": "TEXT",
        "address": "TEXT",
        "map_url": "TEXT",
        "phone": "TEXT",
        "message": "TEXT",
        "cover_image": "TEXT",
        "updated_at": "TEXT",
    },
    "wedding_events": {
        "wedding_id": "INTEGER",
        "description": "TEXT",
        "sort_order": "INTEGER DEFAULT 0",
    },
    "guests": {
        "wedding_id": "INTEGER",
        "group_name": "TEXT",
        "invitation_code": "TEXT",
    },
    "rsvps": {
        "wedding_id": "INTEGER",
        "guest_name": "TEXT",
        "phone": "TEXT",
        "attendance": "TEXT",
        "guests_count": "INTEGER DEFAULT 1",
        "message": "TEXT",
    },
    "gallery": {
        "wedding_id": "INTEGER",
        "sort_order": "INTEGER DEFAULT 0",
    },
}


async def get_table_columns(table_name: str) -> list[str]:
    """
    Return existing column names from a known database table.
    """
    result = await execute(f"PRAGMA table_info({table_name})")
    return [
        row["name"]
        for row in rows_as_dicts(result)
    ]


async def table_exists(table_name: str) -> bool:
    result = await execute(
        """
        SELECT name
        FROM sqlite_master
        WHERE type = 'table' AND name = ?
        LIMIT 1
        """,
        (table_name,),
    )

    return bool(rows_as_dicts(result))


async def add_missing_columns():
    """
    Add missing columns without deleting existing data.
    """
    for table_name, columns in MIGRATIONS.items():

        if not await table_exists(table_name):
            print(f"[MIGRATION] Table not found: {table_name}")
            continue

        existing_columns = await get_table_columns(table_name)

        for column_name, definition in columns.items():

            if column_name in existing_columns:
                continue

            # Table and column names come only from this fixed dictionary.
            sql = (
                f"ALTER TABLE {table_name} "
                f"ADD COLUMN {column_name} {definition}"
            )

            await execute(sql)

            print(
                f"[MIGRATION] Added "
                f"{table_name}.{column_name}"
            )


async def migrate_old_rsvp_status():
    """
    Copy old RSVP status values into attendance when possible.
    Does not delete the original status column.
    """
    if not await table_exists("rsvps"):
        return

    columns = await get_table_columns("rsvps")

    if "status" not in columns or "attendance" not in columns:
        return

    await execute(
        """
        UPDATE rsvps
        SET attendance = status
        WHERE (attendance IS NULL OR attendance = '')
          AND status IS NOT NULL
        """
    )

    print("[MIGRATION] Checked old RSVP status values.")


async def create_project_indexes():
    """
    Create non-unique indexes for project-scoped queries.
    Non-unique indexes avoid failing when old data contains duplicates.
    """
    indexes = [
        """
        CREATE INDEX IF NOT EXISTS idx_wedding_settings_wedding_id
        ON wedding_settings(wedding_id)
        """,
        """
        CREATE INDEX IF NOT EXISTS idx_wedding_events_wedding_id
        ON wedding_events(wedding_id)
        """,
        """
        CREATE INDEX IF NOT EXISTS idx_guests_wedding_id
        ON guests(wedding_id)
        """,
        """
        CREATE INDEX IF NOT EXISTS idx_rsvps_wedding_id
        ON rsvps(wedding_id)
        """,
        """
        CREATE INDEX IF NOT EXISTS idx_gallery_wedding_id
        ON gallery(wedding_id)
        """,
        """
        CREATE INDEX IF NOT EXISTS idx_weddings_slug
        ON weddings(slug)
        """,
    ]

    for sql in indexes:
        await execute(sql)

    print("[MIGRATION] Project indexes are ready.")


async def run_migrations():
    """
    Run all safe migrations.

    Call this after init_db() has created the base tables.
    """
    print("[MIGRATION] Starting database migrations...")

    await add_missing_columns()
    await migrate_old_rsvp_status()
    await create_project_indexes()

    print("[MIGRATION] Database migrations completed.")
