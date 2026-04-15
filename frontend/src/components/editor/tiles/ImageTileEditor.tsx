"use client";

import { useState } from "react";
import { Upload, X } from "lucide-react";

import type { ImageTileConfig } from "@/types/editor";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ImageUploader } from "@/components/editor/ImageUploader";

type Props = {
  config: ImageTileConfig;
  onUpdate: (config: Partial<ImageTileConfig>) => void;
};

export function ImageTileEditor({ config, onUpdate }: Props) {
  const [showUploader, setShowUploader] = useState(false);

  return (
    <div className="space-y-3">
      {config.url ? (
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={config.url}
            alt={config.alt}
            className="max-h-64 w-full rounded-lg object-cover"
          />
          <Button
            variant="destructive"
            size="icon"
            className="absolute right-2 top-2 h-7 w-7"
            onClick={() => onUpdate({ url: "" })}
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        </div>
      ) : showUploader ? (
        <ImageUploader
          onUploaded={(url) => {
            onUpdate({ url });
            setShowUploader(false);
          }}
          onCancel={() => setShowUploader(false)}
        />
      ) : (
        <button
          onClick={() => setShowUploader(true)}
          className="flex h-32 w-full items-center justify-center rounded-lg border-2 border-dashed border-border text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
        >
          <div className="flex flex-col items-center gap-2">
            <Upload className="h-6 w-6" />
            <span className="text-sm">Ajouter une image</span>
          </div>
        </button>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label className="text-xs">Texte alternatif</Label>
          <Input
            value={config.alt}
            onChange={(e) => onUpdate({ alt: e.target.value })}
            placeholder="Description de l'image"
            className="h-8 text-sm"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Légende</Label>
          <Input
            value={config.caption}
            onChange={(e) => onUpdate({ caption: e.target.value })}
            placeholder="Légende (optionnel)"
            className="h-8 text-sm"
          />
        </div>
      </div>
    </div>
  );
}
