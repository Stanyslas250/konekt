"""add share_links and pdf_exports

Revision ID: 20250322_0002
Revises: 20250322_0001
Create Date: 2025-03-22

"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "20250322_0002"
down_revision: Union[str, None] = "20250322_0001"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "share_links",
        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            primary_key=True,
            nullable=False,
        ),
        sa.Column(
            "portfolio_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("portfolios.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("share_uuid", sa.String(36), unique=True, nullable=False),
        sa.Column(
            "is_permanent", sa.Boolean(), nullable=False, server_default=sa.text("false")
        ),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False,
        ),
    )
    op.create_index("ix_share_links_share_uuid", "share_links", ["share_uuid"], unique=True)
    op.create_index("ix_share_links_portfolio_id", "share_links", ["portfolio_id"])

    op.create_table(
        "pdf_exports",
        sa.Column(
            "id",
            postgresql.UUID(as_uuid=True),
            primary_key=True,
            nullable=False,
        ),
        sa.Column(
            "portfolio_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("portfolios.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("file_url", sa.String(1024), nullable=False),
        sa.Column("month_key", sa.String(7), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False,
        ),
    )
    op.create_index("ix_pdf_exports_portfolio_id", "pdf_exports", ["portfolio_id"])
    op.create_index("ix_pdf_exports_month_key", "pdf_exports", ["month_key"])


def downgrade() -> None:
    op.drop_index("ix_pdf_exports_month_key", table_name="pdf_exports")
    op.drop_index("ix_pdf_exports_portfolio_id", table_name="pdf_exports")
    op.drop_table("pdf_exports")
    op.drop_index("ix_share_links_portfolio_id", table_name="share_links")
    op.drop_index("ix_share_links_share_uuid", table_name="share_links")
    op.drop_table("share_links")
