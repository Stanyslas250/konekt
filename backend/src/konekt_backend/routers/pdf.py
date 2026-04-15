import logging
import uuid
from datetime import UTC, datetime

import httpx
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from konekt_backend.auth.jwt import get_current_user_id
from konekt_backend.auth.plan import resolve_user_plan
from konekt_backend.config import settings
from konekt_backend.db import get_db
from konekt_backend.models import PdfExport, Portfolio, ShareLink
from konekt_backend.schemas.pdf_export import PdfUrlOut, QuotaOut
from konekt_backend.storage import get_presigned_url, upload_pdf

router = APIRouter(tags=["pdf"])
logger = logging.getLogger(__name__)


def _current_month_key() -> str:
    return datetime.now(UTC).strftime("%Y-%m")


@router.post(
    "/api/portfolios/{portfolio_id}/export-pdf",
    response_model=PdfUrlOut,
)
async def export_pdf(
    portfolio_id: uuid.UUID,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
) -> PdfUrlOut:
    portfolio = await db.get(Portfolio, portfolio_id)
    if portfolio is None or portfolio.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")

    plan = await resolve_user_plan(user_id, db)
    month_key = _current_month_key()

    if plan == "free":
        count = (
            await db.execute(
                select(func.count(PdfExport.id)).where(
                    PdfExport.portfolio_id.in_(
                        select(Portfolio.id).where(Portfolio.user_id == user_id)
                    ),
                    PdfExport.month_key == month_key,
                )
            )
        ).scalar_one()

        if count >= settings.pdf_quota_free:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Export PDF limité à {settings.pdf_quota_free}/mois pour le plan gratuit",
            )

    link = (
        await db.execute(
            select(ShareLink).where(ShareLink.portfolio_id == portfolio_id)
        )
    ).scalar_one_or_none()

    if link is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Le portfolio doit être publié avant l'export PDF",
        )

    base = (settings.pdf_page_base_url or settings.frontend_url).rstrip("/")
    page_url = f"{base}/p/{link.share_uuid}"

    gotenberg_endpoint = f"{settings.gotenberg_url.rstrip('/')}/forms/chromium/convert/url"
    # multipart/form-data (comme curl --form), attendu par Gotenberg
    form_files = {
        "url": (None, page_url),
        "paperWidth": (None, "8.27"),
        "paperHeight": (None, "11.69"),
        "marginTop": (None, "0.4"),
        "marginBottom": (None, "0.4"),
        "marginLeft": (None, "0.4"),
        "marginRight": (None, "0.4"),
        "printBackground": (None, "true"),
        "preferCssPageSize": (None, "false"),
        # Next.js / SSR : laisser le temps au rendu
        "waitDelay": (None, "2s"),
    }

    try:
        async with httpx.AsyncClient(timeout=120.0) as client:
            resp = await client.post(gotenberg_endpoint, files=form_files)
            resp.raise_for_status()
            pdf_bytes = resp.content
    except httpx.HTTPStatusError as exc:
        body = (exc.response.text or "")[:800]
        logger.warning(
            "Gotenberg HTTP %s pour %s — %s",
            exc.response.status_code,
            page_url,
            body,
        )
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=(
                "Gotenberg n'a pas pu générer le PDF. "
                "Si Gotenberg tourne dans Docker, définissez PDF_PAGE_BASE_URL="
                "http://host.docker.internal:3000 (Next.js sur l'hôte). "
                f"Détail: HTTP {exc.response.status_code} — {body or exc!s}"
            ),
        ) from exc
    except httpx.HTTPError as exc:
        logger.exception("Erreur réseau vers Gotenberg (%s)", gotenberg_endpoint)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=(
                f"Impossible d'atteindre Gotenberg ({settings.gotenberg_url}). "
                f"Vérifiez que le service est démarré. Détail: {exc!s}"
            ),
        ) from exc

    object_name = f"pdf/{user_id}/{portfolio_id}/{month_key}-{uuid.uuid4().hex[:8]}.pdf"
    upload_pdf(object_name, pdf_bytes)
    download_url = get_presigned_url(object_name)

    export = PdfExport(
        portfolio_id=portfolio.id,
        file_url=object_name,
        month_key=month_key,
    )
    db.add(export)
    await db.commit()

    return PdfUrlOut(download_url=download_url)


@router.get("/api/users/me/quota", response_model=QuotaOut)
async def get_quota(
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
) -> QuotaOut:
    plan = await resolve_user_plan(user_id, db)
    month_key = _current_month_key()

    count = (
        await db.execute(
            select(func.count(PdfExport.id)).where(
                PdfExport.portfolio_id.in_(
                    select(Portfolio.id).where(Portfolio.user_id == user_id)
                ),
                PdfExport.month_key == month_key,
            )
        )
    ).scalar_one()

    if plan == "free":
        return QuotaOut(
            plan="free",
            pdf_exports_used=count,
            pdf_exports_limit=settings.pdf_quota_free,
            pdf_can_export=count < settings.pdf_quota_free,
            share_is_permanent=False,
        )

    return QuotaOut(
        plan="paid",
        pdf_exports_used=count,
        pdf_exports_limit=None,
        pdf_can_export=True,
        share_is_permanent=True,
    )
