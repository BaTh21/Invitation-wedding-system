
from fastapi import APIRouter, Depends

from app.database import execute, rows_as_dicts
from app.security import get_current_user

router = APIRouter(
    prefix="/admin",
    tags=["Admin"]
)


@router.get("/stats")
async def stats(
    current_user=Depends(get_current_user)
):
    # Total guests
    guests_result = await execute(
        "SELECT COUNT(*) AS total FROM guests"
    )

    # Total wedding events
    events_result = await execute(
        "SELECT COUNT(*) AS total FROM wedding_events"
    )

    # Confirmed RSVPs
    rsvps_result = await execute(
        "SELECT COUNT(*) AS total FROM rsvps WHERE status = 'yes'"
    )

    # Total gallery images
    gallery_result = await execute(
        "SELECT COUNT(*) AS total FROM gallery"
    )

    guests = rows_as_dicts(guests_result)
    events = rows_as_dicts(events_result)
    rsvps = rows_as_dicts(rsvps_result)
    gallery = rows_as_dicts(gallery_result)

    return {
        "total_guests": guests[0]["total"] if guests else 0,
        "total_events": events[0]["total"] if events else 0,
        "confirmed_rsvps": rsvps[0]["total"] if rsvps else 0,
        "total_gallery": gallery[0]["total"] if gallery else 0
    }
