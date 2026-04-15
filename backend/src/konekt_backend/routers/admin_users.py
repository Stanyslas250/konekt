from datetime import UTC, datetime

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, select, text
from sqlalchemy.ext.asyncio import AsyncSession

from konekt_backend.auth.jwt import get_admin_user_id
from konekt_backend.db import get_db
from konekt_backend.models import PdfExport, Portfolio
from konekt_backend.schemas.admin_user import (
    AdminUserDetailOut,
    AdminUserListResponse,
    AdminUserOut,
    AdminUserPatchIn,
    AdminUserPortfolioBrief,
)


def _current_month_key() -> str:
    return datetime.now(UTC).strftime("%Y-%m")


router = APIRouter(prefix="/api/admin/users", tags=["admin-users"])


async def _get_user_detail(user_id: str, db: AsyncSession) -> AdminUserDetailOut:
    urow = (
        await db.execute(
            text(
                """
                SELECT "id", "name", "email", "role", "plan", "createdAt"
                FROM "user" WHERE "id" = :uid
                """
            ),
            {"uid": user_id},
        )
    ).mappings().first()

    if urow is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    presult = await db.execute(
        select(Portfolio)
        .where(Portfolio.user_id == user_id)
        .order_by(Portfolio.title)
    )
    portfolios = list(presult.scalars().all())

    month_key = _current_month_key()
    pdf_count = (
        await db.execute(
            select(func.count(PdfExport.id)).where(
                PdfExport.portfolio_id.in_(
                    select(Portfolio.id).where(Portfolio.user_id == user_id)
                ),
                PdfExport.month_key == month_key,
            )
        )
    ).scalar_one()

    return AdminUserDetailOut(
        id=str(urow["id"]),
        name=urow["name"],
        email=str(urow["email"]),
        role=str(urow["role"] or "user"),
        plan=str(urow["plan"] or "free"),
        created_at=urow["createdAt"],
        portfolio_count=len(portfolios),
        portfolios=[
            AdminUserPortfolioBrief(
                id=p.id,
                title=p.title,
                mode=p.mode,
                is_active=p.is_active,
            )
            for p in portfolios
        ],
        pdf_exports_this_month=int(pdf_count or 0),
    )


@router.get("", response_model=AdminUserListResponse)
async def list_users(
    _admin: str = Depends(get_admin_user_id),
    db: AsyncSession = Depends(get_db),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    q: str | None = Query(None, min_length=1, max_length=200),
) -> AdminUserListResponse:
    offset = (page - 1) * page_size
    search = f"%{q.strip()}%" if q else None

    # Ne pas lier NULL avec ILIKE dans la même requête : asyncpg ne peut pas inférer le type.
    if search is None:
        count_sql = text(
            """
            SELECT COUNT(*)::int AS c FROM "user" u
            """
        )
        total_row = (await db.execute(count_sql)).scalar_one()

        list_sql = text(
            """
            SELECT u."id", u."name", u."email", u."role", u."plan", u."createdAt",
                   COALESCE(pc.cnt, 0)::int AS portfolio_count
            FROM "user" u
            LEFT JOIN (
                SELECT user_id, COUNT(*)::int AS cnt FROM portfolios GROUP BY user_id
            ) pc ON pc.user_id = u."id"
            ORDER BY u."createdAt" DESC NULLS LAST
            LIMIT :limit OFFSET :offset
            """
        )
        result = await db.execute(
            list_sql,
            {"limit": page_size, "offset": offset},
        )
    else:
        count_sql = text(
            """
            SELECT COUNT(*)::int AS c FROM "user" u
            WHERE u."email" ILIKE :search OR COALESCE(u."name", '') ILIKE :search
            """
        )
        total_row = (await db.execute(count_sql, {"search": search})).scalar_one()

        list_sql = text(
            """
            SELECT u."id", u."name", u."email", u."role", u."plan", u."createdAt",
                   COALESCE(pc.cnt, 0)::int AS portfolio_count
            FROM "user" u
            LEFT JOIN (
                SELECT user_id, COUNT(*)::int AS cnt FROM portfolios GROUP BY user_id
            ) pc ON pc.user_id = u."id"
            WHERE u."email" ILIKE :search OR COALESCE(u."name", '') ILIKE :search
            ORDER BY u."createdAt" DESC NULLS LAST
            LIMIT :limit OFFSET :offset
            """
        )
        result = await db.execute(
            list_sql,
            {"search": search, "limit": page_size, "offset": offset},
        )

    total = int(total_row or 0)
    rows = result.mappings().all()

    items = [
        AdminUserOut(
            id=str(r["id"]),
            name=r["name"],
            email=str(r["email"]),
            role=str(r["role"] or "user"),
            plan=str(r["plan"] or "free"),
            created_at=r["createdAt"],
            portfolio_count=int(r["portfolio_count"] or 0),
        )
        for r in rows
    ]

    return AdminUserListResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/{user_id}", response_model=AdminUserDetailOut)
async def get_user(
    user_id: str,
    _admin: str = Depends(get_admin_user_id),
    db: AsyncSession = Depends(get_db),
) -> AdminUserDetailOut:
    return await _get_user_detail(user_id, db)


@router.patch("/{user_id}", response_model=AdminUserDetailOut)
async def patch_user(
    user_id: str,
    body: AdminUserPatchIn,
    _admin: str = Depends(get_admin_user_id),
    db: AsyncSession = Depends(get_db),
) -> AdminUserDetailOut:
    if body.plan is None and body.role is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Au moins un champ (plan ou role) est requis",
        )

    exists = (
        await db.execute(
            text('SELECT 1 FROM "user" WHERE "id" = :uid'),
            {"uid": user_id},
        )
    ).first()
    if exists is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    sets: list[str] = []
    params: dict[str, object] = {"uid": user_id}
    if body.plan is not None:
        sets.append('"plan" = :plan')
        params["plan"] = body.plan
    if body.role is not None:
        sets.append('"role" = :role')
        params["role"] = body.role
    sets.append('"updatedAt" = :now')
    params["now"] = datetime.now(UTC)

    await db.execute(
        text(f'UPDATE "user" SET {", ".join(sets)} WHERE "id" = :uid'),
        params,
    )
    await db.commit()

    return await _get_user_detail(user_id, db)
