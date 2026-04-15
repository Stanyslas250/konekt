import Link from "next/link";
import { FolderOpen, Plus } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PortfolioEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/50 py-16">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
        <FolderOpen className="h-8 w-8 text-primary" />
      </div>
      <h3 className="text-lg font-semibold">Aucun portfolio</h3>
      <p className="mt-1 max-w-sm text-center text-sm text-muted-foreground">
        Créez votre premier portfolio et partagez-le avec le monde.
      </p>
      <Link
        href="/dashboard/new"
        className={cn(buttonVariants(), "mt-6 gap-2")}
      >
        <Plus className="h-4 w-4" />
        Créer mon premier portfolio
      </Link>
    </div>
  );
}
