"use client";

import type { CTATileConfig } from "@/types/editor";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

type Props = {
  config: CTATileConfig;
  onUpdate: (config: Partial<CTATileConfig>) => void;
};

export function CTATileEditor({ config, onUpdate }: Props) {
  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <Label className="text-xs">Titre</Label>
        <Input
          value={config.title}
          onChange={(e) => onUpdate({ title: e.target.value })}
          placeholder="Prêt à collaborer ?"
          className="h-8 text-sm"
        />
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Description</Label>
        <Textarea
          value={config.description}
          onChange={(e) => onUpdate({ description: e.target.value })}
          placeholder="Décrivez ce que vous proposez…"
          rows={2}
          className="text-sm"
        />
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Style de fond</Label>
        <div className="flex gap-1">
          {(["primary", "gradient", "muted"] as const).map((bg) => (
            <Button
              key={bg}
              variant={config.backgroundStyle === bg ? "secondary" : "ghost"}
              size="sm"
              className="h-7 text-xs"
              onClick={() => onUpdate({ backgroundStyle: bg })}
            >
              {bg === "primary" ? "Couleur" : bg === "gradient" ? "Dégradé" : "Neutre"}
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-2 rounded-lg border border-border/50 p-3">
        <Label className="text-xs text-muted-foreground">Bouton principal</Label>
        <div className="grid grid-cols-2 gap-2">
          <Input
            value={config.primaryButton.text}
            onChange={(e) =>
              onUpdate({ primaryButton: { ...config.primaryButton, text: e.target.value } })
            }
            placeholder="Texte"
            className="h-7 text-xs"
          />
          <Input
            value={config.primaryButton.url}
            onChange={(e) =>
              onUpdate({ primaryButton: { ...config.primaryButton, url: e.target.value } })
            }
            placeholder="https://…"
            className="h-7 text-xs"
          />
        </div>
      </div>

      <div className="space-y-2 rounded-lg border border-border/50 p-3">
        <Label className="text-xs text-muted-foreground">Bouton secondaire (optionnel)</Label>
        <div className="grid grid-cols-2 gap-2">
          <Input
            value={config.secondaryButton.text}
            onChange={(e) =>
              onUpdate({ secondaryButton: { ...config.secondaryButton, text: e.target.value } })
            }
            placeholder="Texte"
            className="h-7 text-xs"
          />
          <Input
            value={config.secondaryButton.url}
            onChange={(e) =>
              onUpdate({ secondaryButton: { ...config.secondaryButton, url: e.target.value } })
            }
            placeholder="https://…"
            className="h-7 text-xs"
          />
        </div>
      </div>
    </div>
  );
}
