import asyncio
import logging

from app.database import execute

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


async def main():
    try:
        logger.info("Testing Turso connection...")

        result = await execute("SELECT 1 AS test")

        logger.info("TURSO CONNECTED")
        logger.info("Result: %s", result.rows)

    except Exception:
        logger.exception("TURSO CONNECTION FAILED")


if __name__ == "__main__":
    asyncio.run(main())