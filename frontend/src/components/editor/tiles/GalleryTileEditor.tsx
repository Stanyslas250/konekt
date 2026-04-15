"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";

import type { GalleryTileConfig } from "@/types/editor";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ImageUploader } from "@/components/editor/ImageUploader";

type Props = {
  config: GalleryTileConfig;
  onUpdate: (config: Partial<GalleryTileConfig>) => void;
};

export function GalleryTileEditor({ config, onUpdate }: Props) {
  const [adding, setAdding] = useState(false);

  function removeImage(idx: number) {
    const images = config.images.filter((_, i) => i !== idx);
    onUpdate({ images });
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-xs">
          Colonnes : {config.columns}
        </Label>
        <div className="flex gap-1">
          {([2, 3, 4] as const).map((n) => (
            <Button
              key={n}
              variant={config.columns === n ? "secondary" : "ghost"}
              size="sm"
              className="h-7 w-7 p-0 text-xs"
              onClick={() => onUpdate({ columns: n })}
            >
              {n}
            </Button>
          ))}
        </div>
      </div>

      <div
        className="grid gap-2"
        style={{ gridTemplateColumns: `repeat(${config.columns}, 1fr)` }}
      >
        {config.images.map((img, i) => (
          <div key={i} className="group relative aspect-square overflow-hidden rounded-lg bg-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img.url} alt={img.alt} className="h-full w-full object-cover" />
            <Button
              variant="destructive"
              size="icon"
              className="absolute right-1 top-1 h-6 w-6 opacity-0 transition-opacity group-hover:opacity-100"
              onClick={() => removeImage(i)}
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        ))}
      </div>

      {adding ? (
        <ImageUploader
          onUploaded={(url) => {
            onUpdate({ images: [...config.images, { url, alt: "" }] });
            setAdding(false);
          }}
          onCancel={() => setAdding(false)}
        />
      ) : (
        <Button
          variant="outline"
          size="sm"
          className="w-full gap-1.5"
          onClick={() => setAdding(true)}
        >
          <Plus className="h-3.5 w-3.5" />
          Ajouter une image
        </Button>
      )}
    </div>
  );
}
