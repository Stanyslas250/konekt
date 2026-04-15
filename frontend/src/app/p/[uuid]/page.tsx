import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { TemplateRenderer } from "@/components/templates/TemplateRenderer";
import { EditorRenderer } from "@/components/editor/EditorRenderer";
import type { SharedPortfolio } from "@/types/portfolio";
import type { EditorTile, EditorTheme } from "@/types/editor";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

async function getSharedPortfolio(
  uuid: string,
): Promise<SharedPortfolio | null> {
  try {
    const res = await fetch(`${API_URL}/api/share/${uuid}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    return (await res.json()) as SharedPortfolio;
  } catch {
    return null;
  }
}

type PageProps = {
  params: Promise<{ uuid: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { uuid } = await params;
  const portfolio = await getSharedPortfolio(uuid);

  if (!portfolio) {
    return { title: "Portfolio introuvable — PortfolioForge" };
  }

  const name = portfolio.data?.wizard?.identity?.name ?? portfolio.title;
  const bio = portfolio.data?.wizard?.identity?.bio ?? `Portfolio de ${name}`;

  return {
    title: `${name} — PortfolioForge`,
    description: bio,
    openGraph: {
      title: `${name} — PortfolioForge`,
      description: bio,
      type: "profile",
    },
  };
}

export default async function SharedPortfolioPage({ params }: PageProps) {
  const { uuid } = await params;
  const portfolio = await getSharedPortfolio(uuid);

  if (!portfolio) {
    notFound();
  }

  const isEditorMode = portfolio.mode === "editor";
  const templateName = portfolio.template_name ?? "Minimal";
  const wizardData = portfolio.data?.wizard ?? {};
  const tiles = (portfolio.data?.tiles ?? []) as EditorTile[];
  const theme = portfolio.data?.theme as EditorTheme | undefined;

  return (
    <div className="min-h-screen bg-background text-foreground">
      {isEditorMode ? (
        <EditorRenderer tiles={tiles} theme={theme} />
      ) : (
        <TemplateRenderer
          templateName={templateName}
          data={wizardData}
          title={portfolio.title}
          isBuiltin={portfolio.is_builtin}
          htmlBody={portfolio.html_body}
          cssStyles={portfolio.css_styles}
        />
      )}
      <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        Créé avec <span className="font-medium text-primary">PortfolioForge</span>
      </footer>
    </div>
  );
}
