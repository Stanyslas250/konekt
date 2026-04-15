from datetime import datetime
from typing import Any
from uuid import UUID

from pydantic import BaseModel, Field


class CmsPageCreate(BaseModel):
    slug: str = Field(min_length=1, max_length=128, pattern="^[a-z0-9-]+$")
    title: str = Field(min_length=1, max_length=255)
    content: str | None = None
    structured_data: dict[str, Any] | None = None
    meta_description: str | None = None
    is_published: bool = False


class CmsPageUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=255)
    content: str | None = None
    structured_data: dict[str, Any] | None = None
    meta_description: str | None = None
    is_published: bool | None = None


class CmsPageOut(BaseModel):
    id: UUID
    slug: str
    title: str
    content: str | None
    structured_data: dict[str, Any] | None
    meta_description: str | None
    is_published: bool
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class CmsPagePublicOut(BaseModel):
    slug: str
    title: str
    content: str | None
    structured_data: dict[str, Any] | None
    meta_description: str | None

    model_config = {"from_attributes": True}
