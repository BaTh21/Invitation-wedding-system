from fastapi import APIRouter, Depends

from app.schemas import GalleryInput
from app.database import execute, rows_as_dicts
from app.security import require_admin

router = APIRouter(prefix="/gallery", tags=["Gallery"])


@router.get("")
async def list_gallery():

    result = await execute(
        "SELECT * FROM gallery ORDER BY sort_order, id"
    )

    return rows_as_dicts(result)


@router.post("", status_code=201)
async def add_image(
    data: GalleryInput,
    _=Depends(require_admin)
):

    await execute(
        """
        INSERT INTO gallery(image_url, caption, sort_order)
        VALUES (?, ?, ?)
        """,
        [
            data.image_url,
            data.caption,
            data.sort_order
        ]
    )

    return {"message": "Image added"}


@router.delete("/{image_id}")
async def delete_image(
    image_id: int,
    _=Depends(require_admin)
):

    await execute(
        "DELETE FROM gallery WHERE id = ?",
        [image_id]
    )

    return {"message": "Image deleted"}