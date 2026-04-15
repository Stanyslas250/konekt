"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  CreditCard,
  Check,
  X,
  FileDown,
  Globe,
  Link2,
  Sparkles,
  Zap,
} from "lucide-react";

import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import type { Quota } from "@/types/portfolio";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const FREE_FEATURES = [
  { label: "5 templates gratuits", included: true },
  { label: "1 export PDF / mois", included: true },
  { label: "Liens de partage 24h", included: true },
  { label: "Templates premium", included: false },
  { label: "Exports PDF illimités", included: false },
  { label: "Liens permanents", included: false },
];

const PRO_FEATURES = [
  { label: "Tous les templates", included: true },
  { label: "Exports PDF illimités", included: true },
  { label: "Liens permanents", included: true },
  { label: "Templates premium", included: true },
  { label: "Support prioritaire", included: true },
  { label: "Badge Pro sur le profil", included: true },
];

export default function BillingPage() {
  const { data: session } = authClient.useSession();
  const plan = useMemo(() => {
    if (!session?.user || !("plan" in session.user)) return "free";
    return String((session.user as { plan?: string }).plan ?? "free");
  }, [session]);
  const isPaid = plan === "paid";

  const [quota, setQuota] = useState<Quota | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const q = (await apiFetch("/api/users/me/quota")) as Quota;
      setQuota(q);
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : "Chargement des quotas impossible",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 p-6 lg:p-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Facturation</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Gérez votre abonnement et consultez vos quotas.
        </p>
      </div>

      {/* Current Plan */}
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div
              className={cn(
                "flex h-12 w-12 items-center justify-center rounded-xl",
                isPaid ? "bg-emerald-500/10" : "bg-amber-500/10",
              )}
            >
              {isPaid ? (
                <Sparkles className="h-6 w-6 text-emerald-500" />
              ) : (
                <CreditCard className="h-6 w-6 text-amber-500" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold">
                  Plan {isPaid ? "Pro" : "Gratuit"}
                </h2>
                <Badge
                  variant="outline"
                  className={cn(
                    "h-5 px-2 text-[10px]",
                    isPaid
                      ? "border-emerald-500/40 text-emerald-500"
                      : "border-amber-500/40 text-amber-500",
                  )}
                >
                  {isPaid ? "Actif" : "Actuel"}
                </Badge>
              </div>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {isPaid
                  ? "Accès illimité à toutes les fonctionnalités."
                  : "Fonctionnalités de base pour découvrir PortfolioForge."}
              </p>
            </div>
          </div>
          {!isPaid && (
            <Button disabled className="gap-2 shadow-md shadow-primary/20">
              <Zap className="h-4 w-4" />
              Passer au Pro — Bientôt
            </Button>
          )}
        </div>
      </div>

      {/* Quotas */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="rounded-xl border border-border bg-card p-5"
            >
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
      ) : quota ? (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Utilisation</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/20">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10">
                  <FileDown className="h-5 w-5 text-violet-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold tabular-nums text-foreground">
                    {quota.pdf_exports_used}
                    {quota.pdf_exports_limit != null
                      ? ` / ${quota.pdf_exports_limit}`
                      : ""}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Exports PDF ce mois
                  </p>
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/20">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
                  <Link2 className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold tabular-nums text-foreground">
                    {quota.share_is_permanent ? "Permanents" : "24h"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Liens de partage
                  </p>
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/20">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10">
                  <Globe className="h-5 w-5 text-emerald-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold tabular-nums text-foreground">
                    {quota.pdf_can_export ? "Oui" : "Non"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Export disponible
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Progress bar */}
          {quota.pdf_exports_limit != null && (
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  Quota exports PDF
                </span>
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
            </div>
          )}
        </div>
      ) : null}

      {/* Plans Comparison */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Comparer les plans</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          {/* Free Plan */}
          <div
            className={cn(
              "rounded-xl border bg-card p-6",
              !isPaid ? "border-amber-500/40" : "border-border",
            )}
          >
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10">
                <CreditCard className="h-5 w-5 text-amber-500" />
              </div>
              <div>
                <h3 className="font-semibold">Gratuit</h3>
                <p className="text-sm text-muted-foreground">0 € / mois</p>
              </div>
              {!isPaid && (
                <Badge
                  variant="outline"
                  className="ml-auto border-amber-500/40 text-amber-500"
                >
                  Actuel
                </Badge>
              )}
            </div>
            <ul className="space-y-3">
              {FREE_FEATURES.map((f) => (
                <li key={f.label} className="flex items-center gap-3 text-sm">
                  {f.included ? (
                    <Check className="h-4 w-4 shrink-0 text-emerald-500" />
                  ) : (
                    <X className="h-4 w-4 shrink-0 text-muted-foreground/40" />
                  )}
                  <span
                    className={
                      f.included ? "text-foreground" : "text-muted-foreground"
                    }
                  >
                    {f.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Pro Plan */}
          <div
            className={cn(
              "rounded-xl border bg-card p-6",
              isPaid ? "border-emerald-500/40" : "border-border",
            )}
          >
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10">
                <Sparkles className="h-5 w-5 text-emerald-500" />
              </div>
              <div>
                <h3 className="font-semibold">Pro</h3>
                <p className="text-sm text-muted-foreground">
                  Bientôt disponible
                </p>
              </div>
              {isPaid && (
                <Badge
                  variant="outline"
                  className="ml-auto border-emerald-500/40 text-emerald-500"
                >
                  Actuel
                </Badge>
              )}
            </div>
            <ul className="space-y-3">
              {PRO_FEATURES.map((f) => (
                <li key={f.label} className="flex items-center gap-3 text-sm">
                  <Check className="h-4 w-4 shrink-0 text-emerald-500" />
                  <span className="text-foreground">{f.label}</span>
                </li>
              ))}
            </ul>
            {!isPaid && (
              <Button
                disabled
                className="mt-5 w-full gap-2 shadow-md shadow-primary/20"
              >
                <Zap className="h-4 w-4" />
                Bientôt disponible
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
