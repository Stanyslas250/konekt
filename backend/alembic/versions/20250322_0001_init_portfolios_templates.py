"""init portfolios and templates

Revision ID: 20250322_0001
Revises:
Create Date: 2025-03-22

"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "20250322_0001"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "portfolios",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, nullable=False),
        sa.Column("user_id", sa.String(length=255), nullable=False),
        sa.Column("title", sa.String(length=255), nullable=False),
        sa.Column("mode", sa.String(length=32), nullable=False),
        sa.Column(
            "data",
            postgresql.JSONB(astext_type=sa.Text()),
            nullable=False,
            server_default=sa.text("'{}'::jsonb"),
        ),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.text("true")),
    )
    op.create_index("ix_portfolios_user_id", "portfolios", ["user_id"], unique=False)

    op.create_table(
        "templates",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, nullable=False),
        sa.Column("name", sa.String(length=255), nullable=False),
        sa.Column("category", sa.String(length=128), nullable=False),
        sa.Column("thumbnail_url", sa.Text(), nullable=True),
        sa.Column("is_premium", sa.Boolean(), nullable=False, server_default=sa.text("false")),
    )

    templates = sa.table(
        "templates",
        sa.column("id", postgresql.UUID(as_uuid=True)),
        sa.column("name", sa.String(length=255)),
        sa.column("category", sa.String(length=128)),
        sa.column("thumbnail_url", sa.Text()),
        sa.column("is_premium", sa.Boolean()),
    )
    op.bulk_insert(
        templates,
        [
            {
                "id": "11111111-1111-1111-1111-111111111101",
                "name": "Minimal",
                "category": "Développeur",
                "thumbnail_url": None,
                "is_premium": False,
            },
            {
                "id": "11111111-1111-1111-1111-111111111102",
                "name": "Creative",
                "category": "Designer",
                "thumbnail_url": None,
                "is_premium": False,
            },
            {
                "id": "11111111-1111-1111-1111-111111111103",
                "name": "Gallery",
                "category": "Photographe",
                "thumbnail_url": None,
                "is_premium": False,
            },
            {
                "id": "11111111-1111-1111-1111-111111111104",
                "name": "Corporate",
                "category": "Professionnel",
                "thumbnail_url": None,
                "is_premium": False,
            },
            {
                "id": "11111111-1111-1111-1111-111111111105",
                "name": "Bold",
                "category": "Créatif",
                "thumbnail_url": None,
                "is_premium": False,
            },
        ],
    )


def downgrade() -> None:
    op.drop_table("templates")
    op.drop_index("ix_portfolios_user_id", table_name="portfolios")
    op.drop_table("portfolios")
