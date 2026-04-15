import uuid
from datetime import UTC, datetime, timedelta
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from konekt_backend.auth.jwt import get_current_user_id
from konekt_backend.auth.plan import resolve_user_plan
from konekt_backend.config import settings
from konekt_backend.db import get_db
from konekt_backend.models import Portfolio, ShareLink, Template
from konekt_backend.redis import delete_share, get_share, set_share
from konekt_backend.schemas.share import PublishOut, SharedPortfolioOut

router = APIRouter(tags=["share"])


async def _template_fields(
    portfolio: Portfolio, db: AsyncSession
) -> dict[str, Any]:
    """Extract template name and custom template fields for a portfolio."""
    result: dict[str, Any] = {
        "template_name": None,
        "is_builtin": True,
        "html_body": None,
        "css_styles": None,
    }
    if portfolio.data and portfolio.data.get("templateId"):
        tpl = await db.get(Template, portfolio.data["templateId"])
        if tpl:
            result["template_name"] = tpl.name
            result["is_builtin"] = tpl.is_builtin
            if not tpl.is_builtin:
                result["html_body"] = tpl.html_body
                result["css_styles"] = tpl.css_styles
    return result


@router.post(
    "/api/portfolios/{portfolio_id}/publish",
    response_model=PublishOut,
)
async def publish_portfolio(
    portfolio_id: uuid.UUID,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
) -> PublishOut:
    portfolio = await db.get(Portfolio, portfolio_id)
    if portfolio is None or portfolio.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")

    existing = (
        await db.execute(
            select(ShareLink).where(ShareLink.portfolio_id == portfolio_id)
        )
    ).scalar_one_or_none()

    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Portfolio already published",
        )

    plan = await resolve_user_plan(user_id, db)
    is_permanent = plan != "free"
    share_uuid = str(uuid.uuid4())
    expires_at = None
    ttl = None

    if not is_permanent:
        ttl = settings.share_ttl_free
        expires_at = datetime.now(UTC) + timedelta(seconds=ttl)

    tpl_fields = await _template_fields(portfolio, db)

    redis_data = {
        "portfolio_id": str(portfolio.id),
        "title": portfolio.title,
        "mode": portfolio.mode,
        "data": portfolio.data,
        **tpl_fields,
    }
    await set_share(share_uuid, redis_data, ttl=ttl)

    link = ShareLink(
        portfolio_id=portfolio.id,
        share_uuid=share_uuid,
        is_permanent=is_permanent,
        expires_at=expires_at,
    )
    db.add(link)

    portfolio.is_active = True
    await db.commit()

    return PublishOut(
        share_uuid=share_uuid,
        share_url=f"{settings.frontend_url}/p/{share_uuid}",
        is_permanent=is_permanent,
        expires_at=expires_at,
    )


@router.delete(
    "/api/portfolios/{portfolio_id}/unpublish",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def unpublish_portfolio(
    portfolio_id: uuid.UUID,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
) -> None:
    portfolio = await db.get(Portfolio, portfolio_id)
    if portfolio is None or portfolio.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")

    link = (
        await db.execute(
            select(ShareLink).where(ShareLink.portfolio_id == portfolio_id)
        )
    ).scalar_one_or_none()

    if link is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Portfolio is not published",
        )

    await delete_share(link.share_uuid)
    await db.delete(link)
    portfolio.is_active = False
    await db.commit()


@router.get(
    "/api/share/{share_uuid}",
    response_model=SharedPortfolioOut,
)
async def get_shared_portfolio(
    share_uuid: str,
    db: AsyncSession = Depends(get_db),
) -> SharedPortfolioOut:
    cached = await get_share(share_uuid)
    if cached is not None:
        return SharedPortfolioOut(**cached)

    link = (
        await db.execute(
            select(ShareLink).where(ShareLink.share_uuid == share_uuid)
        )
    ).scalar_one_or_none()

    if link is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Link not found or expired")

    if link.expires_at and link.expires_at < datetime.now(UTC):
        await db.delete(link)
        await db.commit()
        raise HTTPException(status_code=status.HTTP_410_GONE, detail="Link expired")

    portfolio = await db.get(Portfolio, link.portfolio_id)
    if portfolio is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Portfolio not found")

    tpl_fields = await _template_fields(portfolio, db)

    redis_data = {
        "portfolio_id": str(portfolio.id),
        "title": portfolio.title,
        "mode": portfolio.mode,
        "data": portfolio.data,
        **tpl_fields,
    }
    ttl = None if link.is_permanent else settings.share_ttl_free
    await set_share(share_uuid, redis_data, ttl=ttl)

    return SharedPortfolioOut(
        title=portfolio.title,
        mode=portfolio.mode,
        data=portfolio.data,
        **tpl_fields,
    )
