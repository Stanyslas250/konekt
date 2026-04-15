"use client";

import { X, Plus } from "lucide-react";

import type { StatsTileConfig } from "@/types/editor";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

type Props = {
  config: StatsTileConfig;
  onUpdate: (config: Partial<StatsTileConfig>) => void;
};

export function StatsTileEditor({ config, onUpdate }: Props) {
  function addItem() {
    onUpdate({ items: [...config.items, { value: "", label: "" }] });
  }

  function updateItem(index: number, field: "value" | "label", value: string) {
    const updated = config.items.map((item, i) =>
      i === index ? { ...item, [field]: value } : item,
    );
    onUpdate({ items: updated });
  }

  function removeItem(index: number) {
    onUpdate({ items: config.items.filter((_, i) => i !== index) });
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-4">
        <div className="space-y-1">
          <Label className="text-xs">Layout</Label>
          <div className="flex gap-1">
            {(["row", "grid"] as const).map((layout) => (
              <Button
                key={layout}
                variant={config.layout === layout ? "secondary" : "ghost"}
                size="sm"
                className="h-7 text-xs"
                onClick={() => onUpdate({ layout })}
              >
                {layout === "row" ? "Ligne" : "Grille"}
              </Button>
            ))}
          </div>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Style</Label>
          <div className="flex gap-1">
            {(["cards", "inline", "highlight"] as const).map((style) => (
              <Button
                key={style}
                variant={config.style === style ? "secondary" : "ghost"}
                size="sm"
                className="h-7 text-xs"
                onClick={() => onUpdate({ style })}
              >
                {style === "cards" ? "Cartes" : style === "inline" ? "Inline" : "Accent"}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-xs">Statistiques</Label>
          <Button variant="ghost" size="sm" className="h-6 gap-1 text-xs" onClick={addItem}>
            <Plus className="h-3 w-3" /> Ajouter
          </Button>
        </div>
        {config.items.map((item, i) => (
          <div key={i} className="flex items-start gap-2">
            <div className="flex-1 space-y-1">
              <Input
                value={item.value}
                onChange={(e) => updateItem(i, "value", e.target.value)}
                placeholder="42+"
                className="h-7 text-xs font-semibold"
              />
              <Input
                value={item.label}
                onChange={(e) => updateItem(i, "label", e.target.value)}
                placeholder="Projets réalisés"
                className="h-7 text-xs"
              />
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-destructive"
              onClick={() => removeItem(i)}
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        ))}
        {config.items.length === 0 && (
          <p className="text-xs text-muted-foreground">
            Ajoutez des chiffres clés pour impressionner vos visiteurs.
          </p>
        )}
      </div>
    </div>
  );
}
