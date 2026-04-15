import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from konekt_backend.auth.jwt import get_admin_user_id
from konekt_backend.db import get_db
from konekt_backend.models import Template
from konekt_backend.schemas.template import (
    AdminTemplateCreate,
    AdminTemplateOut,
    AdminTemplateUpdate,
)

router = APIRouter(prefix="/api/admin/templates", tags=["admin-templates"])


@router.get("", response_model=list[AdminTemplateOut])
async def list_templates(
    _admin: str = Depends(get_admin_user_id),
    db: AsyncSession = Depends(get_db),
) -> list[Template]:
    result = await db.execute(select(Template).order_by(Template.name))
    return list(result.scalars().all())


@router.get("/{template_id}", response_model=AdminTemplateOut)
async def get_template(
    template_id: uuid.UUID,
    _admin: str = Depends(get_admin_user_id),
    db: AsyncSession = Depends(get_db),
) -> Template:
    tpl = await db.get(Template, template_id)
    if tpl is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")
    return tpl


@router.post("", response_model=AdminTemplateOut, status_code=status.HTTP_201_CREATED)
async def create_template(
    body: AdminTemplateCreate,
    _admin: str = Depends(get_admin_user_id),
    db: AsyncSession = Depends(get_db),
) -> Template:
    tpl = Template(
        name=body.name,
        category=body.category,
        is_premium=body.is_premium,
        html_body=body.html_body,
        css_styles=body.css_styles,
        thumbnail_url=body.thumbnail_url,
        is_builtin=False,
    )
    db.add(tpl)
    await db.commit()
    await db.refresh(tpl)
    return tpl


@router.put("/{template_id}", response_model=AdminTemplateOut)
async def update_template(
    template_id: uuid.UUID,
    body: AdminTemplateUpdate,
    _admin: str = Depends(get_admin_user_id),
    db: AsyncSession = Depends(get_db),
) -> Template:
    tpl = await db.get(Template, template_id)
    if tpl is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")

    if body.name is not None:
        tpl.name = body.name
    if body.category is not None:
        tpl.category = body.category
    if body.is_premium is not None:
        tpl.is_premium = body.is_premium
    if body.thumbnail_url is not None:
        tpl.thumbnail_url = body.thumbnail_url
    if body.html_body is not None:
        tpl.html_body = body.html_body
    if body.css_styles is not None:
        tpl.css_styles = body.css_styles

    await db.commit()
    await db.refresh(tpl)
    return tpl


@router.delete("/{template_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_template(
    template_id: uuid.UUID,
    _admin: str = Depends(get_admin_user_id),
    db: AsyncSession = Depends(get_db),
) -> None:
    tpl = await db.get(Template, template_id)
    if tpl is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")
    if tpl.is_builtin:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Les templates intégrés ne peuvent pas être supprimés",
        )
    await db.delete(tpl)
    await db.commit()
