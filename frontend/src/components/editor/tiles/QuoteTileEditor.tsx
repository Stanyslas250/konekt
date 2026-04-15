"use client";

import type { QuoteTileConfig } from "@/types/editor";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

type Props = {
  config: QuoteTileConfig;
  onUpdate: (config: Partial<QuoteTileConfig>) => void;
};

export function QuoteTileEditor({ config, onUpdate }: Props) {
  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <Label className="text-xs">Citation</Label>
        <Textarea
          value={config.text}
          onChange={(e) => onUpdate({ text: e.target.value })}
          placeholder="La simplicité est la sophistication suprême."
          rows={3}
          className="text-sm italic"
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <Label className="text-xs">Auteur</Label>
          <Input
            value={config.author}
            onChange={(e) => onUpdate({ author: e.target.value })}
            placeholder="Léonard de Vinci"
            className="h-8 text-sm"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Source</Label>
          <Input
            value={config.source}
            onChange={(e) => onUpdate({ source: e.target.value })}
            placeholder="Livre, conférence…"
            className="h-8 text-sm"
          />
        </div>
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Style</Label>
        <div className="flex gap-1">
          {(["bordered", "large", "highlighted"] as const).map((style) => (
            <Button
              key={style}
              variant={config.style === style ? "secondary" : "ghost"}
              size="sm"
              className="h-7 text-xs"
              onClick={() => onUpdate({ style })}
            >
              {style === "bordered" ? "Bordure" : style === "large" ? "Grand" : "Surligné"}
            </Button>
          ))}
        </div>
      </div>

      {config.text && (
        <div className="rounded-lg border border-border p-3">
          {config.style === "bordered" && (
            <blockquote className="border-l-4 border-primary pl-4">
              <p className="text-sm italic">{config.text}</p>
              {config.author && (
                <footer className="mt-2 text-xs text-muted-foreground">
                  — {config.author}{config.source ? `, ${config.source}` : ""}
                </footer>
              )}
            </blockquote>
          )}
          {config.style === "large" && (
            <div className="text-center">
              <p className="text-lg font-medium italic">&ldquo;{config.text}&rdquo;</p>
              {config.author && (
                <p className="mt-2 text-sm text-muted-foreground">— {config.author}</p>
              )}
            </div>
          )}
          {config.style === "highlighted" && (
            <div className="rounded-lg bg-primary/10 p-4">
              <p className="text-sm italic">{config.text}</p>
              {config.author && (
                <p className="mt-2 text-xs font-medium text-primary">— {config.author}</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
