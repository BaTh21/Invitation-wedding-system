
from fastapi import APIRouter, Depends, HTTPException, status
import traceback

from app.security import require_admin

from app.schemas import (
    WeddingProjectCreate,
    WeddingProjectUpdate,
)

from app.services.project_service import (
    list_projects,
    get_project_by_id,
    get_project_by_slug,
    create_project,
    update_project,
    delete_project,
)


router = APIRouter(
    prefix="/projects",
    tags=["Wedding Projects"],
)


VALID_STATUSES = {"draft", "published"}
VALID_DESIGNS = {"khmer", "luxury", "modern"}


def validate_project_data(data):

    status_value = getattr(data, "status", None)
    design_value = getattr(data, "design", None)

    if status_value is not None:
        if status_value not in VALID_STATUSES:
            raise HTTPException(
                status_code=422,
                detail="Status must be 'draft' or 'published'.",
            )

    if design_value is not None:
        if design_value not in VALID_DESIGNS:
            raise HTTPException(
                status_code=422,
                detail="Design must be 'khmer', 'luxury', or 'modern'.",
            )


@router.get("/")
async def get_projects(
    current_admin=Depends(require_admin),
):
    try:
        projects = await list_projects()

        return {
            "projects": projects,
            "total": len(projects),
        }

    except Exception:
        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail="Unable to load wedding projects.",
        )


@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_wedding_project(
    data: WeddingProjectCreate,
    current_admin=Depends(require_admin),
):
    validate_project_data(data)

    try:
        project = await create_project(data)

        if not project:
            raise HTTPException(
                status_code=500,
                detail="Project could not be created.",
            )

        return {
            "message": "Wedding project created successfully.",
            "project": project,
            "id": project["id"],
            "groom_name": project["groom_name"],
            "bride_name": project["bride_name"],
            "slug": project["slug"],
            "status": project["status"],
            "invitation_url": f"/w/{project['slug']}",
        }

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )

    except HTTPException:
        raise

    except Exception as exc:
        print("CREATE PROJECT ERROR:", str(exc))
        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail=str(exc),
        )


@router.get("/id/{project_id}")
async def get_project_detail(
    project_id: int,
    current_admin=Depends(require_admin),
):
    try:
        project = await get_project_by_id(project_id)

        if not project:
            raise HTTPException(
                status_code=404,
                detail="Wedding project not found.",
            )

        return project

    except HTTPException:
        raise

    except Exception:
        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail="Unable to load project details.",
        )


@router.get("/{slug}")
async def get_public_wedding(slug: str):

    try:
        project = await get_project_by_slug(slug)

        if not project:
            raise HTTPException(
                status_code=404,
                detail="Wedding invitation not found.",
            )

        if project.get("status") != "published":
            raise HTTPException(
                status_code=404,
                detail="This wedding invitation is not available.",
            )

        return project

    except HTTPException:
        raise

    except Exception:
        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail="Unable to load wedding invitation.",
        )


@router.put("/{project_id}")
async def update_wedding_project(
    project_id: int,
    data: WeddingProjectUpdate,
    current_admin=Depends(require_admin),
):
    validate_project_data(data)

    try:
        project = await update_project(project_id, data)

        if not project:
            raise HTTPException(
                status_code=404,
                detail="Wedding project not found.",
            )

        return {
            "message": "Wedding project updated successfully.",
            "project": project,
            "id": project["id"],
            "slug": project["slug"],
            "status": project["status"],
            "invitation_url": f"/w/{project['slug']}",
        }

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )

    except HTTPException:
        raise

    except Exception:
        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail="Unable to update wedding project.",
        )


@router.delete("/{project_id}")
async def delete_wedding_project(
    project_id: int,
    current_admin=Depends(require_admin),
):
    try:
        deleted = await delete_project(project_id)

        if not deleted:
            raise HTTPException(
                status_code=404,
                detail="Wedding project not found.",
            )

        return {
            "message": "Wedding project deleted successfully.",
            "id": project_id,
        }

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )

    except HTTPException:
        raise

    except Exception:
        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail="Unable to delete wedding project.",
        )
