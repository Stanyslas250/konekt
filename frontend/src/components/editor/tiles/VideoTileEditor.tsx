"use client";

import { useMemo } from "react";

import type { VideoTileConfig } from "@/types/editor";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

type Props = {
  config: VideoTileConfig;
  onUpdate: (config: Partial<VideoTileConfig>) => void;
};

function getEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtube.com") || u.hostname.includes("youtu.be")) {
      const id = u.hostname.includes("youtu.be")
        ? u.pathname.slice(1)
        : u.searchParams.get("v");
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (u.hostname.includes("vimeo.com")) {
      const match = u.pathname.match(/\/(\d+)/);
      return match ? `https://player.vimeo.com/video/${match[1]}` : null;
    }
  } catch {
    // invalid URL
  }
  return null;
}

export function VideoTileEditor({ config, onUpdate }: Props) {
  const embedUrl = useMemo(() => getEmbedUrl(config.url), [config.url]);

  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <Label className="text-xs">URL de la vidéo (YouTube ou Vimeo)</Label>
        <Input
          value={config.url}
          onChange={(e) => onUpdate({ url: e.target.value })}
          placeholder="https://www.youtube.com/watch?v=…"
          className="h-8 text-sm"
        />
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Titre (optionnel)</Label>
        <Input
          value={config.title}
          onChange={(e) => onUpdate({ title: e.target.value })}
          placeholder="Ma vidéo de présentation"
          className="h-8 text-sm"
        />
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Format</Label>
        <div className="flex gap-1">
          {(["16:9", "4:3"] as const).map((ratio) => (
            <Button
              key={ratio}
              variant={config.aspectRatio === ratio ? "secondary" : "ghost"}
              size="sm"
              className="h-7 text-xs"
              onClick={() => onUpdate({ aspectRatio: ratio })}
            >
              {ratio}
            </Button>
          ))}
        </div>
      </div>

      {embedUrl && (
        <div
          className="relative w-full overflow-hidden rounded-lg border border-border"
          style={{ paddingBottom: config.aspectRatio === "16:9" ? "56.25%" : "75%" }}
        >
          <iframe
            src={embedUrl}
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title={config.title || "Video"}
          />
        </div>
      )}

      {config.url && !embedUrl && (
        <p className="text-xs text-destructive">URL non reconnue. Utilisez YouTube ou Vimeo.</p>
      )}
    </div>
  );
}
