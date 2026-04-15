from datetime import datetime
from typing import Any
from uuid import UUID

from pydantic import BaseModel


class PublishOut(BaseModel):
    share_uuid: str
    share_url: str
    is_permanent: bool
    expires_at: datetime | None

    model_config = {"from_attributes": True}


class SharedPortfolioOut(BaseModel):
    title: str
    mode: str
    data: dict[str, Any]
    template_name: str | None = None
    is_builtin: bool = True
    html_body: str | None = None
    css_styles: str | None = None
