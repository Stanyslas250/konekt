"""Resolve subscription plan from Better Auth `user` table."""

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession


async def resolve_user_plan(user_id: str, db: AsyncSession) -> str:
    result = await db.execute(
        text('SELECT "plan" FROM "user" WHERE "id" = :uid'),
        {"uid": user_id},
    )
    row = result.first()
    if row is None or row.plan is None:
        return "free"
    plan = str(row.plan).strip().lower()
    return plan if plan in ("free", "paid") else "free"
