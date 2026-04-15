from typing import Any
from uuid import UUID

from pydantic import BaseModel, Field


class PortfolioCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    mode: str = Field(pattern="^(template|editor)$")
    data: dict[str, Any] = Field(default_factory=dict)


class PortfolioPatch(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=255)
    data: dict[str, Any] | None = None
    is_active: bool | None = None


class PortfolioOut(BaseModel):
    id: UUID
    user_id: str
    title: str
    mode: str
    data: dict[str, Any]
    is_active: bool
    share_uuid: str | None = None
    share_url: str | None = None

    model_config = {"from_attributes": True}
