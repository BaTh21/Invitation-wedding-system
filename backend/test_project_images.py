import asyncio

from app.database import execute, fetch_all


async def main():
    try:
        # Test 1: Turso HTTP connection
        result = await execute("SELECT 1 AS test")
        print("CONNECTION:", result.rows)

        # Test 2: Check project_images columns
        columns = await fetch_all(
            "PRAGMA table_info(project_images)"
        )

        print("PROJECT_IMAGES COLUMNS:")
        for column in columns:
            print(column)

        # Test 3: Test basic table query
        images = await fetch_all(
            "SELECT * FROM project_images LIMIT 5"
        )

        print("PROJECT IMAGES:", images)

    except Exception as error:
        print("TEST ERROR:", repr(error))


if __name__ == "__main__":
    asyncio.run(main())