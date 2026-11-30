from fastapi import APIRouter, Depends

from app.database import execute, rows_as_dicts
from app.security import require_admin

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/stats")
async def stats(
    _=Depends(require_admin)
):

    guests = rows_as_dicts(
        await execute("SELECT COUNT(*) AS total FROM guests")
    )[0]["total"]

    rsvps = rows_as_dicts(
        await execute("SELECT COUNT(*) AS total FROM rsvps")
    )[0]["total"]

    attending = rows_as_dicts(
        await execute(
            "SELECT COUNT(*) AS total FROM rsvps WHERE attendance = 'yes'"
        )
    )[0]["total"]

    not_attending = rows_as_dicts(
        await execute(
            "SELECT COUNT(*) AS total FROM rsvps WHERE attendance = 'no'"
        )
    )[0]["total"]

    return {
        "guests": guests,
        "rsvps": rsvps,
        "attending": attending,
        "not_attending": not_attending
    }