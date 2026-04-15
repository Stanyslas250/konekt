"use client";

import { useState } from "react";
import { X, Plus } from "lucide-react";

import type { NavbarTileConfig } from "@/types/editor";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ImageUploader } from "@/components/editor/ImageUploader";

type Props = {
  config: NavbarTileConfig;
  onUpdate: (config: Partial<NavbarTileConfig>) => void;
};

export function NavbarTileEditor({ config, onUpdate }: Props) {
  const [showLogoUploader, setShowLogoUploader] = useState(false);

  function addLink() {
    onUpdate({ links: [...config.links, { label: "", url: "" }] });
  }

  function updateLink(index: number, field: "label" | "url", value: string) {
    const updated = config.links.map((link, i) =>
      i === index ? { ...link, [field]: value } : link,
    );
    onUpdate({ links: updated });
  }

  function removeLink(index: number) {
    onUpdate({ links: config.links.filter((_, i) => i !== index) });
  }

  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <Label className="text-xs">Texte du logo</Label>
        <Input
          value={config.logoText}
          onChange={(e) => onUpdate({ logoText: e.target.value })}
          placeholder="Mon Portfolio"
          className="h-8 text-sm"
        />
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Logo (image)</Label>
        {config.logoUrl ? (
          <div className="relative inline-block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={config.logoUrl}
              alt="Logo"
              className="h-8 rounded object-contain"
            />
            <Button
              variant="destructive"
              size="icon"
              className="absolute -right-1 -top-1 h-5 w-5"
              onClick={() => onUpdate({ logoUrl: "" })}
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        ) : showLogoUploader ? (
          <ImageUploader
            onUploaded={(url) => {
              onUpdate({ logoUrl: url });
              setShowLogoUploader(false);
            }}
            onCancel={() => setShowLogoUploader(false)}
          />
        ) : (
          <Button
            variant="outline"
            size="sm"
            className="w-full text-xs"
            onClick={() => setShowLogoUploader(true)}
          >
            Ajouter un logo
          </Button>
        )}
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Style</Label>
        <div className="flex gap-1">
          {(["solid", "transparent", "floating"] as const).map((style) => (
            <Button
              key={style}
              variant={config.style === style ? "secondary" : "ghost"}
              size="sm"
              className="h-7 text-xs"
              onClick={() => onUpdate({ style })}
            >
              {style === "solid" ? "Solide" : style === "transparent" ? "Transparent" : "Flottant"}
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-xs">Liens de navigation</Label>
          <Button variant="ghost" size="sm" className="h-6 gap-1 text-xs" onClick={addLink}>
            <Plus className="h-3 w-3" /> Ajouter
          </Button>
        </div>
        {config.links.map((link, i) => (
          <div key={i} className="flex items-start gap-2">
            <div className="flex-1 space-y-1">
              <Input
                value={link.label}
                onChange={(e) => updateLink(i, "label", e.target.value)}
                placeholder="Label"
                className="h-7 text-xs"
              />
              <Input
                value={link.url}
                onChange={(e) => updateLink(i, "url", e.target.value)}
                placeholder="#section ou https://…"
                className="h-7 text-xs"
              />
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-destructive"
              onClick={() => removeLink(i)}
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
