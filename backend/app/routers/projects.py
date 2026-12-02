
from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
)

from app.security import require_admin

from app.schemas import (
    WeddingProjectCreate,
    WeddingProjectUpdate,
)

from app.services.project_service import (
    create_project,
    list_projects,
    get_project_by_id,
    get_project_by_slug,
    update_project,
    delete_project,
)


# =========================================================
# ROUTER
# =========================================================

router = APIRouter(
    prefix="/projects",
    tags=["Wedding Projects"],
)


# =========================================================
# CREATE PROJECT
# POST /api/projects/
# =========================================================

@router.post(
    "/",
    status_code=status.HTTP_201_CREATED,
)
async def create_wedding_project(
    data: WeddingProjectCreate,
    admin=Depends(require_admin),
):
    try:

        project = await create_project(data)

        return {
            "success": True,
            "message": "Wedding project created successfully.",
            "project": project,
        }

    except ValueError as exc:

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )

    except Exception as exc:

        print(
            "CREATE PROJECT ERROR:",
            repr(exc),
        )

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create wedding project.",
        )


# =========================================================
# LIST ALL PROJECTS
# GET /api/projects/
# =========================================================

@router.get("/")
async def get_all_projects(
    admin=Depends(require_admin),
):
    try:

        projects = await list_projects()

        return {
            "success": True,
            "total": len(projects),
            "projects": projects,
        }

    except Exception as exc:

        print(
            "LIST PROJECTS ERROR:",
            repr(exc),
        )

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to load wedding projects.",
        )


# =========================================================
# GET PROJECT BY ID
# GET /api/projects/id/{project_id}
# Keep this route before /{slug}.
# =========================================================

@router.get("/id/{project_id}")
async def get_project_admin(
    project_id: int,
    admin=Depends(require_admin),
):

    try:

        project = await get_project_by_id(
            project_id
        )

        if not project:

            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Wedding project not found.",
            )

        return {
            "success": True,
            "project": project,
        }

    except HTTPException:
        raise

    except Exception as exc:

        print(
            "GET PROJECT BY ID ERROR:",
            repr(exc),
        )

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to load wedding project.",
        )


# =========================================================
# UPDATE PROJECT
# PUT /api/projects/{project_id}
# =========================================================

@router.put("/{project_id}")
async def update_wedding_project(
    project_id: int,
    data: WeddingProjectUpdate,
    admin=Depends(require_admin),
):

    try:

        project = await update_project(
            project_id,
            data,
        )

        if not project:

            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Wedding project not found.",
            )

        return {
            "success": True,
            "message": "Wedding project updated successfully.",
            "project": project,
        }

    except ValueError as exc:

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )

    except HTTPException:
        raise

    except Exception as exc:

        print(
            "UPDATE PROJECT ERROR:",
            repr(exc),
        )

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update wedding project.",
        )


# =========================================================
# DELETE PROJECT
# DELETE /api/projects/{project_id}
# =========================================================

@router.delete("/{project_id}")
async def delete_wedding_project(
    project_id: int,
    admin=Depends(require_admin),
):

    try:

        deleted = await delete_project(
            project_id
        )

        if not deleted:

            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Wedding project not found.",
            )

        return {
            "success": True,
            "message": "Wedding project deleted successfully.",
        }

    except HTTPException:
        raise

    except Exception as exc:

        print(
            "DELETE PROJECT ERROR:",
            repr(exc),
        )

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete wedding project.",
        )


# =========================================================
# PUBLIC WEDDING INVITATION BY SLUG
# GET /api/projects/{slug}
# Example: /api/projects/sok-srey
# =========================================================

@router.get("/{slug}")
async def get_public_wedding_project(
    slug: str,
):

    try:

        project = await get_project_by_slug(
            slug
        )

        if not project:

            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Wedding invitation not found or not published.",
            )

        return {
            "success": True,
            "project": project,
        }

    except HTTPException:
        raise

    except Exception as exc:

        print(
            "PUBLIC WEDDING ERROR:",
            repr(exc),
        )

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to load wedding invitation.",
        )
