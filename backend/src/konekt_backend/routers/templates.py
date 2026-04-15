from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from konekt_backend.auth.jwt import get_current_user_id
from konekt_backend.db import get_db
from konekt_backend.models import Template
from konekt_backend.schemas.template import TemplateOut

router = APIRouter(prefix="/api/templates", tags=["templates"])


@router.get("", response_model=list[TemplateOut])
async def list_templates(
    _user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
) -> list[Template]:
    result = await db.execute(select(Template).order_by(Template.name))
    return list(result.scalars().all())
