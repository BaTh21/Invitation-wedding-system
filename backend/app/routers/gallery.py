
from fastapi import APIRouter, Depends, HTTPException, Query

from app.schemas import GalleryInput
from app.database import execute, rows_as_dicts
from app.security import require_admin

router = APIRouter(prefix="/gallery", tags=["Gallery"])


# =========================================================
# GET GALLERY
# =========================================================

@router.get("")
async def list_gallery(
    wedding_id: int = Query(..., gt=0)
):
    """
    Get gallery images belonging to one wedding project.
    """

    project = rows_as_dicts(
        await execute(
            "SELECT id FROM weddings WHERE id = ?",
            [wedding_id]
        )
    )

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Wedding project not found"
        )

    result = await execute(
        """
        SELECT *
        FROM gallery
        WHERE wedding_id = ?
        ORDER BY sort_order ASC, id ASC
        """,
        [wedding_id]
    )

    return rows_as_dicts(result)


# =========================================================
# ADD GALLERY IMAGE
# =========================================================

@router.post("", status_code=201)
async def add_image(
    data: GalleryInput,
    wedding_id: int = Query(..., gt=0),
    _=Depends(require_admin)
):
    """
    Add an image to a specific wedding project.
    """

    project = rows_as_dicts(
        await execute(
            "SELECT id FROM weddings WHERE id = ?",
            [wedding_id]
        )
    )

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Wedding project not found"
        )

    await execute(
        """
        INSERT INTO gallery (
            wedding_id,
            image_url,
            caption,
            sort_order
        )
        VALUES (?, ?, ?, ?)
        """,
        [
            wedding_id,
            data.image_url,
            data.caption,
            data.sort_order
        ]
    )

    return {
        "message": "Image added successfully",
        "wedding_id": wedding_id
    }


# =========================================================
# DELETE GALLERY IMAGE
# =========================================================

@router.delete("/{image_id}")
async def delete_image(
    image_id: int,
    wedding_id: int = Query(..., gt=0),
    _=Depends(require_admin)
):
    """
    Delete an image only from the specified wedding project.
    """

    image = rows_as_dicts(
        await execute(
            """
            SELECT id
            FROM gallery
            WHERE id = ?
            AND wedding_id = ?
            """,
            [image_id, wedding_id]
        )
    )

    if not image:
        raise HTTPException(
            status_code=404,
            detail="Gallery image not found in this wedding project"
        )

    await execute(
        """
        DELETE FROM gallery
        WHERE id = ?
        AND wedding_id = ?
        """,
        [image_id, wedding_id]
    )

    return {
        "message": "Image deleted successfully",
        "wedding_id": wedding_id
    }
