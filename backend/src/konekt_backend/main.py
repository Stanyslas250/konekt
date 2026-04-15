from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from konekt_backend.routers import (
    admin_cms_router,
    admin_templates_router,
    admin_users_router,
    assets_router,
    pdf_router,
    portfolios_router,
    share_router,
    templates_router,
)

app = FastAPI(title="Konekt API", version="0.3.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(portfolios_router)
app.include_router(templates_router)
app.include_router(share_router)
app.include_router(pdf_router)
app.include_router(admin_templates_router)
app.include_router(admin_users_router)
app.include_router(admin_cms_router)
app.include_router(assets_router)


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}
