"use client";

import Link from "next/link";
import {
  Copy,
  Trash2,
  Pencil,
  Globe,
  GlobeLock,
  FileDown,
  ExternalLink,
  Link2,
  Loader2,
  MoreHorizontal,
} from "lucide-react";

import { TemplatePreview } from "@/components/templates/TemplatePreview";
import { TEMPLATE_PREVIEW_PLACEHOLDER } from "@/lib/template-preview-placeholder";
import type { Portfolio, Quota, Template } from "@/types/portfolio";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type PortfolioCardProps = {
  portfolio: Portfolio;
  template: Template | undefined;
  busy: boolean;
  quota: Quota | null;
  onDuplicate: () => void;
  onPublish: () => void;
  onUnpublish: () => void;
  onExportPdf: () => void;
  onRemove: () => void;
  onCopyShareLink: (url: string) => void;
};

export function PortfolioCard({
  portfolio: p,
  template: tpl,
  busy,
  quota,
  onDuplicate,
  onPublish,
  onUnpublish,
  onExportPdf,
  onRemove,
  onCopyShareLink,
}: PortfolioCardProps) {
  const isPublished = !!p.share_uuid;

  return (
    <div className="group overflow-hidden rounded-xl border border-border bg-card transition-all hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5">
      <div className="relative overflow-hidden">
        {p.mode === "template" && tpl ? (
          <div className="preview-light">
            <TemplatePreview
              templateName={tpl.name}
              data={TEMPLATE_PREVIEW_PLACEHOLDER}
              title={p.title}
              isBuiltin={tpl.is_builtin ?? true}
              htmlBody={tpl.html_body ?? null}
              cssStyles={tpl.css_styles ?? null}
              height={160}
              scale={0.22}
              className="rounded-none border-0 bg-background"
            />
          </div>
        ) : (
          <div className="flex h-40 items-center justify-center bg-linear-to-br from-primary/5 to-primary/10">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
              <Pencil className="h-6 w-6 text-primary/50" />
            </div>
          </div>
        )}
        <div className="absolute left-3 top-3">
          <Badge
            variant="secondary"
            className={cn(
              "text-[11px] font-medium shadow-sm backdrop-blur-md",
              isPublished
                ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                : "border-border bg-card/90 text-muted-foreground",
            )}
          >
            <span
              className={cn(
                "mr-1.5 inline-block h-1.5 w-1.5 rounded-full",
                isPublished ? "bg-emerald-500" : "bg-muted-foreground/50",
              )}
            />
            {isPublished ? "Publié" : "Brouillon"}
          </Badge>
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-semibold text-foreground">{p.title}</h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {p.mode === "template" ? "Modèle" : "Éditeur"}
              {tpl && ` · ${tpl.name}`}
            </p>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger
              className={cn(
                buttonVariants({ variant: "ghost", size: "icon-sm" }),
                "shrink-0 text-muted-foreground",
              )}
              disabled={busy}
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <MoreHorizontal className="h-4 w-4" />
              )}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" side="bottom">
              <DropdownMenuItem onClick={onDuplicate}>
                <Copy className="mr-2 h-3.5 w-3.5" />
                Dupliquer
              </DropdownMenuItem>
              {isPublished ? (
                <DropdownMenuItem onClick={onUnpublish}>
                  <GlobeLock className="mr-2 h-3.5 w-3.5" />
                  Dépublier
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem onClick={onPublish}>
                  <Globe className="mr-2 h-3.5 w-3.5" />
                  Publier
                </DropdownMenuItem>
              )}
              {isPublished && (
                <>
                  <DropdownMenuItem
                    onClick={onExportPdf}
                    disabled={quota != null && !quota.pdf_can_export}
                  >
                    <FileDown className="mr-2 h-3.5 w-3.5" />
                    Exporter en PDF
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => onCopyShareLink(p.share_url!)}
                  >
                    <Link2 className="mr-2 h-3.5 w-3.5" />
                    Copier le lien
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => window.open(p.share_url!, "_blank")}
                  >
                    <ExternalLink className="mr-2 h-3.5 w-3.5" />
                    Voir en ligne
                  </DropdownMenuItem>
                </>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={onRemove}>
                <Trash2 className="mr-2 h-3.5 w-3.5" />
                Supprimer
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {isPublished && p.share_url && (
          <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-muted/50 px-2.5 py-1.5">
            <Link2 className="h-3 w-3 shrink-0 text-muted-foreground" />
            <code className="flex-1 truncate text-[11px] text-muted-foreground">
              {p.share_url}
            </code>
            <Button
              variant="ghost"
              size="icon-xs"
              className="shrink-0"
              onClick={() => onCopyShareLink(p.share_url!)}
            >
              <Copy className="h-3 w-3" />
            </Button>
          </div>
        )}

        <div className="mt-4">
          <Link
            href={p.mode === "editor" ? `/editor/${p.id}` : `/wizard/${p.id}`}
            className={cn(buttonVariants({ size: "sm" }), "w-full gap-1.5 shadow-sm shadow-primary/15")}
          >
            <Pencil className="h-3.5 w-3.5" />
            Éditer
          </Link>
        </div>
      </div>
    </div>
  );
}
