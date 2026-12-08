
from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
)

from app.schemas import (
    RSVPInput,
    PublicRSVPInput,
)

from app.database import (
    execute,
    rows_as_dicts,
)

from app.security import require_admin


router = APIRouter(
    prefix="/rsvp",
    tags=["RSVP"],
)


# =========================================================
# CHECK WEDDING PROJECT
# =========================================================

async def check_wedding_project(wedding_id: int):

    result = await execute(
        """
        SELECT
            id,
            slug,
            groom_name,
            bride_name,
            status
        FROM weddings
        WHERE id = ?
        LIMIT 1
        """,
        [wedding_id],
    )

    # rows_as_dicts is synchronous: DO NOT use await
    projects = rows_as_dicts(result)

    if not projects:
        raise HTTPException(
            status_code=404,
            detail="Wedding project not found",
        )

    return projects[0]


# =========================================================
# CHECK PUBLISHED PROJECT BY ID
# =========================================================

async def check_published_project(wedding_id: int):

    project = await check_wedding_project(wedding_id)

    if str(
        project.get("status") or ""
    ).strip().lower() != "published":

        raise HTTPException(
            status_code=404,
            detail="Wedding invitation is not available",
        )

    return project


# =========================================================
# CHECK PUBLISHED PROJECT BY SLUG
# =========================================================

async def check_published_project_by_slug(
    wedding_slug: str,
):

    result = await execute(
        """
        SELECT
            id,
            slug,
            groom_name,
            bride_name,
            status
        FROM weddings
        WHERE slug = ?
        LIMIT 1
        """,
        [wedding_slug],
    )

    # rows_as_dicts is synchronous: DO NOT use await
    projects = rows_as_dicts(result)

    if not projects:
        raise HTTPException(
            status_code=404,
            detail="Wedding invitation not found",
        )

    project = projects[0]

    if str(
        project.get("status") or ""
    ).strip().lower() != "published":

        raise HTTPException(
            status_code=404,
            detail="Wedding invitation is not available",
        )

    return project


# =========================================================
# VALIDATE RSVP DATA
# =========================================================

def validate_rsvp_data(
    attendance: str,
    guests_count: int,
    max_guests: int,
):

    attendance = str(
        attendance or ""
    ).strip().lower()

    if attendance not in (
        "yes",
        "no",
        "maybe",
    ):
        raise HTTPException(
            status_code=400,
            detail="Attendance must be yes, no, or maybe",
        )

    try:
        guests_count = int(guests_count)
        max_guests = int(max_guests or 1)

    except (TypeError, ValueError):

        raise HTTPException(
            status_code=400,
            detail="Invalid guest count",
        )

    if not 1 <= guests_count <= 1000:

        raise HTTPException(
            status_code=400,
            detail="Guest count must be between 1 and 1000",
        )

    if not 1 <= max_guests <= 1000:

        raise HTTPException(
            status_code=400,
            detail="Invalid invitation guest limit",
        )

    if guests_count > max_guests:

        raise HTTPException(
            status_code=400,
            detail=(
                f"This invitation allows a maximum of "
                f"{max_guests} guests"
            ),
        )

    return attendance, guests_count


# =========================================================
# SAVE RSVP
# =========================================================

async def save_guest_rsvp(
    wedding_id: int,
    invitation: dict,
    attendance: str,
    guests_count: int,
    message: str = "",
):
    """
    Create or update RSVP for one invitation.

    Each invitation has one latest RSVP record.
    """

    guest_id = invitation["id"]

    guest_name = (
        invitation.get("name") or ""
    ).strip()

    phone = invitation.get("phone")

    message = (
        str(message).strip()
        if message
        else ""
    )

    # -----------------------------------------------------
    # CHECK EXISTING RSVP
    # -----------------------------------------------------

    existing_result = await execute(
        """
        SELECT id
        FROM rsvps
        WHERE wedding_id = ?
          AND guest_id = ?
        ORDER BY id DESC
        LIMIT 1
        """,
        [
            wedding_id,
            guest_id,
        ],
    )

    # rows_as_dicts is synchronous
    existing_rsvps = rows_as_dicts(
        existing_result
    )

    # -----------------------------------------------------
    # UPDATE OR CREATE RSVP
    # -----------------------------------------------------

    try:

        if existing_rsvps:

            rsvp_id = existing_rsvps[0]["id"]

            await execute(
                """
                UPDATE rsvps
                SET
                    guest_name = ?,
                    phone = ?,
                    attendance = ?,
                    guests_count = ?,
                    message = ?
                WHERE id = ?
                  AND wedding_id = ?
                  AND guest_id = ?
                """,
                [
                    guest_name,
                    phone,
                    attendance,
                    guests_count,
                    message,
                    rsvp_id,
                    wedding_id,
                    guest_id,
                ],
            )

            action = "updated"

        else:

            await execute(
                """
                INSERT INTO rsvps (
                    wedding_id,
                    guest_id,
                    guest_name,
                    phone,
                    attendance,
                    guests_count,
                    message
                )
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                [
                    wedding_id,
                    guest_id,
                    guest_name,
                    phone,
                    attendance,
                    guests_count,
                    message,
                ],
            )

            action = "created"

    except Exception as exc:

        print(
            "[RSVP SAVE ERROR]",
            repr(exc),
        )

        raise HTTPException(
            status_code=500,
            detail="Could not save RSVP",
        ) from exc

    return {
        "message": (
            "Your response has been received. Thank you!"
        ),
        "action": action,
        "wedding_id": wedding_id,
        "guest_id": guest_id,
        "guest_name": guest_name,
        "attendance": attendance,
        "guests_count": guests_count,
    }


# =========================================================
# PUBLIC RSVP - SECURE INVITATION TOKEN
# =========================================================

@router.post(
    "/public/{wedding_slug}/{token}",
    status_code=200,
)
async def submit_public_token_rsvp(
    wedding_slug: str,
    token: str,
    data: PublicRSVPInput,
):
    """
    Submit RSVP using the guest's private invitation token.

    Guest identity is obtained from the database.
    Client cannot choose guest_id, guest_name, or phone.
    """

    # -----------------------------------------------------
    # 1. CHECK PUBLISHED WEDDING
    # -----------------------------------------------------

    project = await check_published_project_by_slug(
        wedding_slug,
    )

    wedding_id = project["id"]

    # -----------------------------------------------------
    # 2. FIND GUEST USING TOKEN
    # -----------------------------------------------------

    result = await execute(
        """
        SELECT
            id,
            wedding_id,
            name,
            phone,
            invitation_type,
            max_guests,
            invitation_title
        FROM guests
        WHERE wedding_id = ?
          AND invitation_token = ?
        LIMIT 1
        """,
        [
            wedding_id,
            token,
        ],
    )

    # rows_as_dicts is synchronous
    invitations = rows_as_dicts(result)

    if not invitations:

        raise HTTPException(
            status_code=404,
            detail="Invitation not found or invalid token",
        )

    invitation = invitations[0]

    # -----------------------------------------------------
    # 3. VALIDATE GUEST COUNT
    # -----------------------------------------------------

    try:
        max_guests = int(
            invitation.get("max_guests") or 1
        )

    except (TypeError, ValueError):

        raise HTTPException(
            status_code=400,
            detail="Invalid invitation guest limit",
        )

    attendance, guests_count = validate_rsvp_data(
        attendance=data.attendance,
        guests_count=data.guests_count,
        max_guests=max_guests,
    )

    # -----------------------------------------------------
    # 4. SAVE RSVP
    # -----------------------------------------------------

    return await save_guest_rsvp(
        wedding_id=wedding_id,
        invitation=invitation,
        attendance=attendance,
        guests_count=guests_count,
        message=data.message or "",
    )


# =========================================================
# LEGACY PUBLIC RSVP - INVITATION CODE
# =========================================================

@router.post(
    "",
    status_code=200,
)
async def submit_rsvp(
    data: RSVPInput,
    wedding_id: int = Query(
        ...,
        ge=1,
        description="Wedding project ID",
    ),
):
    """
    Legacy RSVP endpoint.

    Preserved for older frontend pages that use invitation_code.
    New invitation pages should use the secure token endpoint.
    """

    # -----------------------------------------------------
    # 1. CHECK PUBLISHED PROJECT
    # -----------------------------------------------------

    await check_published_project(wedding_id)

    # -----------------------------------------------------
    # 2. VALIDATE INVITATION CODE
    # -----------------------------------------------------

    invitation_code = (
        data.invitation_code.strip().upper()
        if data.invitation_code
        else ""
    )

    if not invitation_code:

        raise HTTPException(
            status_code=400,
            detail="Invitation code is required",
        )

    result = await execute(
        """
        SELECT
            id,
            wedding_id,
            name,
            phone,
            invitation_type,
            max_guests,
            invitation_title
        FROM guests
        WHERE wedding_id = ?
          AND UPPER(invitation_code) = ?
        LIMIT 1
        """,
        [
            wedding_id,
            invitation_code,
        ],
    )

    # rows_as_dicts is synchronous
    invitations = rows_as_dicts(result)

    if not invitations:

        raise HTTPException(
            status_code=404,
            detail="Invalid invitation code",
        )

    invitation = invitations[0]

    # -----------------------------------------------------
    # 3. VALIDATE RSVP
    # -----------------------------------------------------

    try:
        max_guests = int(
            invitation.get("max_guests") or 1
        )

    except (TypeError, ValueError):

        raise HTTPException(
            status_code=400,
            detail="Invalid invitation guest limit",
        )

    attendance, guests_count = validate_rsvp_data(
        attendance=data.attendance,
        guests_count=data.guests_count,
        max_guests=max_guests,
    )

    # -----------------------------------------------------
    # 4. SAVE RSVP
    # -----------------------------------------------------

    return await save_guest_rsvp(
        wedding_id=wedding_id,
        invitation=invitation,
        attendance=attendance,
        guests_count=guests_count,
        message=data.message or "",
    )


# =========================================================
# LIST RSVP - ADMIN ONLY
# =========================================================

@router.get("")
async def list_rsvps(
    wedding_id: int = Query(
        ...,
        ge=1,
        description="Wedding project ID",
    ),
    _=Depends(require_admin),
):

    await check_wedding_project(wedding_id)

    result = await execute(
        """
        SELECT
            id,
            wedding_id,
            guest_id,
            guest_name,
            phone,
            attendance,
            guests_count,
            message
        FROM rsvps
        WHERE wedding_id = ?
        ORDER BY id DESC
        """,
        [wedding_id],
    )

    # rows_as_dicts is synchronous
    return rows_as_dicts(result)


# =========================================================
# RSVP SUMMARY - ADMIN ONLY
# =========================================================

@router.get("/stats")
async def rsvp_stats(
    wedding_id: int = Query(
        ...,
        ge=1,
    ),
    _=Depends(require_admin),
):

    await check_wedding_project(wedding_id)

    result = await execute(
        """
        SELECT
            COUNT(*) AS total_responses,

            COALESCE(
                SUM(
                    CASE
                        WHEN attendance = 'yes'
                        THEN 1
                        ELSE 0
                    END
                ),
                0
            ) AS attending,

            COALESCE(
                SUM(
                    CASE
                        WHEN attendance = 'no'
                        THEN 1
                        ELSE 0
                    END
                ),
                0
            ) AS not_attending,

            COALESCE(
                SUM(
                    CASE
                        WHEN attendance = 'maybe'
                        THEN 1
                        ELSE 0
                    END
                ),
                0
            ) AS maybe,

            COALESCE(
                SUM(
                    CASE
                        WHEN attendance = 'yes'
                        THEN guests_count
                        ELSE 0
                    END
                ),
                0
            ) AS total_attending_guests

        FROM rsvps
        WHERE wedding_id = ?
        """,
        [wedding_id],
    )

    # rows_as_dicts is synchronous
    stats = rows_as_dicts(result)

    if not stats:

        return {
            "total_responses": 0,
            "attending": 0,
            "not_attending": 0,
            "maybe": 0,
            "total_attending_guests": 0,
        }

    row = stats[0]

    return {
        "total_responses": row.get("total_responses") or 0,
        "attending": row.get("attending") or 0,
        "not_attending": row.get("not_attending") or 0,
        "maybe": row.get("maybe") or 0,
        "total_attending_guests": (
            row.get("total_attending_guests") or 0
        ),
    }
