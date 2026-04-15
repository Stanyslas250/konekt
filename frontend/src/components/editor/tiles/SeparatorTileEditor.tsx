"use client";

import type { SeparatorTileConfig } from "@/types/editor";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

type Props = {
  config: SeparatorTileConfig;
  onUpdate: (config: Partial<SeparatorTileConfig>) => void;
};

export function SeparatorTileEditor({ config, onUpdate }: Props) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-xs">Style</Label>
        <div className="flex gap-1">
          {(["line", "space", "dots"] as const).map((style) => (
            <Button
              key={style}
              variant={config.style === style ? "secondary" : "ghost"}
              size="sm"
              className="h-7 text-xs capitalize"
              onClick={() => onUpdate({ style })}
            >
              {style === "line" ? "Ligne" : style === "space" ? "Espace" : "Points"}
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Hauteur : {config.height}px</Label>
        <input
          type="range"
          min={1}
          max={80}
          value={config.height}
          onChange={(e) => onUpdate({ height: Number(e.target.value) })}
          className="w-full"
        />
      </div>

      {/* Preview */}
      <div className="rounded-lg border border-border p-3">
        {config.style === "line" && (
          <div className="mx-auto w-full" style={{ height: config.height }}>
            <hr className="h-full border-t border-border" />
          </div>
        )}
        {config.style === "space" && (
          <div style={{ height: config.height }} />
        )}
        {config.style === "dots" && (
          <div
            className="flex items-center justify-center gap-2"
            style={{ height: config.height }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground" />
            <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground" />
            <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground" />
          </div>
        )}
      </div>
    </div>
  );
}
