from konekt_backend.routers.admin_cms import router as admin_cms_router
from konekt_backend.routers.admin_templates import router as admin_templates_router
from konekt_backend.routers.admin_users import router as admin_users_router
from konekt_backend.routers.assets import router as assets_router
from konekt_backend.routers.pdf import router as pdf_router
from konekt_backend.routers.portfolios import router as portfolios_router
from konekt_backend.routers.share import router as share_router
from konekt_backend.routers.templates import router as templates_router

__all__ = [
    "admin_cms_router",
    "admin_templates_router",
    "admin_users_router",
    "assets_router",
    "pdf_router",
    "portfolios_router",
    "share_router",
    "templates_router",
]
