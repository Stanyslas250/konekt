from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field


class AdminUserOut(BaseModel):
    id: str
    name: str | None
    email: str
    role: str
    plan: str
    created_at: datetime
    portfolio_count: int = 0


class AdminUserPortfolioBrief(BaseModel):
    id: UUID
    title: str
    mode: str
    is_active: bool


class AdminUserDetailOut(BaseModel):
    id: str
    name: str | None
    email: str
    role: str
    plan: str
    created_at: datetime
    portfolio_count: int
    portfolios: list[AdminUserPortfolioBrief]
    pdf_exports_this_month: int


class AdminUserPatchIn(BaseModel):
    plan: str | None = Field(default=None, pattern="^(free|paid)$")
    role: str | None = Field(default=None, pattern="^(user|admin)$")


class AdminUserListResponse(BaseModel):
    items: list[AdminUserOut]
    total: int
    page: int
    page_size: int
