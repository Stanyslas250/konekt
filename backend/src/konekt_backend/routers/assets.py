import uuid
from io import BytesIO

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from PIL import Image

from konekt_backend.auth.jwt import get_current_user_id
from konekt_backend.config import settings
from konekt_backend.storage import get_minio

router = APIRouter(prefix="/api/assets", tags=["assets"])

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/gif", "image/webp", "image/bmp", "image/tiff"}
MAX_SIZE = 5 * 1024 * 1024  # 5 MB
ASSETS_BUCKET = "konekt-assets"


def _ensure_bucket() -> None:
    client = get_minio()
    if not client.bucket_exists(ASSETS_BUCKET):
        client.make_bucket(ASSETS_BUCKET)


@router.post("/upload")
async def upload_asset(
    file: UploadFile = File(...),
    user_id: str = Depends(get_current_user_id),
) -> dict[str, str]:
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Type de fichier non supporté : {file.content_type}",
        )

    data = await file.read()
    if len(data) > MAX_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Le fichier ne doit pas dépasser 5 Mo.",
        )

    # Convert to WebP
    try:
        img = Image.open(BytesIO(data))
        img = img.convert("RGBA") if img.mode in ("RGBA", "LA", "PA") else img.convert("RGB")
        buf = BytesIO()
        img.save(buf, format="WEBP", quality=85)
        webp_data = buf.getvalue()
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Impossible de traiter l'image : {exc}",
        ) from exc

    object_name = f"assets/{user_id}/{uuid.uuid4()}.webp"
    _ensure_bucket()
    client = get_minio()
    client.put_object(
        ASSETS_BUCKET,
        object_name,
        BytesIO(webp_data),
        length=len(webp_data),
        content_type="image/webp",
    )

    # Build public URL
    url = f"http://{settings.minio_endpoint}/{ASSETS_BUCKET}/{object_name}"

    return {"url": url}
