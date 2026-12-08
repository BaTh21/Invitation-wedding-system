
import asyncio

from app.database import execute, rows_as_dicts


async def main():
    tests = [
        (
            "CHECK TABLE",
            """
            SELECT name
            FROM sqlite_master
            WHERE type = 'table'
              AND name = 'project_images'
            """,
            [],
        ),
        (
            "CHECK COLUMNS",
            "PRAGMA table_info(project_images)",
            [],
        ),
        (
            "CHECK DATA",
            "SELECT * FROM project_images LIMIT 1",
            [],
        ),
        (
            "CHECK WEDDINGS",
            "SELECT id FROM weddings LIMIT 5",
            [],
        ),
    ]

    for title, sql, args in tests:
        print(f"\n========== {title} ==========")

        try:
            result = await execute(sql, args)
            print(rows_as_dicts(result))
        except Exception as error:
            print(f"ERROR: {type(error).__name__}: {error!r}")


if __name__ == "__main__":
    asyncio.run(main())
