from uuid import UUID

from pydantic import BaseModel, Field


class TemplateOut(BaseModel):
    id: UUID
    name: str
    category: str
    thumbnail_url: str | None
    is_premium: bool
    is_builtin: bool = True
    html_body: str | None = None
    css_styles: str | None = None

    model_config = {"from_attributes": True}


class AdminTemplateOut(BaseModel):
    id: UUID
    name: str
    category: str
    thumbnail_url: str | None
    is_premium: bool
    is_builtin: bool
    html_body: str | None = None
    css_styles: str | None = None

    model_config = {"from_attributes": True}


class AdminTemplateCreate(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    category: str = Field(min_length=1, max_length=128)
    is_premium: bool = False
    html_body: str = ""
    css_styles: str = ""
    thumbnail_url: str | None = None


class AdminTemplateUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=255)
    category: str | None = Field(default=None, min_length=1, max_length=128)
    is_premium: bool | None = None
    html_body: str | None = None
    css_styles: str | None = None
    thumbnail_url: str | None = None
