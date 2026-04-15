from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "postgresql://konekt:konekt@127.0.0.1:5432/konekt"
    better_auth_issuer: str = "http://localhost:3000"
    better_auth_audience: str = "http://localhost:3000"
    jwks_url: str = "http://localhost:3000/api/auth/jwks"

    redis_url: str = "redis://localhost:6379/0"

    minio_endpoint: str = "localhost:9000"
    minio_access_key: str = "konekt"
    minio_secret_key: str = "konektminio"
    minio_bucket: str = "konekt-exports"
    minio_secure: bool = False

    gotenberg_url: str = "http://localhost:3100"

    frontend_url: str = "http://localhost:3000"

    # URL de base pour que Chromium (dans le conteneur Gotenberg) charge la page.
    # Si Gotenberg est dans Docker et Next.js sur l'hôte : http://host.docker.internal:3000
    # (sinon localhost:3000 depuis le conteneur ne pointe pas vers votre machine)
    pdf_page_base_url: str = ""

    share_ttl_free: int = 86400  # 24h in seconds
    pdf_quota_free: int = 1  # 1 export/month for free plan

    admin_email: str = "admin@konekt.io"
    admin_password: str = ""
    admin_name: str = "Admin"


settings = Settings()
