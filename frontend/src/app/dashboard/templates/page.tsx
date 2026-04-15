"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  LayoutTemplate,
  Search,
  Sparkles,
  Plus,
} from "lucide-react";

import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import type { Template } from "@/types/portfolio";
import { TemplatePreview } from "@/components/templates/TemplatePreview";
import { TEMPLATE_PREVIEW_PLACEHOLDER } from "@/lib/template-preview-placeholder";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export default function TemplatesPage() {
  const { data: session } = authClient.useSession();
  const plan = useMemo(() => {
    if (!session?.user || !("plan" in session.user)) return "free";
    return String((session.user as { plan?: string }).plan ?? "free");
  }, [session]);
  const isPaid = plan === "paid";

  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const data = (await apiFetch("/api/templates")) as Template[];
        setTemplates(data);
      } catch (e) {
        toast.error(
          e instanceof Error ? e.message : "Chargement des modèles impossible",
        );
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const categories = useMemo(() => {
    const cats = new Set(templates.map((t) => t.category));
    return Array.from(cats).sort();
  }, [templates]);

  const filtered = useMemo(() => {
    let result = templates;
    if (activeCategory) {
      result = result.filter((t) => t.category === activeCategory);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q),
      );
    }
    return result;
  }, [templates, activeCategory, search]);

  const freeCount = templates.filter((t) => !t.is_premium).length;
  const premiumCount = templates.filter((t) => t.is_premium).length;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Templates</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Explorez notre collection de modèles et créez votre portfolio en un
            clic.
          </p>
        </div>
        <Link
          href="/dashboard/new"
          className={cn(
            buttonVariants(),
            "gap-2 shadow-md shadow-primary/20",
          )}
        >
          <Plus className="h-4 w-4" />
          Nouveau portfolio
        </Link>
      </div>

      {/* Stats */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center gap-4">
                <Skeleton className="h-11 w-11 rounded-xl" />
                <div className="space-y-2">
                  <Skeleton className="h-7 w-14" />
                  <Skeleton className="h-3.5 w-24" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/20">
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
                <LayoutTemplate className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold tabular-nums text-foreground">
                  {templates.length}
                </p>
                <p className="text-xs text-muted-foreground">
                  Total templates
                </p>
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/20">
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10">
                <LayoutTemplate className="h-5 w-5 text-emerald-500" />
              </div>
              <div>
                <p className="text-2xl font-bold tabular-nums text-foreground">
                  {freeCount}
                </p>
                <p className="text-xs text-muted-foreground">Gratuits</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/20">
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10">
                <Sparkles className="h-5 w-5 text-violet-500" />
              </div>
              <div>
                <p className="text-2xl font-bold tabular-nums text-foreground">
                  {premiumCount}
                </p>
                <p className="text-xs text-muted-foreground">Premium</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Rechercher un template…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant={activeCategory === null ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveCategory(null)}
          >
            Tous
          </Button>
          {categories.map((cat) => (
            <Button
              key={cat}
              variant={activeCategory === cat ? "default" : "outline"}
              size="sm"
              onClick={() =>
                setActiveCategory(activeCategory === cat ? null : cat)
              }
            >
              {cat}
            </Button>
          ))}
        </div>
      </div>

      {/* Template Grid */}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-xl border border-border bg-card"
            >
              <Skeleton className="h-[180px] w-full rounded-none" />
              <div className="flex items-center gap-2 border-t border-border px-4 py-3">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="ml-auto h-3 w-16" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/50 py-16">
          <LayoutTemplate className="mb-4 h-12 w-12 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">
            Aucun template trouvé.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((t) => {
            const locked = t.is_premium && !isPaid;
            return (
              <div
                key={t.id}
                className={cn(
                  "group relative flex flex-col overflow-hidden rounded-xl border text-left transition-all",
                  "border-border bg-card hover:border-primary/40 hover:shadow-md",
                  locked && "opacity-60 grayscale-30",
                )}
              >
                {locked && (
                  <div className="absolute right-3 top-3 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    <Sparkles className="h-3 w-3" />
                  </div>
                )}

                <div className="preview-light">
                  <TemplatePreview
                    templateName={t.name}
                    data={TEMPLATE_PREVIEW_PLACEHOLDER}
                    title="Mon portfolio"
                    isBuiltin={t.is_builtin ?? true}
                    htmlBody={t.html_body ?? null}
                    cssStyles={t.css_styles ?? null}
                    height={180}
                    scale={0.25}
                    className="rounded-none border-0 bg-background"
                  />
                </div>

                <div className="flex items-center gap-2 border-t border-border px-4 py-3">
                  <span className="text-sm font-medium">{t.name}</span>
                  {t.is_premium && (
                    <Badge variant="secondary" className="text-[10px]">
                      Premium
                    </Badge>
                  )}
                  <span className="ml-auto text-xs text-muted-foreground">
                    {t.category}
                  </span>
                </div>

                <div className="border-t border-border px-4 py-3">
                  <Link
                    href={`/dashboard/new`}
                    className={cn(
                      buttonVariants({ size: "sm" }),
                      "w-full gap-2",
                      locked && "pointer-events-none opacity-50",
                    )}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {locked ? "Plan Pro requis" : "Utiliser ce modèle"}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
