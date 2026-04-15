"use client";

import { Wand2 } from "lucide-react";
import { toast } from "sonner";

import type { Template } from "@/types/portfolio";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { TemplateCard } from "./template-card";

type TemplateGridProps = {
  templates: Template[];
  selectedId: string | null;
  isPaid: boolean;
  title: string;
  loading: boolean;
  creating: boolean;
  onSelect: (template: Template) => void;
  onCreate: () => void;
};

export function TemplateGrid({
  templates,
  selectedId,
  isPaid,
  title,
  loading,
  creating,
  onSelect,
  onCreate,
}: TemplateGridProps) {
  function handleSelect(t: Template) {
    if (t.is_premium && !isPaid) {
      toast.error("Ce modèle est réservé au plan payant.");
      return;
    }
    onSelect(t);
  }

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <Wand2 className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-base font-semibold">Choisir un modèle</h2>
            <p className="text-sm text-muted-foreground">
              Sélectionnez le design qui vous correspond
            </p>
          </div>
        </div>
        <Badge
          variant="outline"
          className={cn(
            isPaid
              ? "border-emerald-500/40 text-emerald-600 dark:text-emerald-400"
              : "border-amber-500/40 text-amber-800 dark:text-amber-400",
          )}
        >
          {isPaid ? "Plan Pro" : "Plan gratuit"}
        </Badge>
      </div>

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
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
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {templates.map((t) => (
            <TemplateCard
              key={t.id}
              template={t}
              selected={selectedId === t.id}
              locked={t.is_premium && !isPaid}
              previewTitle={title}
              onSelect={() => handleSelect(t)}
            />
          ))}
        </div>
      )}

      <Button
        onClick={onCreate}
        disabled={creating || !selectedId}
        className="gap-2"
        size="lg"
      >
        <Wand2 className="h-4 w-4" />
        {creating ? "Création…" : "Créer avec ce modèle"}
      </Button>
    </section>
  );
}
