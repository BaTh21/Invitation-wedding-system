
import re
import secrets
import unicodedata

from app.database import execute, rows_as_dicts


def slugify(value: str) -> str:
    """
    Convert a name into a URL-friendly slug.
    Khmer-only names use a generated fallback in generate_unique_slug().
    """
    value = unicodedata.normalize("NFKD", value or "")
    value = value.encode("ascii", "ignore").decode("ascii")
    value = value.lower().strip()
    value = re.sub(r"[^a-z0-9]+", "-", value)
    return value.strip("-")


async def generate_unique_slug(
    groom_name: str,
    bride_name: str,
    exclude_project_id: int | None = None,
) -> str:
    """
    Generate a unique wedding slug.
    Example: bath-nith or wedding-a83f21
    """
    base = slugify(f"{groom_name}-{bride_name}")

    if not base:
        base = "wedding"

    for _ in range(20):
        candidate = (
            base
            if _ == 0
            else f"{base}-{secrets.token_hex(3)}"
        )

        if exclude_project_id is None:
            result = await execute(
                "SELECT id FROM weddings WHERE slug = ? LIMIT 1",
                (candidate,),
            )
        else:
            result = await execute(
                """
                SELECT id FROM weddings
                WHERE slug = ? AND id != ?
                LIMIT 1
                """,
                (candidate, exclude_project_id),
            )

        if not rows_as_dicts(result):
            return candidate

    raise RuntimeError("Unable to generate a unique wedding slug.")
