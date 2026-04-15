from datetime import timedelta
from io import BytesIO

from minio import Minio

from konekt_backend.config import settings

_client: Minio | None = None


def get_minio() -> Minio:
    global _client
    if _client is None:
        _client = Minio(
            settings.minio_endpoint,
            access_key=settings.minio_access_key,
            secret_key=settings.minio_secret_key,
            secure=settings.minio_secure,
        )
        if not _client.bucket_exists(settings.minio_bucket):
            _client.make_bucket(settings.minio_bucket)
    return _client


def upload_pdf(object_name: str, data: bytes) -> str:
    client = get_minio()
    client.put_object(
        settings.minio_bucket,
        object_name,
        BytesIO(data),
        length=len(data),
        content_type="application/pdf",
    )
    return object_name


def get_presigned_url(object_name: str, expires: timedelta = timedelta(hours=1)) -> str:
    client = get_minio()
    return client.presigned_get_object(settings.minio_bucket, object_name, expires=expires)
