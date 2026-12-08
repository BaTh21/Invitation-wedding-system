
from typing import Any, Dict
import traceback

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
)

from app.security import get_current_admin

from app.services.project_service import (
    create_project,
    list_projects,
    get_project_by_id,
    get_project_by_slug,
    update_project,
    delete_project,
)


router = APIRouter(
    prefix="/projects",
    tags=["Wedding Projects"],
)


# =========================================================
# ERROR LOGGER
# =========================================================

def log_project_error(action: str, exc: Exception):
    print("\n" + "=" * 60)
    print(f"[PROJECT {action} ERROR]")
    print("ERROR:", repr(exc))
    traceback.print_exc()
    print("=" * 60 + "\n")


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
        project = await create_project(data)

        if not project:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Project creation returned empty result",
            )

        return project

    except HTTPException:
        raise

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )

    except Exception as exc:
        log_project_error("CREATE", exc)

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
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
        print("\n[PROJECT LIST] Loading wedding projects...")

        projects = await list_projects()

        print(
            f"[PROJECT LIST] Successfully loaded "
            f"{len(projects)} project(s)"
        )

        return projects

    except Exception as exc:
        log_project_error("LIST", exc)

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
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
        project = await get_project_by_id(project_id)

        if not project:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Wedding project not found",
            )

        return project

    except HTTPException:
        raise

    except Exception as exc:
        log_project_error("GET BY ID", exc)

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to load wedding project",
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
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Wedding project not found",
            )

        return project

    except HTTPException:
        raise

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )

    except Exception as exc:
        log_project_error("UPDATE", exc)

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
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
        deleted = await delete_project(project_id)

        if not deleted:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Wedding project not found",
            )

        return {
            "success": True,
            "message": "Wedding project deleted successfully",
        }

    except HTTPException:
        raise

    except Exception as exc:
        log_project_error("DELETE", exc)

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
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
        project = await get_project_by_slug(slug)

        if not project:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Wedding invitation not found",
            )

        return project

    except HTTPException:
        raise

    except Exception as exc:
        log_project_error("PUBLIC GET", exc)

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to load wedding invitation",
        )
