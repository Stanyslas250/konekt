import type { Metadata } from "next";
import { notFound } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

type CmsPageData = {
  slug: string;
  title: string;
  content: string | null;
  structured_data: Record<string, unknown> | null;
  meta_description: string | null;
};

async function getCmsPage(slug: string): Promise<CmsPageData | null> {
  try {
    const res = await fetch(`${API_URL}/api/cms/${slug}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    return (await res.json()) as CmsPageData;
  } catch {
    return null;
  }
}

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = await getCmsPage(slug);

  if (!page) {
    return { title: "Page introuvable — PortfolioForge" };
  }

  return {
    title: `${page.title} — PortfolioForge`,
    description: page.meta_description ?? undefined,
  };
}

export default async function CmsStaticPage({ params }: PageProps) {
  const { slug } = await params;
  const page = await getCmsPage(slug);

  if (!page) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-8 text-3xl font-bold tracking-tight">{page.title}</h1>
      {page.content && (
        <div
          className="prose prose-invert max-w-none"
          dangerouslySetInnerHTML={{ __html: page.content }}
        />
      )}
    </div>
  );
}
