"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Loader2, Briefcase, FileText, Globe, FileDown } from "lucide-react";

import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import type { Portfolio, PublishResult, Quota, Template } from "@/types/portfolio";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PortfolioCard } from "@/components/dashboard/portfolio-card";
import { PortfolioEmptyState } from "@/components/dashboard/portfolio-empty-state";
import {
  StatCard,
  StatSkeleton,
  PortfolioSkeleton,
} from "@/components/dashboard/stat-card";

export default function DashboardPage() {
  const { data: session, isPending } = authClient.useSession();
  const [items, setItems] = useState<Portfolio[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [quota, setQuota] = useState<Quota | null>(null);
  const [busyIds, setBusyIds] = useState<Set<string>>(new Set());

  const markBusy = (id: string) => setBusyIds((s) => new Set(s).add(id));
  const clearBusy = (id: string) =>
    setBusyIds((s) => {
      const next = new Set(s);
      next.delete(id);
      return next;
    });

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const [data, q, tpls] = await Promise.all([
        apiFetch("/api/portfolios") as Promise<Portfolio[]>,
        apiFetch("/api/users/me/quota") as Promise<Quota>,
        apiFetch("/api/templates") as Promise<Template[]>,
      ]);
      setItems(data);
      setQuota(q);
      setTemplates(tpls);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Chargement impossible");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function remove(id: string) {
    if (!confirm("Supprimer ce portfolio ?")) return;
    markBusy(id);
    try {
      await apiFetch(`/api/portfolios/${id}`, { method: "DELETE" });
      toast.success("Portfolio supprimé");
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Suppression impossible");
    } finally {
      clearBusy(id);
    }
  }

  async function duplicate(id: string) {
    markBusy(id);
    try {
      await apiFetch(`/api/portfolios/${id}/duplicate`, { method: "POST" });
      toast.success("Portfolio dupliqué");
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Duplication impossible");
    } finally {
      clearBusy(id);
    }
  }

  async function publish(id: string) {
    markBusy(id);
    try {
      const result = (await apiFetch(`/api/portfolios/${id}/publish`, {
        method: "POST",
      })) as PublishResult;
      await navigator.clipboard.writeText(result.share_url);
      toast.success("Portfolio publié ! Lien copié dans le presse-papiers.");
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Publication impossible");
    } finally {
      clearBusy(id);
    }
  }

  async function unpublish(id: string) {
    if (!confirm("Dépublier ce portfolio ?")) return;
    markBusy(id);
    try {
      await apiFetch(`/api/portfolios/${id}/unpublish`, { method: "DELETE" });
      toast.success("Portfolio dépublié");
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Dépublication impossible");
    } finally {
      clearBusy(id);
    }
  }

  async function exportPdf(id: string) {
    markBusy(id);
    try {
      const result = (await apiFetch(`/api/portfolios/${id}/export-pdf`, {
        method: "POST",
      })) as { download_url: string };
      window.open(result.download_url, "_blank");
      toast.success("PDF généré !");
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Export PDF impossible");
    } finally {
      clearBusy(id);
    }
  }

  function copyShareLink(url: string) {
    navigator.clipboard.writeText(url);
    toast.success("Lien copié !");
  }

  if (isPending) {
    return (
      <div className="flex flex-1 items-center justify-center p-8 text-muted-foreground">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Chargement…
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
        <p className="text-muted-foreground">Session expirée.</p>
        <Link href="/login" className={cn(buttonVariants())}>
          Se reconnecter
        </Link>
      </div>
    );
  }

  const published = items.filter((p) => p.share_uuid).length;
  const drafts = items.filter((p) => !p.share_uuid).length;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 p-6 lg:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Bonjour, {session.user.name?.split(" ")[0] ?? "là"} 👋
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Gérez vos portfolios et suivez vos statistiques.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/dashboard/new" className={cn(buttonVariants(), "gap-2 shadow-md shadow-primary/20")}>
            <Plus className="h-4 w-4" />
            Nouveau portfolio
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <StatSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total portfolios"
            value={items.length}
            icon={Briefcase}
            iconColor="text-primary"
            iconBg="bg-primary/10"
          />
          <StatCard
            label="Publiés"
            value={published}
            icon={Globe}
            iconColor="text-emerald-500"
            iconBg="bg-emerald-500/10"
          />
          <StatCard
            label="Brouillons"
            value={drafts}
            icon={FileText}
            iconColor="text-amber-500"
            iconBg="bg-amber-500/10"
          />
          <StatCard
            label="Exports PDF ce mois"
            value={
              quota
                ? `${quota.pdf_exports_used}${quota.pdf_exports_limit != null ? ` / ${quota.pdf_exports_limit}` : ""}`
                : "—"
            }
            icon={FileDown}
            iconColor="text-violet-500"
            iconBg="bg-violet-500/10"
          />
        </div>
      )}

      {!loading && quota?.pdf_exports_limit != null && (
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Quota exports PDF</span>
            <span className="font-medium tabular-nums">
              {quota.pdf_exports_used} / {quota.pdf_exports_limit}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{
                width: `${Math.min(
                  100,
                  (quota.pdf_exports_used /
                    Math.max(1, quota.pdf_exports_limit)) *
                    100,
                )}%`,
              }}
            />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Liens de partage :{" "}
            {quota.share_is_permanent
              ? "permanents"
              : "expirent après 24 h (plan gratuit)"}
          </p>
        </div>
      )}

      <section>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Vos portfolios</h2>
          {!loading && (
            <span className="text-sm text-muted-foreground">
              {items.length} portfolio{items.length !== 1 ? "s" : ""}
            </span>
          )}
        </div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <PortfolioSkeleton key={i} />
            ))}
          </div>
        ) : items.length === 0 ? (
          <PortfolioEmptyState />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((p) => {
              const busy = busyIds.has(p.id);
              const templateId =
                typeof p.data?.templateId === "string"
                  ? p.data.templateId
                  : undefined;
              const tpl =
                p.mode === "template" && templateId
                  ? templates.find((t) => t.id === templateId)
                  : undefined;

              return (
                <PortfolioCard
                  key={p.id}
                  portfolio={p}
                  template={tpl}
                  busy={busy}
                  quota={quota}
                  onDuplicate={() => duplicate(p.id)}
                  onPublish={() => publish(p.id)}
                  onUnpublish={() => unpublish(p.id)}
                  onExportPdf={() => exportPdf(p.id)}
                  onRemove={() => remove(p.id)}
                  onCopyShareLink={copyShareLink}
                />
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
