import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from konekt_backend.auth.jwt import get_admin_user_id
from konekt_backend.db import get_db
from konekt_backend.models import CmsPage
from konekt_backend.schemas.cms import (
    CmsPageCreate,
    CmsPageOut,
    CmsPagePublicOut,
    CmsPageUpdate,
)

router = APIRouter(tags=["admin-cms"])


# ── Admin endpoints ──


@router.get("/api/admin/cms", response_model=list[CmsPageOut])
async def list_pages(
    _admin: str = Depends(get_admin_user_id),
    db: AsyncSession = Depends(get_db),
) -> list[CmsPage]:
    result = await db.execute(select(CmsPage).order_by(CmsPage.slug))
    return list(result.scalars().all())


@router.get("/api/admin/cms/{page_id}", response_model=CmsPageOut)
async def get_page(
    page_id: uuid.UUID,
    _admin: str = Depends(get_admin_user_id),
    db: AsyncSession = Depends(get_db),
) -> CmsPage:
    page = await db.get(CmsPage, page_id)
    if page is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")
    return page


@router.post(
    "/api/admin/cms",
    response_model=CmsPageOut,
    status_code=status.HTTP_201_CREATED,
)
async def create_page(
    body: CmsPageCreate,
    _admin: str = Depends(get_admin_user_id),
    db: AsyncSession = Depends(get_db),
) -> CmsPage:
    existing = (
        await db.execute(select(CmsPage).where(CmsPage.slug == body.slug))
    ).scalar_one_or_none()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Le slug '{body.slug}' existe déjà",
        )
    page = CmsPage(
        slug=body.slug,
        title=body.title,
        content=body.content,
        structured_data=body.structured_data,
        meta_description=body.meta_description,
        is_published=body.is_published,
    )
    db.add(page)
    await db.commit()
    await db.refresh(page)
    return page


@router.put("/api/admin/cms/{page_id}", response_model=CmsPageOut)
async def update_page(
    page_id: uuid.UUID,
    body: CmsPageUpdate,
    _admin: str = Depends(get_admin_user_id),
    db: AsyncSession = Depends(get_db),
) -> CmsPage:
    page = await db.get(CmsPage, page_id)
    if page is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")

    if body.title is not None:
        page.title = body.title
    if body.content is not None:
        page.content = body.content
    if body.structured_data is not None:
        page.structured_data = body.structured_data
    if body.meta_description is not None:
        page.meta_description = body.meta_description
    if body.is_published is not None:
        page.is_published = body.is_published

    await db.commit()
    await db.refresh(page)
    return page


@router.delete("/api/admin/cms/{page_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_page(
    page_id: uuid.UUID,
    _admin: str = Depends(get_admin_user_id),
    db: AsyncSession = Depends(get_db),
) -> None:
    page = await db.get(CmsPage, page_id)
    if page is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")
    await db.delete(page)
    await db.commit()


# ── Public endpoint ──


@router.get("/api/cms/{slug}", response_model=CmsPagePublicOut)
async def get_public_page(
    slug: str,
    db: AsyncSession = Depends(get_db),
) -> CmsPage:
    page = (
        await db.execute(
            select(CmsPage).where(CmsPage.slug == slug, CmsPage.is_published.is_(True))
        )
    ).scalar_one_or_none()
    if page is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Page not found")
    return page
