
import logging
import uuid
import struct
from typing import Any, Dict, Optional

import cloudinary
import cloudinary.uploader

from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    UploadFile,
    status,
)

from starlette.concurrency import run_in_threadpool

from app.config import settings
from app.database import execute, fetch, fetch_all
from app.security import get_current_admin

from app.services.project_service import (
    create_project,
    list_projects,
    get_project_by_id,
    get_project_by_slug,
    get_published_project_by_slug,
    get_project_images,
    get_project_settings,
    save_project_settings,
    update_project,
    delete_project,
)


logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/projects",
    tags=["Wedding Projects"],
)


# =========================================================
# CLOUDINARY CONFIGURATION
# =========================================================

def configure_cloudinary():

    if not all([
        settings.cloudinary_cloud_name,
        settings.cloudinary_api_key,
        settings.cloudinary_api_secret,
    ]):

        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Cloudinary configuration is incomplete",
        )

    cloudinary.config(
        cloud_name=settings.cloudinary_cloud_name,
        api_key=settings.cloudinary_api_key,
        api_secret=settings.cloudinary_api_secret,
        secure=True,
    )


# =========================================================
# MEDIA CONFIGURATION
# =========================================================

MAX_IMAGE_SIZE = 10 * 1024 * 1024
MAX_VIDEO_SIZE = 100 * 1024 * 1024


ALLOWED_IMAGE_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp",
}

ALLOWED_VIDEO_TYPES = {
    "video/mp4",
    "video/webm",
    "video/quicktime",
}


COUPLE_MEDIA_FIELDS = {

    "groom_image": {
        "url_field": "groom_image",
        "public_id_field": "groom_image_public_id",
        "resource_type": "image",
        "allowed_types": ALLOWED_IMAGE_TYPES,
        "max_size": MAX_IMAGE_SIZE,
        "label": "Groom image",
    },

    "bride_image": {
        "url_field": "bride_image",
        "public_id_field": "bride_image_public_id",
        "resource_type": "image",
        "allowed_types": ALLOWED_IMAGE_TYPES,
        "max_size": MAX_IMAGE_SIZE,
        "label": "Bride image",
    },

    "couple_video": {
        "url_field": "couple_video",
        "public_id_field": "couple_video_public_id",
        "resource_type": "video",
        "allowed_types": ALLOWED_VIDEO_TYPES,
        "max_size": MAX_VIDEO_SIZE,
        "label": "Couple video",
    },
}


# =========================================================
# ERROR LOGGER
# =========================================================

def log_project_error(
    action: str,
    exc: Exception,
):

    logger.exception(
        "Project %s failed: %s",
        action,
        exc,
    )


# =========================================================
# FILE SIGNATURE VALIDATION
# =========================================================

def validate_file_signature(
    content: bytes,
    content_type: str,
) -> bool:

    if not content:
        return False

    # JPEG
    if content_type == "image/jpeg":

        return (
            len(content) >= 3
            and content[:3] == b"\xff\xd8\xff"
        )

    # PNG
    if content_type == "image/png":

        return (
            len(content) >= 8
            and content[:8] == b"\x89PNG\r\n\x1a\n"
        )

    # WEBP
    if content_type == "image/webp":

        return (
            len(content) >= 12
            and content[:4] == b"RIFF"
            and content[8:12] == b"WEBP"
        )

    # MP4 / MOV
    if content_type in (
        "video/mp4",
        "video/quicktime",
    ):

        return (
            len(content) >= 12
            and content[4:8] == b"ftyp"
        )

    # WEBM
    if content_type == "video/webm":

        return (
            len(content) >= 4
            and content[:4] == b"\x1a\x45\xdf\xa3"
        )

    return False


# =========================================================
# MEDIA VALIDATION
# =========================================================

async def validate_upload(
    file: UploadFile,
    allowed_types: set,
    max_size: int,
    media_label: str,
):

    if file.content_type not in allowed_types:

        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail=f"Unsupported {media_label} file type",
        )

    content = await file.read(max_size + 1)

    await file.seek(0)

    if not content:

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"{media_label} file is empty",
        )

    if len(content) > max_size:

        raise HTTPException(
            status_code=status.HTTP_413_CONTENT_TOO_LARGE,
            detail=f"{media_label} file exceeds the allowed size",
        )

    if not validate_file_signature(
        content,
        file.content_type,
    ):

        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail=f"Invalid {media_label} file signature",
        )


async def validate_image(
    file: UploadFile,
):

    await validate_upload(
        file=file,
        allowed_types=ALLOWED_IMAGE_TYPES,
        max_size=MAX_IMAGE_SIZE,
        media_label="Image",
    )


# =========================================================
# COUPLE MEDIA HELPERS
# =========================================================

def get_couple_media_config(
    media_type: str,
):

    config = COUPLE_MEDIA_FIELDS.get(
        media_type
    )

    if not config:

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Invalid media type. "
                "Allowed: groom_image, bride_image, couple_video"
            ),
        )

    return config


async def ensure_project_exists(
    project_id: int,
):

    project = await get_project_by_id(
        project_id
    )

    if not project:

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Wedding project not found",
        )

    return project


# =========================================================
# CLOUDINARY UPLOAD HELPER
# =========================================================

async def upload_to_cloudinary(
    file: UploadFile,
    project_id: int,
    folder_name: str,
    resource_type: str,
):

    configure_cloudinary()

    unique_id = uuid.uuid4().hex

    result = await run_in_threadpool(
        cloudinary.uploader.upload,
        file.file,
        public_id=unique_id,
        folder=(
            f"khmer-wedding/projects/"
            f"{project_id}/{folder_name}"
        ),
        resource_type=resource_type,
        overwrite=False,
    )

    public_id = result.get("public_id")
    secure_url = result.get("secure_url")

    if not public_id or not secure_url:

        raise RuntimeError(
            "Cloudinary returned an invalid upload result"
        )

    return result


# =========================================================
# CLOUDINARY DELETE HELPER
# =========================================================

async def destroy_cloudinary_media(
    public_id: str,
    resource_type: str,
):

    if not public_id:
        return

    configure_cloudinary()

    result = await run_in_threadpool(
        cloudinary.uploader.destroy,
        public_id,
        resource_type=resource_type,
        invalidate=True,
    )

    if result.get("result") not in (
        "ok",
        "not found",
    ):

        raise RuntimeError(
            f"Cloudinary deletion failed: {result}"
        )


# =========================================================
# CREATE PROJECT
# =========================================================

@router.post(
    "/",
    status_code=status.HTTP_201_CREATED,
)
async def create_wedding_project(
    data: Dict[str, Any],
    current_admin=Depends(get_current_admin),
):

    try:

        project = await create_project(
            data
        )

        if not project:

            raise HTTPException(
                status_code=500,
                detail="Project creation returned empty result",
            )

        return project

    except HTTPException:
        raise

    except ValueError as exc:

        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )

    except Exception as exc:

        log_project_error(
            "CREATE",
            exc,
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to create wedding project",
        )


# =========================================================
# LIST PROJECTS
# =========================================================

@router.get("/")
async def get_wedding_projects(
    current_admin=Depends(get_current_admin),
):

    try:

        return await list_projects()

    except Exception as exc:

        log_project_error(
            "LIST",
            exc,
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to load wedding projects",
        )


# =========================================================
# GET PROJECT BY ID
# =========================================================

@router.get("/id/{project_id}")
async def get_wedding_project_by_id(
    project_id: int,
    current_admin=Depends(get_current_admin),
):

    try:

        project = await get_project_by_id(
            project_id
        )

        if not project:

            raise HTTPException(
                status_code=404,
                detail="Wedding project not found",
            )

        return project

    except HTTPException:
        raise

    except Exception as exc:

        log_project_error(
            "GET BY ID",
            exc,
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to load wedding project",
        )


# =========================================================
# GET PROJECT GALLERY IMAGES
# =========================================================

@router.get("/{project_id}/images")
async def get_project_media_list(
    project_id: int,
    current_admin=Depends(get_current_admin),
):

    try:

        await ensure_project_exists(
            project_id
        )

        images = await get_project_images(
            project_id
        )

        return {
            "success": True,
            "images": images,
        }

    except HTTPException:
        raise

    except Exception as exc:

        log_project_error(
            "GET PROJECT IMAGES",
            exc,
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to load project images",
        )


# =========================================================
# UPLOAD PROJECT GALLERY IMAGE
# =========================================================

@router.post(
    "/{project_id}/images",
    status_code=status.HTTP_201_CREATED,
)
async def upload_project_image(
    project_id: int,
    file: UploadFile = File(...),
    category: str = Form(default="gallery"),
    title: str = Form(default=""),
    description: str = Form(default=""),
    current_admin=Depends(get_current_admin),
):

    cloud_result = None

    try:

        await ensure_project_exists(
            project_id
        )

        await validate_image(
            file
        )

        cloud_result = await upload_to_cloudinary(
            file=file,
            project_id=project_id,
            folder_name="images",
            resource_type="image",
        )

        public_id = cloud_result["public_id"]
        image_url = cloud_result["secure_url"]

        await execute(
            """
            INSERT INTO project_images (
                public_id,
                wedding_id,
                category,
                image_url,
                sort_order,
                image_type,
                title,
                description
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            [
                public_id,
                project_id,
                category,
                image_url,
                0,
                "image",
                title,
                description,
            ],
        )

        image = await fetch(
            """
            SELECT *
            FROM project_images
            WHERE public_id = ?
              AND wedding_id = ?
            LIMIT 1
            """,
            [
                public_id,
                project_id,
            ],
        )

        if not image:

            raise RuntimeError(
                "Uploaded image was not found in database"
            )

        return {
            "success": True,
            "message": "Image uploaded successfully",
            "image": image,
        }

    except HTTPException:
        raise

    except Exception as exc:

        if cloud_result:

            try:

                await destroy_cloudinary_media(
                    cloud_result["public_id"],
                    "image",
                )

            except Exception:

                logger.exception(
                    "Failed to clean up Cloudinary gallery image"
                )

        log_project_error(
            "UPLOAD IMAGE",
            exc,
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to upload project image",
        )

    finally:

        await file.close()


# =========================================================
# DELETE PROJECT GALLERY IMAGE
# =========================================================

@router.delete("/{project_id}/images/{public_id}")
async def delete_project_image(
    project_id: int,
    public_id: str,
    current_admin=Depends(get_current_admin),
):

    try:

        await ensure_project_exists(
            project_id
        )

        image = await fetch(
            """
            SELECT public_id, wedding_id
            FROM project_images
            WHERE public_id = ?
              AND wedding_id = ?
            LIMIT 1
            """,
            [
                public_id,
                project_id,
            ],
        )

        if not image:

            raise HTTPException(
                status_code=404,
                detail="Project image not found",
            )

        # Delete database reference first.
        await execute(
            """
            DELETE FROM project_images
            WHERE public_id = ?
              AND wedding_id = ?
            """,
            [
                public_id,
                project_id,
            ],
        )

        # Delete Cloudinary asset.
        cleanup_warning = None

        try:

            await destroy_cloudinary_media(
                public_id,
                "image",
            )

        except Exception:

            logger.exception(
                "Cloudinary gallery image cleanup failed"
            )

            cleanup_warning = (
                "Database record was deleted, but Cloudinary "
                "asset cleanup failed."
            )

        response = {
            "success": True,
            "message": "Project image deleted successfully",
        }

        if cleanup_warning:
            response["warning"] = cleanup_warning

        return response

    except HTTPException:
        raise

    except Exception as exc:

        log_project_error(
            "DELETE IMAGE",
            exc,
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to delete project image",
        )


# =========================================================
# GET COUPLE MEDIA
# =========================================================

@router.get("/{project_id}/couple-media")
async def get_couple_media(
    project_id: int,
    current_admin=Depends(get_current_admin),
):

    try:

        await ensure_project_exists(
            project_id
        )

        project_settings = await get_project_settings(
            project_id
        )

        media = {}

        for media_type, config in COUPLE_MEDIA_FIELDS.items():

            url_field = config["url_field"]
            public_id_field = config["public_id_field"]

            media[media_type] = {
                "url": (
                    project_settings.get(url_field)
                    or ""
                ),
                "public_id": (
                    project_settings.get(public_id_field)
                    or ""
                ),
            }

        return {
            "success": True,
            "media": media,
        }

    except HTTPException:
        raise

    except Exception as exc:

        log_project_error(
            "GET COUPLE MEDIA",
            exc,
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to load couple media",
        )


# =========================================================
# UPLOAD / REPLACE COUPLE MEDIA
# =========================================================

@router.post(
    "/{project_id}/couple-media/{media_type}",
)
async def upload_couple_media(
    project_id: int,
    media_type: str,
    file: UploadFile = File(...),
    current_admin=Depends(get_current_admin),
):

    cloud_result = None

    try:

        await ensure_project_exists(
            project_id
        )

        config = get_couple_media_config(
            media_type
        )

        await validate_upload(
            file=file,
            allowed_types=config["allowed_types"],
            max_size=config["max_size"],
            media_label=config["label"],
        )

        # Read previous Cloudinary reference.
        old_settings = await get_project_settings(
            project_id
        )

        old_public_id = (
            old_settings.get(
                config["public_id_field"]
            )
            or ""
        )

        # Upload new asset.
        cloud_result = await upload_to_cloudinary(
            file=file,
            project_id=project_id,
            folder_name="couple-media",
            resource_type=config["resource_type"],
        )

        new_public_id = cloud_result["public_id"]
        new_url = cloud_result["secure_url"]

        # Save new URL and Public ID first.
        try:

            await save_project_settings(
                project_id,
                {
                    config["url_field"]: new_url,
                    config["public_id_field"]: new_public_id,
                },
            )

        except Exception:

            try:

                await destroy_cloudinary_media(
                    new_public_id,
                    config["resource_type"],
                )

            except Exception:

                logger.exception(
                    "Failed to clean up new couple media after DB error"
                )

            cloud_result = None
            raise

        # New media is now stored in the database.
        # Remove previous Cloudinary asset afterward.
        cleanup_warning = None

        if old_public_id and old_public_id != new_public_id:

            try:

                await destroy_cloudinary_media(
                    old_public_id,
                    config["resource_type"],
                )

            except Exception:

                logger.exception(
                    "Old couple media cleanup failed: %s",
                    old_public_id,
                )

                cleanup_warning = (
                    "New media was saved, but old Cloudinary "
                    "asset cleanup failed."
                )

        response = {
            "success": True,
            "message": (
                f"{config['label']} uploaded successfully"
            ),
            "media": {
                media_type: {
                    "url": new_url,
                    "public_id": new_public_id,
                }
            },
        }

        if cleanup_warning:
            response["warning"] = cleanup_warning

        return response

    except HTTPException:
        raise

    except Exception as exc:

        if cloud_result:

            try:

                await destroy_cloudinary_media(
                    cloud_result["public_id"],
                    COUPLE_MEDIA_FIELDS[media_type]["resource_type"],
                )

            except Exception:

                logger.exception(
                    "Failed to clean up uploaded couple media"
                )

        log_project_error(
            "UPLOAD COUPLE MEDIA",
            exc,
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to upload couple media",
        )

    finally:

        await file.close()


# =========================================================
# DELETE COUPLE MEDIA
# =========================================================

@router.delete("/{project_id}/couple-media/{media_type}")
async def delete_couple_media(
    project_id: int,
    media_type: str,
    current_admin=Depends(get_current_admin),
):

    try:

        await ensure_project_exists(
            project_id
        )

        config = get_couple_media_config(
            media_type
        )

        project_settings = await get_project_settings(
            project_id
        )

        old_public_id = (
            project_settings.get(
                config["public_id_field"]
            )
            or ""
        )

        old_url = (
            project_settings.get(
                config["url_field"]
            )
            or ""
        )

        if not old_public_id and not old_url:

            return {
                "success": True,
                "message": "Media is already empty",
            }

        # Clear DB references first.
        await save_project_settings(
            project_id,
            {
                config["url_field"]: "",
                config["public_id_field"]: "",
            },
        )

        cleanup_warning = None

        if old_public_id:

            try:

                await destroy_cloudinary_media(
                    old_public_id,
                    config["resource_type"],
                )

            except Exception:

                logger.exception(
                    "Cloudinary couple media cleanup failed: %s",
                    old_public_id,
                )

                cleanup_warning = (
                    "Database reference was cleared, but the old "
                    "Cloudinary asset could not be deleted."
                )

        response = {
            "success": True,
            "message": (
                f"{config['label']} deleted successfully"
            ),
            "media": {
                media_type: {
                    "url": "",
                    "public_id": "",
                }
            },
        }

        if cleanup_warning:
            response["warning"] = cleanup_warning

        return response

    except HTTPException:
        raise

    except Exception as exc:

        log_project_error(
            "DELETE COUPLE MEDIA",
            exc,
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to delete couple media",
        )


# =========================================================
# UPDATE PROJECT
# =========================================================

@router.put("/{project_id}")
async def update_wedding_project(
    project_id: int,
    data: Dict[str, Any],
    current_admin=Depends(get_current_admin),
):

    try:

        project = await update_project(
            project_id,
            data,
        )

        if not project:

            raise HTTPException(
                status_code=404,
                detail="Wedding project not found",
            )

        return project

    except HTTPException:
        raise

    except ValueError as exc:

        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )

    except Exception as exc:

        log_project_error(
            "UPDATE",
            exc,
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to update wedding project",
        )


# =========================================================
# DELETE PROJECT
# =========================================================

@router.delete("/{project_id}")
async def delete_wedding_project(
    project_id: int,
    current_admin=Depends(get_current_admin),
):

    try:

        await ensure_project_exists(
            project_id
        )

        # Collect all Cloudinary IDs before deleting DB records.
        project_settings = await get_project_settings(
            project_id
        )

        gallery_images = await get_project_images(
            project_id
        )

        cloudinary_assets = []

        # Couple media.
        for config in COUPLE_MEDIA_FIELDS.values():

            public_id = (
                project_settings.get(
                    config["public_id_field"]
                )
                or ""
            )

            if public_id:

                cloudinary_assets.append(
                    (
                        public_id,
                        config["resource_type"],
                    )
                )

        # Gallery images.
        for image in gallery_images:

            public_id = image.get("public_id")

            if public_id:

                cloudinary_assets.append(
                    (
                        public_id,
                        "image",
                    )
                )

        # Delete project database records.
        deleted = await delete_project(
            project_id
        )

        if not deleted:

            raise HTTPException(
                status_code=404,
                detail="Wedding project not found",
            )

        # Delete Cloudinary assets after database deletion.
        cleanup_errors = []

        if cloudinary_assets:

            try:

                configure_cloudinary()

                for public_id, resource_type in cloudinary_assets:

                    try:

                        await destroy_cloudinary_media(
                            public_id,
                            resource_type,
                        )

                    except Exception as exc:

                        logger.exception(
                            "Cloudinary cleanup failed: %s",
                            public_id,
                        )

                        cleanup_errors.append({
                            "public_id": public_id,
                            "error": str(exc),
                        })

            except Exception as exc:

                logger.exception(
                    "Cloudinary configuration failed during project cleanup"
                )

                cleanup_errors.append({
                    "error": str(exc),
                })

        response = {
            "success": True,
            "message": "Wedding project deleted successfully",
        }

        if cleanup_errors:

            response["warning"] = (
                "Project database records were deleted, "
                "but some Cloudinary assets could not be removed."
            )

            response["cleanup_errors"] = cleanup_errors

        return response

    except HTTPException:
        raise

    except Exception as exc:

        log_project_error(
            "DELETE",
            exc,
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to delete wedding project",
        )


# =========================================================
# PUBLIC PROJECT BY SLUG
# =========================================================

@router.get("/{slug}")
async def get_public_wedding_project(
    slug: str,
):

    try:

        # Only published invitations are public.
        project = await get_published_project_by_slug(
            slug
        )

        if not project:

            raise HTTPException(
                status_code=404,
                detail="Wedding invitation not found",
            )

        return project

    except HTTPException:
        raise

    except Exception as exc:

        log_project_error(
            "PUBLIC GET",
            exc,
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to load wedding invitation",
        )
