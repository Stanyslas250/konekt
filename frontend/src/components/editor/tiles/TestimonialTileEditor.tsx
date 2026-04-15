"use client";

import { useState } from "react";
import { X, Plus } from "lucide-react";

import type { TestimonialTileConfig } from "@/types/editor";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ImageUploader } from "@/components/editor/ImageUploader";

type Props = {
  config: TestimonialTileConfig;
  onUpdate: (config: Partial<TestimonialTileConfig>) => void;
};

export function TestimonialTileEditor({ config, onUpdate }: Props) {
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);

  function addItem() {
    onUpdate({
      items: [...config.items, { text: "", author: "", role: "", photoUrl: "" }],
    });
  }

  function updateItem(index: number, field: keyof TestimonialTileConfig["items"][number], value: string) {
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
      <div className="space-y-1">
        <Label className="text-xs">Style</Label>
        <div className="flex gap-1">
          {(["cards", "simple"] as const).map((style) => (
            <Button
              key={style}
              variant={config.style === style ? "secondary" : "ghost"}
              size="sm"
              className="h-7 text-xs"
              onClick={() => onUpdate({ style })}
            >
              {style === "cards" ? "Cartes" : "Simple"}
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-xs">Témoignages</Label>
          <Button variant="ghost" size="sm" className="h-6 gap-1 text-xs" onClick={addItem}>
            <Plus className="h-3 w-3" /> Ajouter
          </Button>
        </div>
        {config.items.map((item, i) => (
          <div key={i} className="space-y-2 rounded-lg border border-border/50 p-3">
            <div className="flex items-start justify-between">
              <Label className="text-xs text-muted-foreground">Témoignage {i + 1}</Label>
              <Button
                variant="ghost"
                size="icon"
                className="h-5 w-5 text-destructive"
                onClick={() => removeItem(i)}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
            <Textarea
              value={item.text}
              onChange={(e) => updateItem(i, "text", e.target.value)}
              placeholder="Ce que la personne a dit…"
              rows={2}
              className="text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <Input
                value={item.author}
                onChange={(e) => updateItem(i, "author", e.target.value)}
                placeholder="Nom"
                className="h-7 text-xs"
              />
              <Input
                value={item.role}
                onChange={(e) => updateItem(i, "role", e.target.value)}
                placeholder="Poste / Entreprise"
                className="h-7 text-xs"
              />
            </div>
            <div>
              {item.photoUrl ? (
                <div className="relative inline-block">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.photoUrl} alt={item.author} className="h-10 w-10 rounded-full object-cover" />
                  <Button
                    variant="destructive"
                    size="icon"
                    className="absolute -right-1 -top-1 h-4 w-4"
                    onClick={() => updateItem(i, "photoUrl", "")}
                  >
                    <X className="h-2 w-2" />
                  </Button>
                </div>
              ) : uploadingIndex === i ? (
                <ImageUploader
                  onUploaded={(url) => {
                    updateItem(i, "photoUrl", url);
                    setUploadingIndex(null);
                  }}
                  onCancel={() => setUploadingIndex(null)}
                />
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  className="h-6 text-xs"
                  onClick={() => setUploadingIndex(i)}
                >
                  Photo
                </Button>
              )}
            </div>
          </div>
        ))}
        {config.items.length === 0 && (
          <p className="text-xs text-muted-foreground">
            Ajoutez des témoignages pour renforcer votre crédibilité.
          </p>
        )}
      </div>
    </div>
  );
}
