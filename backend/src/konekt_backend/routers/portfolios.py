from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from konekt_backend.auth.jwt import get_current_user_id
from konekt_backend.config import settings
from konekt_backend.db import get_db
from konekt_backend.models import Portfolio, ShareLink
from konekt_backend.schemas.portfolio import PortfolioCreate, PortfolioOut, PortfolioPatch

router = APIRouter(prefix="/api/portfolios", tags=["portfolios"])


async def _enrich_with_share(
    portfolio: Portfolio, db: AsyncSession
) -> PortfolioOut:
    link = (
        await db.execute(
            select(ShareLink).where(ShareLink.portfolio_id == portfolio.id)
        )
    ).scalar_one_or_none()

    out = PortfolioOut.model_validate(portfolio)
    if link:
        out.share_uuid = link.share_uuid
        out.share_url = f"{settings.frontend_url}/p/{link.share_uuid}"
    return out


@router.get("", response_model=list[PortfolioOut])
async def list_portfolios(
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
) -> list[PortfolioOut]:
    result = await db.execute(
        select(Portfolio)
        .where(Portfolio.user_id == user_id)
        .order_by(Portfolio.title)
    )
    portfolios = list(result.scalars().all())
    return [await _enrich_with_share(p, db) for p in portfolios]


@router.get("/{portfolio_id}", response_model=PortfolioOut)
async def get_portfolio(
    portfolio_id: UUID,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
) -> PortfolioOut:
    portfolio = await db.get(Portfolio, portfolio_id)
    if portfolio is None or portfolio.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")
    return await _enrich_with_share(portfolio, db)


@router.post("", response_model=PortfolioOut, status_code=status.HTTP_201_CREATED)
async def create_portfolio(
    body: PortfolioCreate,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
) -> PortfolioOut:
    portfolio = Portfolio(
        user_id=user_id,
        title=body.title,
        mode=body.mode,
        data=body.data,
    )
    db.add(portfolio)
    await db.commit()
    await db.refresh(portfolio)
    return await _enrich_with_share(portfolio, db)


@router.patch("/{portfolio_id}", response_model=PortfolioOut)
async def patch_portfolio(
    portfolio_id: UUID,
    body: PortfolioPatch,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
) -> PortfolioOut:
    portfolio = await db.get(Portfolio, portfolio_id)
    if portfolio is None or portfolio.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")
    if body.title is not None:
        portfolio.title = body.title
    if body.data is not None:
        portfolio.data = body.data
    if body.is_active is not None:
        portfolio.is_active = body.is_active
    await db.commit()
    await db.refresh(portfolio)
    return await _enrich_with_share(portfolio, db)


@router.post(
    "/{portfolio_id}/duplicate",
    response_model=PortfolioOut,
    status_code=status.HTTP_201_CREATED,
)
async def duplicate_portfolio(
    portfolio_id: UUID,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
) -> PortfolioOut:
    source = await db.get(Portfolio, portfolio_id)
    if source is None or source.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")
    clone = Portfolio(
        user_id=user_id,
        title=f"{source.title} (copie)",
        mode=source.mode,
        data=dict(source.data),
        is_active=source.is_active,
    )
    db.add(clone)
    await db.commit()
    await db.refresh(clone)
    return await _enrich_with_share(clone, db)


@router.delete("/{portfolio_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_portfolio(
    portfolio_id: UUID,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
) -> None:
    portfolio = await db.get(Portfolio, portfolio_id)
    if portfolio is None or portfolio.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")
    await db.delete(portfolio)
    await db.commit()
