"""
Seed an admin account into the Better Auth `user` and `account` tables.

Usage:
    python -m konekt_backend.commands.seed_admin

Reads ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME from backend `.env` (via settings)
or from les variables d'environnement du shell.

Le hash du mot de passe utilise le même format que Better Auth (scrypt),
pas bcrypt — voir better-auth/dist/crypto/password.mjs
"""

import hashlib
import os
import secrets
import sys
import unicodedata
import uuid
from datetime import UTC, datetime

import psycopg

from konekt_backend.config import settings

# Identique à better-auth (Noble scrypt) — password.mjs
_SCRYPT_N = 16384
_SCRYPT_r = 16
_SCRYPT_p = 1
_SCRYPT_DKLEN = 64
# maxmem: 128 * N * r * 2 (comme dans Better Auth)
_SCRYPT_MAXMEM = 128 * _SCRYPT_N * _SCRYPT_r * 2


def _sync_dsn() -> str:
    url = settings.database_url
    return url.replace("postgresql+asyncpg://", "postgresql://", 1)


def _hash_password_better_auth(password: str) -> str:
    """
    Produit le même format que hashPassword() de Better Auth :
    ``<salt_hex>:<derived_key_hex>`` où salt est 16 octets aléatoires encodés en hex (32 car),
    et la clé est scrypt(NFKC(password), utf8(salt_hex), N=16384, r=16, p=1, dklen=64).
    """
    salt_hex = secrets.token_hex(16)
    pwd = unicodedata.normalize("NFKC", password).encode("utf-8")
    salt = salt_hex.encode("utf-8")
    key = hashlib.scrypt(
        pwd,
        salt=salt,
        n=_SCRYPT_N,
        r=_SCRYPT_r,
        p=_SCRYPT_p,
        dklen=_SCRYPT_DKLEN,
        maxmem=_SCRYPT_MAXMEM,
    )
    return f"{salt_hex}:{key.hex()}"


def main() -> None:
    email = (os.environ.get("ADMIN_EMAIL") or settings.admin_email).strip()
    password = (
        os.environ.get("ADMIN_PASSWORD") or settings.admin_password or ""
    ).strip()
    name = (os.environ.get("ADMIN_NAME") or settings.admin_name).strip()

    if not password:
        print(
            "ERROR: ADMIN_PASSWORD est requis.\n"
            "  Ajoutez dans backend/.env : ADMIN_PASSWORD=votre_mot_de_passe\n"
            "  ou exportez-la dans le shell avant la commande."
        )
        sys.exit(1)

    dsn = _sync_dsn()
    now = datetime.now(UTC)
    pw_hash = _hash_password_better_auth(password)

    with psycopg.connect(dsn) as conn:
        with conn.cursor() as cur:
            cur.execute(
                'SELECT "id" FROM "user" WHERE "email" = %s', (email,)
            )
            row = cur.fetchone()
            if row:
                user_id = row[0]
                cur.execute(
                    'UPDATE "user" SET "role" = %s, "updatedAt" = %s WHERE "email" = %s',
                    ("admin", now, email),
                )
                cur.execute(
                    """
                    UPDATE "account"
                    SET "password" = %s, "updatedAt" = %s
                    WHERE "userId" = %s AND "providerId" = 'credential'
                    """,
                    (pw_hash, now, user_id),
                )
                conn.commit()
                print(
                    f"Compte {email} mis à jour : rôle admin + mot de passe "
                    f"(hash compatible Better Auth / scrypt)."
                )
                return

            user_id = str(uuid.uuid4())
            account_id = str(uuid.uuid4())

            cur.execute(
                """
                INSERT INTO "user" ("id", "name", "email", "emailVerified", "role", "plan", "createdAt", "updatedAt")
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                """,
                (user_id, name, email, True, "admin", "free", now, now),
            )

            cur.execute(
                """
                INSERT INTO "account" ("id", "userId", "accountId", "providerId", "password", "createdAt", "updatedAt")
                VALUES (%s, %s, %s, %s, %s, %s, %s)
                """,
                (account_id, user_id, user_id, "credential", pw_hash, now, now),
            )

            conn.commit()
            print(f"Compte admin créé : {email} (id={user_id})")


if __name__ == "__main__":
    main()
