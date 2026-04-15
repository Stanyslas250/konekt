import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jwt import PyJWKClient
from sqlalchemy import select, text
from sqlalchemy.ext.asyncio import AsyncSession

from konekt_backend.config import settings
from konekt_backend.db import get_db

_bearer = HTTPBearer(auto_error=False)
_jwks_client = PyJWKClient(settings.jwks_url, cache_keys=True)


def _decode_jwt(token: str) -> dict:
    signing_key = _jwks_client.get_signing_key_from_jwt(token)
    header = jwt.get_unverified_header(token)
    alg = header.get("alg") or "EdDSA"
    return jwt.decode(
        token,
        signing_key.key,
        algorithms=[alg],
        audience=settings.better_auth_audience,
        issuer=settings.better_auth_issuer,
    )


def _extract_user_id(creds: HTTPAuthorizationCredentials | None) -> str:
    if creds is None or creds.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing bearer token",
        )
    try:
        payload = _decode_jwt(creds.credentials)
    except jwt.PyJWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token",
        ) from None
    sub = payload.get("sub")
    if not sub or not isinstance(sub, str):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token subject",
        )
    return sub


async def get_current_user_id(
    creds: HTTPAuthorizationCredentials | None = Depends(_bearer),
) -> str:
    return _extract_user_id(creds)


async def get_admin_user_id(
    creds: HTTPAuthorizationCredentials | None = Depends(_bearer),
    db: AsyncSession = Depends(get_db),
) -> str:
    user_id = _extract_user_id(creds)
    result = await db.execute(
        text('SELECT "role" FROM "user" WHERE "id" = :uid'),
        {"uid": user_id},
    )
    row = result.first()
    if row is None or row.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required",
        )
    return user_id


class JWTVerifier:
    """Utilitaire de test / usage hors FastAPI."""

    def verify(self, token: str) -> dict:
        return _decode_jwt(token)
