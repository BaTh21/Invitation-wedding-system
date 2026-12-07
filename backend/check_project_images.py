
import asyncio

from app.database import execute, rows_as_dicts


async def main():

    print("\n========== PROJECT 45 ==========")

    result = await execute(
        """
        SELECT id, status
        FROM weddings
        WHERE id = ?
        """,
        (45,),
    )

    projects = await rows_as_dicts(result)

    print("PROJECT:", projects)

    print("\n========== PROJECT IMAGES ==========")

    result = await execute(
        """
        SELECT *
        FROM project_images
        WHERE wedding_id = ?
        """,
        (45,),
    )

    images = await rows_as_dicts(result)

    print("TOTAL:", len(images))
    print("IMAGES:", images)

    print("\n========== ALL PROJECT IMAGE COUNTS ==========")

    result = await execute(
        """
        SELECT wedding_id, COUNT(*) AS total
        FROM project_images
        GROUP BY wedding_id
        ORDER BY wedding_id
        """
    )

    counts = await rows_as_dicts(result)

    print("COUNTS:", counts)


if __name__ == "__main__":
    asyncio.run(main())
