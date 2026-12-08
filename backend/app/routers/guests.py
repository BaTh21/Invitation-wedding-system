
import secrets
import string

from typing import Optional

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
    status,
)

from app.schemas import (
    GuestInput,
    GuestUpdate,
)

from app.database import (
    execute,
    rows_as_dicts,
    create_unique_invitation_token,
)

from app.security import require_admin


# =========================================================
# ROUTER
# =========================================================

router = APIRouter(
    prefix="/guests",
    tags=["Guests"],
)


# =========================================================
# CONFIGURATION
# =========================================================

MAX_WEDDING_GUESTS = 1000


# =========================================================
# INVITATION CODE GENERATOR
# =========================================================

def generate_invitation_code(length: int = 8) -> str:
    characters = string.ascii_uppercase + string.digits

    return "".join(
        secrets.choice(characters)
        for _ in range(length)
    )


# =========================================================
# CREATE UNIQUE INVITATION CODE
# =========================================================

async def create_unique_invitation_code(
    wedding_id: int,
    requested_code: Optional[str] = None,
    exclude_guest_id: Optional[int] = None,
) -> str:

    if requested_code is not None:
        code = requested_code.strip().upper()

        if not code:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invitation code cannot be empty.",
            )

        query = """
            SELECT id
            FROM guests
            WHERE wedding_id = ?
              AND UPPER(invitation_code) = ?
        """

        params = [
            wedding_id,
            code,
        ]

        if exclude_guest_id is not None:
            query += " AND id != ?"
            params.append(exclude_guest_id)

        query += " LIMIT 1"

        result = await execute(query, params)
        existing = rows_as_dicts(result)

        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Invitation code already exists in this wedding project.",
            )

        return code

    for _ in range(30):
        code = generate_invitation_code()

        result = await execute(
            """
            SELECT id
            FROM guests
            WHERE wedding_id = ?
              AND UPPER(invitation_code) = ?
            LIMIT 1
            """,
            [
                wedding_id,
                code,
            ],
        )

        existing = rows_as_dicts(result)

        if not existing:
            return code

    raise HTTPException(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        detail="Could not generate a unique invitation code.",
    )


# =========================================================
# VALIDATE GUEST DATA
# =========================================================

def validate_guest_data(data: GuestInput) -> str:

    guest_name = (data.name or "").strip()

    if not guest_name:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Guest name is required.",
        )

    if data.invitation_type not in (
        "individual",
        "couple",
        "family",
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid invitation type.",
        )

    if not 1 <= data.max_guests <= MAX_WEDDING_GUESTS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Maximum guests must be between 1 and 1000.",
        )

    if (
        data.invitation_type == "individual"
        and data.max_guests != 1
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Individual invitations must allow exactly 1 guest.",
        )

    if (
        data.invitation_type == "couple"
        and data.max_guests != 2
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Couple invitations must allow exactly 2 guests.",
        )

    return guest_name


# =========================================================
# VALIDATE MERGED GUEST UPDATE
# =========================================================

def validate_updated_guest(
    guest_name: str,
    invitation_type: str,
    max_guests: int,
):

    if not guest_name.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Guest name is required.",
        )

    if invitation_type not in (
        "individual",
        "couple",
        "family",
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid invitation type.",
        )

    if not 1 <= max_guests <= MAX_WEDDING_GUESTS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Maximum guests must be between 1 and 1000.",
        )

    if (
        invitation_type == "individual"
        and max_guests != 1
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Individual invitations must allow exactly 1 guest.",
        )

    if (
        invitation_type == "couple"
        and max_guests != 2
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Couple invitations must allow exactly 2 guests.",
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

    projects = rows_as_dicts(result)

    if not projects:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Wedding project not found.",
        )

    return projects[0]


# =========================================================
# CHECK PUBLISHED WEDDING
# =========================================================

async def check_published_wedding_by_slug(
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

    projects = rows_as_dicts(result)

    if not projects:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Invitation not found.",
        )

    project = projects[0]

    project_status = str(
        project.get("status") or ""
    ).strip().lower()

    if project_status not in (
        "published",
        "public",
        "active",
    ):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Invitation is not available.",
        )

    return project


# =========================================================
# ADMIN GUEST SELECT
# =========================================================

GUEST_SELECT = """
    SELECT
        id,
        wedding_id,
        name,
        phone,
        email,
        group_name,
        invitation_code,
        invitation_token,
        invitation_type,
        max_guests,
        invitation_title,
        created_at
    FROM guests
"""


# =========================================================
# BUILD INVITATION URL
# =========================================================

def build_invitation_url(
    wedding_slug: str,
    invitation_token: str,
) -> str:

    return (
        f"/w/{wedding_slug}"
        f"?token={invitation_token}"
    )


# =========================================================
# ATTACH INVITATION URL
# =========================================================

def attach_invitation_url(
    guest: dict,
    wedding_slug: str,
):

    token = guest.get("invitation_token")

    guest["invitation_url"] = (
        build_invitation_url(
            wedding_slug,
            token,
        )
        if token
        else None
    )

    return guest


# =========================================================
# GET TOTAL GUEST CAPACITY
# =========================================================

async def get_total_guest_capacity(
    wedding_id: int,
) -> int:

    result = await execute(
        """
        SELECT
            COALESCE(
                SUM(COALESCE(max_guests, 1)),
                0
            ) AS total_guests
        FROM guests
        WHERE wedding_id = ?
        """,
        [wedding_id],
    )

    rows = rows_as_dicts(result)

    if not rows:
        return 0

    return int(rows[0].get("total_guests") or 0)


# =========================================================
# VALIDATE WEDDING GUEST CAPACITY
# =========================================================

async def validate_guest_capacity(
    wedding_id: int,
    new_max_guests: int,
    exclude_guest_id: Optional[int] = None,
):

    current_total = await get_total_guest_capacity(
        wedding_id
    )

    # Exclude the existing guest when updating.
    if exclude_guest_id is not None:

        result = await execute(
            """
            SELECT max_guests
            FROM guests
            WHERE id = ?
              AND wedding_id = ?
            LIMIT 1
            """,
            [
                exclude_guest_id,
                wedding_id,
            ],
        )

        old_guests = rows_as_dicts(result)

        if old_guests:
            old_capacity = int(
                old_guests[0].get("max_guests") or 1
            )

            current_total -= old_capacity

    new_total = current_total + int(new_max_guests)

    if new_total > MAX_WEDDING_GUESTS:

        remaining = max(
            MAX_WEDDING_GUESTS - current_total,
            0,
        )

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "message": (
                    "This wedding project has reached "
                    "its maximum guest capacity."
                ),
                "maximum_guests": MAX_WEDDING_GUESTS,
                "current_guests": current_total,
                "remaining_guests": remaining,
                "requested_guests": new_max_guests,
                "exceeded_by": (
                    new_total - MAX_WEDDING_GUESTS
                ),
            },
        )


# =========================================================
# LIST GUESTS
#
# GET /api/guests?wedding_id=54
# =========================================================

@router.get("")
async def list_guests(
    wedding_id: int = Query(
        ...,
        ge=1,
        description="Wedding project ID",
    ),
    _=Depends(require_admin),
):

    project = await check_wedding_project(
        wedding_id
    )

    result = await execute(
        GUEST_SELECT
        + """
        WHERE wedding_id = ?
        ORDER BY id DESC
        """,
        [wedding_id],
    )

    guests = rows_as_dicts(result)

    for guest in guests:
        attach_invitation_url(
            guest,
            project["slug"],
        )

    total_guests = await get_total_guest_capacity(
        wedding_id
    )

    return {
        "wedding_id": wedding_id,
        "wedding_slug": project["slug"],
        "total": len(guests),
        "total_guests": total_guests,
        "maximum_guests": MAX_WEDDING_GUESTS,
        "remaining_guests": max(
            MAX_WEDDING_GUESTS - total_guests,
            0,
        ),
        "guests": guests,
    }


# =========================================================
# ADD GUEST
#
# POST /api/guests?wedding_id=54
# =========================================================

@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
)
async def add_guest(
    data: GuestInput,
    wedding_id: int = Query(
        ...,
        ge=1,
    ),
    _=Depends(require_admin),
):

    project = await check_wedding_project(
        wedding_id
    )

    guest_name = validate_guest_data(data)

    # Check project capacity before inserting.
    await validate_guest_capacity(
        wedding_id=wedding_id,
        new_max_guests=data.max_guests,
    )

    code = await create_unique_invitation_code(
        wedding_id=wedding_id,
        requested_code=data.invitation_code,
    )

    token = await create_unique_invitation_token()

    try:
        await execute(
            """
            INSERT INTO guests (
                wedding_id,
                name,
                phone,
                email,
                group_name,
                invitation_code,
                invitation_token,
                invitation_type,
                max_guests,
                invitation_title
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            [
                wedding_id,
                guest_name,
                data.phone,
                str(data.email) if data.email else None,
                data.group_name,
                code,
                token,
                data.invitation_type,
                data.max_guests,
                data.invitation_title,
            ],
        )

    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Could not create invitation.",
        ) from exc

    result = await execute(
        GUEST_SELECT
        + """
        WHERE wedding_id = ?
          AND invitation_token = ?
        LIMIT 1
        """,
        [
            wedding_id,
            token,
        ],
    )

    guests = rows_as_dicts(result)

    if not guests:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Invitation was created but could not be retrieved.",
        )

    guest = attach_invitation_url(
        guests[0],
        project["slug"],
    )

    total_guests = await get_total_guest_capacity(
        wedding_id
    )

    return {
        "message": "Invitation created successfully.",
        "project": {
            "id": project["id"],
            "slug": project["slug"],
        },
        "guest": guest,
        "total_guests": total_guests,
        "maximum_guests": MAX_WEDDING_GUESTS,
        "remaining_guests": max(
            MAX_WEDDING_GUESTS - total_guests,
            0,
        ),
    }


# =========================================================
# EDIT GUEST - PARTIAL UPDATE
#
# PUT /api/guests/{guest_id}?wedding_id=54
# =========================================================

@router.put("/{guest_id}")
async def update_guest(
    guest_id: int,
    data: GuestUpdate,
    wedding_id: int = Query(
        ...,
        ge=1,
    ),
    _=Depends(require_admin),
):

    project = await check_wedding_project(
        wedding_id
    )

    result = await execute(
        """
        SELECT *
        FROM guests
        WHERE id = ?
          AND wedding_id = ?
        LIMIT 1
        """,
        [
            guest_id,
            wedding_id,
        ],
    )

    existing_guests = rows_as_dicts(result)

    if not existing_guests:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Guest not found.",
        )

    existing = existing_guests[0]

    update_data = data.model_dump(
        exclude_unset=True,
    )

    if not update_data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No fields provided for update.",
        )

    # -----------------------------------------------------
    # MERGE EXISTING DATA
    # -----------------------------------------------------

    merged = {
        "name": existing["name"],
        "phone": existing.get("phone"),
        "email": existing.get("email"),
        "group_name": existing.get("group_name"),
        "invitation_code": existing.get("invitation_code"),
        "invitation_type": (
            existing.get("invitation_type")
            or "individual"
        ),
        "max_guests": int(
            existing.get("max_guests") or 1
        ),
        "invitation_title": existing.get("invitation_title"),
    }

    merged.update(update_data)

    # Automatically adjust the allowed count when
    # invitation_type changes without max_guests.
    if (
        "invitation_type" in update_data
        and "max_guests" not in update_data
    ):

        if merged["invitation_type"] == "individual":
            merged["max_guests"] = 1

        elif merged["invitation_type"] == "couple":
            merged["max_guests"] = 2

    guest_name = (
        merged["name"] or ""
    ).strip()

    validate_updated_guest(
        guest_name=guest_name,
        invitation_type=merged["invitation_type"],
        max_guests=merged["max_guests"],
    )

    # -----------------------------------------------------
    # CHECK INVITATION CODE
    # -----------------------------------------------------

    code = existing.get("invitation_code")

    if "invitation_code" in update_data:

        code = await create_unique_invitation_code(
            wedding_id=wedding_id,
            requested_code=update_data["invitation_code"],
            exclude_guest_id=guest_id,
        )

    # -----------------------------------------------------
    # CHECK CAPACITY
    # Exclude current guest before adding new capacity.
    # -----------------------------------------------------

    await validate_guest_capacity(
        wedding_id=wedding_id,
        new_max_guests=merged["max_guests"],
        exclude_guest_id=guest_id,
    )

    # -----------------------------------------------------
    # UPDATE GUEST
    # -----------------------------------------------------

    try:
        await execute(
            """
            UPDATE guests
            SET
                name = ?,
                phone = ?,
                email = ?,
                group_name = ?,
                invitation_code = ?,
                invitation_type = ?,
                max_guests = ?,
                invitation_title = ?
            WHERE id = ?
              AND wedding_id = ?
            """,
            [
                guest_name,
                merged["phone"],
                str(merged["email"]) if merged["email"] else None,
                merged["group_name"],
                code,
                merged["invitation_type"],
                merged["max_guests"],
                merged["invitation_title"],
                guest_id,
                wedding_id,
            ],
        )

    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Could not update guest.",
        ) from exc

    # -----------------------------------------------------
    # GET UPDATED GUEST
    # -----------------------------------------------------

    result = await execute(
        GUEST_SELECT
        + """
        WHERE id = ?
          AND wedding_id = ?
        LIMIT 1
        """,
        [
            guest_id,
            wedding_id,
        ],
    )

    guests = rows_as_dicts(result)

    if not guests:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Updated guest could not be retrieved.",
        )

    guest = attach_invitation_url(
        guests[0],
        project["slug"],
    )

    total_guests = await get_total_guest_capacity(
        wedding_id
    )

    return {
        "message": "Guest updated successfully.",
        "guest": guest,
        "total_guests": total_guests,
        "maximum_guests": MAX_WEDDING_GUESTS,
        "remaining_guests": max(
            MAX_WEDDING_GUESTS - total_guests,
            0,
        ),
    }


# =========================================================
# PUBLIC GUEST LOOKUP
#
# GET /api/guests/public/{wedding_slug}/{token}
# =========================================================

@router.get(
    "/public/{wedding_slug}/{token}"
)
async def get_public_guest_invitation(
    wedding_slug: str,
    token: str,
):

    project = await check_published_wedding_by_slug(
        wedding_slug
    )

    result = await execute(
        """
        SELECT
            id,
            name,
            invitation_type,
            max_guests,
            invitation_title
        FROM guests
        WHERE wedding_id = ?
          AND invitation_token = ?
        LIMIT 1
        """,
        [
            project["id"],
            token,
        ],
    )

    guests = rows_as_dicts(result)

    if not guests:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Invitation not found or invalid token.",
        )

    guest = guests[0]

    return {
        "wedding_id": project["id"],
        "wedding_slug": project["slug"],
        "guest": {
            "id": guest["id"],
            "name": guest["name"],
            "invitation_type": guest["invitation_type"],
            "max_guests": guest["max_guests"],
            "invitation_title": guest["invitation_title"],
        },
    }


# =========================================================
# GET SINGLE GUEST
#
# GET /api/guests/{guest_id}?wedding_id=54
# =========================================================

@router.get("/{guest_id}")
async def get_guest(
    guest_id: int,
    wedding_id: int = Query(
        ...,
        ge=1,
    ),
    _=Depends(require_admin),
):

    project = await check_wedding_project(
        wedding_id
    )

    result = await execute(
        GUEST_SELECT
        + """
        WHERE id = ?
          AND wedding_id = ?
        LIMIT 1
        """,
        [
            guest_id,
            wedding_id,
        ],
    )

    guests = rows_as_dicts(result)

    if not guests:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Guest not found in this wedding project.",
        )

    return attach_invitation_url(
        guests[0],
        project["slug"],
    )


# =========================================================
# DELETE GUEST
#
# DELETE /api/guests/{guest_id}?wedding_id=54
# =========================================================

@router.delete("/{guest_id}")
async def delete_guest(
    guest_id: int,
    wedding_id: int = Query(
        ...,
        ge=1,
    ),
    _=Depends(require_admin),
):

    await check_wedding_project(
        wedding_id
    )

    result = await execute(
        """
        SELECT id
        FROM guests
        WHERE id = ?
          AND wedding_id = ?
        LIMIT 1
        """,
        [
            guest_id,
            wedding_id,
        ],
    )

    guests = rows_as_dicts(result)

    if not guests:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Guest not found.",
        )

    # Preserve RSVP history.
    await execute(
        """
        UPDATE rsvps
        SET guest_id = NULL
        WHERE guest_id = ?
          AND wedding_id = ?
        """,
        [
            guest_id,
            wedding_id,
        ],
    )

    await execute(
        """
        DELETE FROM guests
        WHERE id = ?
          AND wedding_id = ?
        """,
        [
            guest_id,
            wedding_id,
        ],
    )

    total_guests = await get_total_guest_capacity(
        wedding_id
    )

    return {
        "message": "Guest deleted successfully.",
        "guest_id": guest_id,
        "wedding_id": wedding_id,
        "total_guests": total_guests,
        "maximum_guests": MAX_WEDDING_GUESTS,
        "remaining_guests": max(
            MAX_WEDDING_GUESTS - total_guests,
            0,
        ),
    }
