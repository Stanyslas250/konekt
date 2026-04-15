from datetime import datetime
from uuid import UUID

from pydantic import BaseModel


class PdfExportOut(BaseModel):
    id: UUID
    portfolio_id: UUID
    file_url: str
    month_key: str
    created_at: datetime

    model_config = {"from_attributes": True}


class PdfUrlOut(BaseModel):
    download_url: str


class QuotaOut(BaseModel):
    plan: str
    pdf_exports_used: int
    pdf_exports_limit: int | None
    pdf_can_export: bool
    share_is_permanent: bool
