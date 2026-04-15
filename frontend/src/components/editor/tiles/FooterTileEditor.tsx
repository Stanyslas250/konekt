"use client";

import { X, Plus } from "lucide-react";

import type { FooterTileConfig } from "@/types/editor";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

type Props = {
  config: FooterTileConfig;
  onUpdate: (config: Partial<FooterTileConfig>) => void;
};

const SOCIAL_PLATFORMS = ["github", "linkedin", "twitter", "dribbble", "behance", "youtube", "instagram"] as const;

export function FooterTileEditor({ config, onUpdate }: Props) {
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

  function addSocial() {
    onUpdate({ socials: [...config.socials, { platform: "github", url: "" }] });
  }

  function updateSocial(index: number, field: "platform" | "url", value: string) {
    const updated = config.socials.map((s, i) =>
      i === index ? { ...s, [field]: value } : s,
    );
    onUpdate({ socials: updated });
  }

  function removeSocial(index: number) {
    onUpdate({ socials: config.socials.filter((_, i) => i !== index) });
  }

  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <Label className="text-xs">Texte copyright</Label>
        <Input
          value={config.copyright}
          onChange={(e) => onUpdate({ copyright: e.target.value })}
          placeholder="© 2026 Mon Portfolio"
          className="h-8 text-sm"
        />
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Style</Label>
        <div className="flex gap-1">
          {(["minimal", "centered", "columns"] as const).map((style) => (
            <Button
              key={style}
              variant={config.style === style ? "secondary" : "ghost"}
              size="sm"
              className="h-7 text-xs capitalize"
              onClick={() => onUpdate({ style })}
            >
              {style === "minimal" ? "Minimal" : style === "centered" ? "Centré" : "Colonnes"}
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-xs">Liens</Label>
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
                placeholder="https://…"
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

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-xs">Réseaux sociaux</Label>
          <Button variant="ghost" size="sm" className="h-6 gap-1 text-xs" onClick={addSocial}>
            <Plus className="h-3 w-3" /> Ajouter
          </Button>
        </div>
        {config.socials.map((social, i) => (
          <div key={i} className="flex items-start gap-2">
            <div className="flex-1 space-y-1">
              <select
                value={social.platform}
                onChange={(e) => updateSocial(i, "platform", e.target.value)}
                className="h-7 w-full rounded-md border border-border bg-background px-2 text-xs"
              >
                {SOCIAL_PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p.charAt(0).toUpperCase() + p.slice(1)}
                  </option>
                ))}
              </select>
              <Input
                value={social.url}
                onChange={(e) => updateSocial(i, "url", e.target.value)}
                placeholder="https://…"
                className="h-7 text-xs"
              />
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-destructive"
              onClick={() => removeSocial(i)}
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
