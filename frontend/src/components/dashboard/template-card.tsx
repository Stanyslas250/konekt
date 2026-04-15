"use client";

import { Check, Lock } from "lucide-react";

import { TemplatePreview } from "@/components/templates/TemplatePreview";
import { TEMPLATE_PREVIEW_PLACEHOLDER } from "@/lib/template-preview-placeholder";
import type { Template } from "@/types/portfolio";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type TemplateCardProps = {
  template: Template;
  selected: boolean;
  locked: boolean;
  previewTitle: string;
  onSelect: () => void;
};

export function TemplateCard({
  template,
  selected,
  locked,
  previewTitle,
  onSelect,
}: TemplateCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-xl border text-left transition-all",
        selected
          ? "border-primary bg-card ring-2 ring-primary/30"
          : "border-border bg-card hover:border-primary/40 hover:shadow-md",
        locked && "cursor-not-allowed opacity-60 grayscale-[30%]",
      )}
    >
      {selected && !locked && (
        <div className="absolute right-3 top-3 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
          <Check className="h-3.5 w-3.5" />
        </div>
      )}
      {locked && (
        <div className="absolute right-3 top-3 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <Lock className="h-3 w-3" />
        </div>
      )}

      <div className="preview-light">
        <TemplatePreview
          templateName={template.name}
          data={TEMPLATE_PREVIEW_PLACEHOLDER}
          title={previewTitle}
          isBuiltin={template.is_builtin ?? true}
          htmlBody={template.html_body ?? null}
          cssStyles={template.css_styles ?? null}
          height={180}
          scale={0.25}
          className="rounded-none border-0 bg-background"
        />
      </div>

      <div className="flex items-center gap-2 border-t border-border px-4 py-3">
        <span className="text-sm font-medium">{template.name}</span>
        {template.is_premium && (
          <Badge variant="secondary" className="text-[10px]">
            Premium
          </Badge>
        )}
        <span className="ml-auto text-xs text-muted-foreground">
          {template.category}
        </span>
      </div>
    </button>
  );
}
