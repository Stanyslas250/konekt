"use client";

import { useState } from "react";
import { X, Plus } from "lucide-react";

import type { HeroTileConfig } from "@/types/editor";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ImageUploader } from "@/components/editor/ImageUploader";

type Props = {
  config: HeroTileConfig;
  onUpdate: (config: Partial<HeroTileConfig>) => void;
};

export function HeroTileEditor({ config, onUpdate }: Props) {
  const [showUploader, setShowUploader] = useState(false);

  function addCTA() {
    onUpdate({ ctaButtons: [...config.ctaButtons, { text: "", url: "" }] });
  }

  function updateCTA(index: number, field: "text" | "url", value: string) {
    const updated = config.ctaButtons.map((btn, i) =>
      i === index ? { ...btn, [field]: value } : btn,
    );
    onUpdate({ ctaButtons: updated });
  }

  function removeCTA(index: number) {
    onUpdate({ ctaButtons: config.ctaButtons.filter((_, i) => i !== index) });
  }

  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <Label className="text-xs">Photo de profil</Label>
        {config.photoUrl ? (
          <div className="relative inline-block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={config.photoUrl}
              alt="Photo"
              className={`h-20 w-20 object-cover ${config.photoShape === "circle" ? "rounded-full" : "rounded-lg"}`}
            />
            <Button
              variant="destructive"
              size="icon"
              className="absolute -right-1 -top-1 h-5 w-5"
              onClick={() => onUpdate({ photoUrl: "" })}
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        ) : showUploader ? (
          <ImageUploader
            onUploaded={(url) => {
              onUpdate({ photoUrl: url });
              setShowUploader(false);
            }}
            onCancel={() => setShowUploader(false)}
          />
        ) : (
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => setShowUploader(true)}
          >
            Ajouter une photo
          </Button>
        )}
      </div>

      <div className="flex gap-2">
        <div className="space-y-1">
          <Label className="text-xs">Forme</Label>
          <div className="flex gap-1">
            {(["circle", "square"] as const).map((shape) => (
              <Button
                key={shape}
                variant={config.photoShape === shape ? "secondary" : "ghost"}
                size="sm"
                className="h-7 text-xs"
                onClick={() => onUpdate({ photoShape: shape })}
              >
                {shape === "circle" ? "Rond" : "Carré"}
              </Button>
            ))}
          </div>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Alignement</Label>
          <div className="flex gap-1">
            {(["center", "left"] as const).map((align) => (
              <Button
                key={align}
                variant={config.alignment === align ? "secondary" : "ghost"}
                size="sm"
                className="h-7 text-xs"
                onClick={() => onUpdate({ alignment: align })}
              >
                {align === "center" ? "Centré" : "Gauche"}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Nom</Label>
        <Input
          value={config.name}
          onChange={(e) => onUpdate({ name: e.target.value })}
          placeholder="Jean Dupont"
          className="h-8 text-sm"
        />
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Titre</Label>
        <Input
          value={config.title}
          onChange={(e) => onUpdate({ title: e.target.value })}
          placeholder="Développeur Full-Stack"
          className="h-8 text-sm"
        />
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Sous-titre</Label>
        <Input
          value={config.subtitle}
          onChange={(e) => onUpdate({ subtitle: e.target.value })}
          placeholder="Passionné par le web"
          className="h-8 text-sm"
        />
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Bio courte</Label>
        <Textarea
          value={config.bio}
          onChange={(e) => onUpdate({ bio: e.target.value })}
          placeholder="Quelques mots sur vous…"
          rows={2}
          className="text-sm"
        />
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Style de fond</Label>
        <div className="flex gap-1">
          {(["gradient", "solid", "image"] as const).map((bg) => (
            <Button
              key={bg}
              variant={config.backgroundStyle === bg ? "secondary" : "ghost"}
              size="sm"
              className="h-7 text-xs"
              onClick={() => onUpdate({ backgroundStyle: bg })}
            >
              {bg === "gradient" ? "Dégradé" : bg === "solid" ? "Uni" : "Image"}
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-xs">Boutons CTA</Label>
          {config.ctaButtons.length < 2 && (
            <Button variant="ghost" size="sm" className="h-6 gap-1 text-xs" onClick={addCTA}>
              <Plus className="h-3 w-3" /> Ajouter
            </Button>
          )}
        </div>
        {config.ctaButtons.map((btn, i) => (
          <div key={i} className="flex items-start gap-2">
            <div className="flex-1 space-y-1">
              <Input
                value={btn.text}
                onChange={(e) => updateCTA(i, "text", e.target.value)}
                placeholder="Texte du bouton"
                className="h-7 text-xs"
              />
              <Input
                value={btn.url}
                onChange={(e) => updateCTA(i, "url", e.target.value)}
                placeholder="https://…"
                className="h-7 text-xs"
              />
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-destructive"
              onClick={() => removeCTA(i)}
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
