
import asyncio

import cloudinary
import cloudinary.uploader

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File,
    Form,
    status,
)

from app.database import execute, rows_as_dicts
from app.security import require_admin
from app.config import settings


# =========================================================
# CLOUDINARY CONFIGURATION
# =========================================================

cloudinary.config(
    cloud_name=settings.cloudinary_cloud_name,
    api_key=settings.cloudinary_api_key,
    api_secret=settings.cloudinary_api_secret,
    secure=True,
)


# =========================================================
# ROUTER
# =========================================================

router = APIRouter(
    prefix="/projects",
    tags=["Project Images"],
)


# =========================================================
# IMAGE CONFIGURATION
# =========================================================

IMAGE_CATEGORY = "gallery"

ALLOWED_CONTENT_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
}

PUBLIC_PROJECT_STATUSES = {
    "published",
    "public",
    "active",
}

MAX_FILE_SIZE = 10 * 1024 * 1024


# =========================================================
# CLOUDINARY VALIDATION
# =========================================================

def _check_cloudinary_config():
    if not all([
        settings.cloudinary_cloud_name,
        settings.cloudinary_api_key,
        settings.cloudinary_api_secret,
    ]):
        raise HTTPException(
            status_code=500,
            detail="Cloudinary configuration is missing.",
        )


# =========================================================
# PROJECT EXISTS
# =========================================================

async def _project_exists(project_id: int) -> bool:

    result = await execute(
        """
        SELECT id
        FROM weddings
        WHERE id = ?
        LIMIT 1
        """,
        [project_id],
    )

    # rows_as_dicts is synchronous.
    rows = rows_as_dicts(result)

    return bool(rows)


# =========================================================
# GET PUBLIC PROJECT
# =========================================================

async def _get_public_project(project_id: int):

    result = await execute(
        """
        SELECT id, status
        FROM weddings
        WHERE id = ?
        LIMIT 1
        """,
        [project_id],
    )

    # rows_as_dicts is synchronous.
    rows = rows_as_dicts(result)

    if not rows:
        raise HTTPException(
            status_code=404,
            detail="Wedding project not found.",
        )

    project = rows[0]

    project_status = str(
        project.get("status") or ""
    ).strip().lower()

    if project_status not in PUBLIC_PROJECT_STATUSES:
        raise HTTPException(
            status_code=404,
            detail="Wedding project is not publicly available.",
        )

    return project


# =========================================================
# GET SINGLE PROJECT IMAGE
# =========================================================

async def _get_project_image(
    project_id: int,
    public_id: str,
):

    result = await execute(
        """
        SELECT
            public_id,
            wedding_id,
            category,
            image_url,
            sort_order,
            created_at
        FROM project_images
        WHERE wedding_id = ?
          AND public_id = ?
        LIMIT 1
        """,
        [project_id, public_id],
    )

    # rows_as_dicts is synchronous.
    rows = rows_as_dicts(result)

    return rows[0] if rows else None


# =========================================================
# GET ALL PROJECT IMAGES
# =========================================================

async def _get_all_project_images(project_id: int):

    result = await execute(
        """
        SELECT
            public_id,
            wedding_id,
            category,
            image_url,
            sort_order,
            created_at
        FROM project_images
        WHERE wedding_id = ?
        ORDER BY
            sort_order ASC,
            created_at ASC,
            public_id ASC
        """,
        [project_id],
    )

    # rows_as_dicts is synchronous.
    rows = rows_as_dicts(result)

    return rows


# =========================================================
# NORMALIZE SINGLE IMAGE
# =========================================================

def _normalize_image(image: dict) -> dict:

    image_url = (
        image.get("image_url")
        or image.get("secure_url")
        or image.get("url")
        or image.get("src")
        or ""
    )

    return {
        **image,
        "public_id": image.get("public_id"),
        "wedding_id": image.get("wedding_id"),
        "category": image.get("category") or IMAGE_CATEGORY,
        "image_url": image_url,
        "url": image_url,
        "secure_url": image_url,
        "src": image_url,
        "sort_order": image.get("sort_order", 0),
    }


# =========================================================
# NORMALIZE IMAGE LIST
# =========================================================

def _normalize_images(images: list) -> list:

    return [
        _normalize_image(image)
        for image in images
        if (
            image.get("image_url")
            or image.get("secure_url")
            or image.get("url")
            or image.get("src")
        )
    ]


# =========================================================
# GET PROJECT IMAGES - ADMIN
#
# GET /api/projects/{project_id}/images
# =========================================================

@router.get("/{project_id}/images")
async def get_project_images(
    project_id: int,
    admin=Depends(require_admin),
):

    if not await _project_exists(project_id):
        raise HTTPException(
            status_code=404,
            detail="Wedding project not found.",
        )

    images = await _get_all_project_images(
        project_id
    )

    normalized_images = _normalize_images(
        images
    )

    return {
        "success": True,
        "project_id": project_id,
        "total": len(normalized_images),
        "images": normalized_images,
    }


# =========================================================
# GET PUBLIC PROJECT IMAGES
#
# GET /api/projects/{project_id}/public-images
#
# No Admin Token Required.
# Only published projects are visible.
# =========================================================

@router.get("/{project_id}/public-images")
async def get_public_project_images(
    project_id: int,
):

    project = await _get_public_project(
        project_id
    )

    images = await _get_all_project_images(
        project_id
    )

    normalized_images = _normalize_images(
        images
    )

    return {
        "success": True,
        "project_id": project_id,
        "total": len(normalized_images),
        "images": normalized_images,
        "gallery": normalized_images,
        "data": normalized_images,
    }


# =========================================================
# UPLOAD PROJECT IMAGE
#
# POST /api/projects/{project_id}/images
#
# FormData:
# file = image file
# =========================================================

@router.post(
    "/{project_id}/images",
    status_code=status.HTTP_201_CREATED,
)
async def upload_project_image(
    project_id: int,
    file: UploadFile = File(...),
    admin=Depends(require_admin),
):

    _check_cloudinary_config()

    if not await _project_exists(project_id):
        raise HTTPException(
            status_code=404,
            detail="Wedding project not found.",
        )

    content_type = (
        file.content_type or ""
    ).strip().lower()

    if content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG, WEBP and GIF images are allowed.",
        )

    uploaded = None

    try:

        # -------------------------------------------------
        # READ FILE
        # -------------------------------------------------

        content = await file.read(
            MAX_FILE_SIZE + 1
        )

        if not content:
            raise HTTPException(
                status_code=400,
                detail="Uploaded file is empty.",
            )

        if len(content) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=413,
                detail="Image size must not exceed 10 MB.",
            )

        # -------------------------------------------------
        # UPLOAD TO CLOUDINARY
        # -------------------------------------------------

        uploaded = await asyncio.to_thread(
            cloudinary.uploader.upload,
            content,
            folder=(
                f"khmer-wedding/projects/"
                f"{project_id}/gallery"
            ),
            resource_type="image",
        )

        public_id = uploaded.get("public_id")
        image_url = uploaded.get("secure_url")

        if not public_id or not image_url:
            raise RuntimeError(
                "Cloudinary did not return public_id or secure_url."
            )

        # -------------------------------------------------
        # GET NEXT SORT ORDER
        # -------------------------------------------------

        result = await execute(
            """
            SELECT
                COALESCE(MAX(sort_order), -1) + 1
                AS next_order
            FROM project_images
            WHERE wedding_id = ?
            """,
            [project_id],
        )

        # rows_as_dicts is synchronous.
        order_rows = rows_as_dicts(result)

        sort_order = (
            int(
                order_rows[0].get("next_order") or 0
            )
            if order_rows
            else 0
        )

        # -------------------------------------------------
        # SAVE IMAGE TO TURSO
        # -------------------------------------------------

        await execute(
            """
            INSERT INTO project_images (
                public_id,
                wedding_id,
                category,
                image_url,
                sort_order
            )
            VALUES (?, ?, ?, ?, ?)
            """,
            [
                public_id,
                project_id,
                IMAGE_CATEGORY,
                image_url,
                sort_order,
            ],
        )

        # -------------------------------------------------
        # VERIFY DATABASE INSERT
        # -------------------------------------------------

        saved_image = await _get_project_image(
            project_id,
            public_id,
        )

        if not saved_image:
            raise RuntimeError(
                "Image was uploaded to Cloudinary "
                "but was not found in project_images database."
            )

        normalized_image = _normalize_image(
            saved_image
        )

        return {
            "success": True,
            "message": "Image uploaded successfully.",
            "project_id": project_id,
            "image": normalized_image,
        }

    except HTTPException:
        raise

    except Exception as exc:

        # -------------------------------------------------
        # CLEANUP CLOUDINARY IF DATABASE SAVE FAILED
        # -------------------------------------------------

        if uploaded and uploaded.get("public_id"):

            try:

                await asyncio.to_thread(
                    cloudinary.uploader.destroy,
                    uploaded["public_id"],
                    resource_type="image",
                )

            except Exception:
                pass

        raise HTTPException(
            status_code=500,
            detail=(
                "Failed to upload project image. "
                "Please check Cloudinary and database configuration."
            ),
        ) from exc

    finally:

        await file.close()


# =========================================================
# DELETE PROJECT IMAGE
#
# DELETE /api/projects/{project_id}/images/{public_id}
# =========================================================

@router.delete(
    "/{project_id}/images/{public_id:path}"
)
async def delete_project_image(
    project_id: int,
    public_id: str,
    admin=Depends(require_admin),
):

    _check_cloudinary_config()

    if not await _project_exists(project_id):
        raise HTTPException(
            status_code=404,
            detail="Wedding project not found.",
        )

    image = await _get_project_image(
        project_id,
        public_id,
    )

    if not image:
        raise HTTPException(
            status_code=404,
            detail="Project image not found.",
        )

    try:

        # -------------------------------------------------
        # DELETE FROM CLOUDINARY
        # -------------------------------------------------

        cloud_result = await asyncio.to_thread(
            cloudinary.uploader.destroy,
            public_id,
            resource_type="image",
        )

        if cloud_result.get("result") not in (
            "ok",
            "not found",
        ):
            raise RuntimeError(
                "Cloudinary could not delete the image."
            )

        # -------------------------------------------------
        # DELETE FROM TURSO
        # -------------------------------------------------

        await execute(
            """
            DELETE FROM project_images
            WHERE wedding_id = ?
              AND public_id = ?
            """,
            [project_id, public_id],
        )

        return {
            "success": True,
            "message": "Image deleted successfully.",
            "project_id": project_id,
            "public_id": public_id,
        }

    except Exception as exc:

        raise HTTPException(
            status_code=500,
            detail="Failed to delete project image.",
        ) from exc


# =========================================================
# UPDATE IMAGE ORDER
#
# PUT /api/projects/{project_id}/images/order
# =========================================================

@router.put(
    "/{project_id}/images/order"
)
async def update_project_image_order(
    project_id: int,
    public_id: str = Form(...),
    sort_order: int = Form(...),
    admin=Depends(require_admin),
):

    if not await _project_exists(project_id):
        raise HTTPException(
            status_code=404,
            detail="Wedding project not found.",
        )

    image = await _get_project_image(
        project_id,
        public_id,
    )

    if not image:
        raise HTTPException(
            status_code=404,
            detail="Project image not found.",
        )

    if sort_order < 0:
        raise HTTPException(
            status_code=400,
            detail="Sort order cannot be negative.",
        )

    await execute(
        """
        UPDATE project_images
        SET sort_order = ?
        WHERE wedding_id = ?
          AND public_id = ?
        """,
        [
            sort_order,
            project_id,
            public_id,
        ],
    )

    return {
        "success": True,
        "message": "Image order updated.",
        "project_id": project_id,
        "public_id": public_id,
        "sort_order": sort_order,
    }
