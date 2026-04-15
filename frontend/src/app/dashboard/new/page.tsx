"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, PenTool } from "lucide-react";

import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import type { Portfolio, Template } from "@/types/portfolio";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TemplateGrid } from "@/components/dashboard/template-grid";

export default function NewPortfolioPage() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const plan = useMemo(() => {
    if (!session?.user || !("plan" in session.user)) return "free";
    return String((session.user as { plan?: string }).plan ?? "free");
  }, [session]);

  const isPaid = plan === "paid";

  const [templates, setTemplates] = useState<Template[]>([]);
  const [title, setTitle] = useState("Mon portfolio");
  const [templateId, setTemplateId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [loadingTemplates, setLoadingTemplates] = useState(true);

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
        setLoadingTemplates(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (templates.length === 0) return;
    const cur = templateId
      ? templates.find((t) => t.id === templateId)
      : null;
    if (!templateId || !cur || (cur.is_premium && !isPaid)) {
      const firstAllowed =
        templates.find((t) => isPaid || !t.is_premium) ?? templates[0];
      if (firstAllowed) setTemplateId(firstAllowed.id);
    }
  }, [templates, isPaid, templateId]);

  async function createTemplateMode() {
    if (!templateId) {
      toast.error("Choisissez un modèle.");
      return;
    }
    const t = templates.find((x) => x.id === templateId);
    if (t?.is_premium && !isPaid) {
      toast.error("Passez au plan payant pour utiliser ce modèle.");
      return;
    }
    setCreating(true);
    try {
      const created = (await apiFetch("/api/portfolios", {
        method: "POST",
        body: JSON.stringify({
          title,
          mode: "template",
          data: { templateId, wizard: {} },
        }),
      })) as Portfolio;
      toast.success("Portfolio créé");
      router.push(`/wizard/${created.id}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Création impossible");
    } finally {
      setCreating(false);
    }
  }

  async function createEditorMode() {
    setCreating(true);
    try {
      const created = (await apiFetch("/api/portfolios", {
        method: "POST",
        body: JSON.stringify({
          title,
          mode: "editor",
          data: { tiles: [] },
        }),
      })) as Portfolio;
      toast.success("Portfolio créé");
      router.push(`/editor/${created.id}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Création impossible");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8 p-6 lg:p-8">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Nouveau portfolio
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Donnez un nom à votre projet et choisissez un modèle.
          </p>
        </div>
        <Link
          href="/dashboard"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "gap-1.5",
          )}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Retour
        </Link>
      </div>

      {/* Title input */}
      <div className="rounded-xl border border-border bg-card p-5">
        <Label htmlFor="title" className="text-sm font-medium">
          Nom du portfolio
        </Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mt-2"
          placeholder="Mon portfolio"
        />
      </div>

      {/* Template selection */}
      <TemplateGrid
        templates={templates}
        selectedId={templateId}
        isPaid={isPaid}
        title={title}
        loading={loadingTemplates}
        creating={creating}
        onSelect={(t) => setTemplateId(t.id)}
        onCreate={() => void createTemplateMode()}
      />

      {/* Editor mode */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary">
            <PenTool className="h-5 w-5 text-muted-foreground" />
          </div>
          <div className="flex-1">
            <h2 className="text-base font-semibold">Mode éditeur libre</h2>
            <p className="text-sm text-muted-foreground">
              Blocs drag & drop — implémentation complète en phase 3
            </p>
          </div>
          <Button
            variant="secondary"
            onClick={() => void createEditorMode()}
            disabled={creating}
          >
            Créer
          </Button>
        </div>
      </div>
    </div>
  );
}
