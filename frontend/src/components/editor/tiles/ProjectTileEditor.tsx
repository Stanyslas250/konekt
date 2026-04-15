"use client";

import { useState } from "react";
import { X, Plus } from "lucide-react";

import type { ProjectTileConfig } from "@/types/editor";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ImageUploader } from "@/components/editor/ImageUploader";

type Props = {
  config: ProjectTileConfig;
  onUpdate: (config: Partial<ProjectTileConfig>) => void;
};

export function ProjectTileEditor({ config, onUpdate }: Props) {
  const [tagInput, setTagInput] = useState("");
  const [showUploader, setShowUploader] = useState(false);

  function addTag() {
    const tag = tagInput.trim();
    if (tag && !config.tags.includes(tag)) {
      onUpdate({ tags: [...config.tags, tag] });
    }
    setTagInput("");
  }

  function removeTag(tag: string) {
    onUpdate({ tags: config.tags.filter((t) => t !== tag) });
  }

  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <Label className="text-xs">Titre du projet</Label>
        <Input
          value={config.title}
          onChange={(e) => onUpdate({ title: e.target.value })}
          placeholder="Mon projet"
          className="h-8 text-sm"
        />
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Description</Label>
        <Textarea
          value={config.description}
          onChange={(e) => onUpdate({ description: e.target.value })}
          placeholder="Décrivez votre projet…"
          rows={3}
          className="text-sm"
        />
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Image</Label>
        {config.imageUrl ? (
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={config.imageUrl}
              alt={config.title}
              className="max-h-40 w-full rounded-lg object-cover"
            />
            <Button
              variant="destructive"
              size="icon"
              className="absolute right-2 top-2 h-6 w-6"
              onClick={() => onUpdate({ imageUrl: "" })}
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        ) : showUploader ? (
          <ImageUploader
            onUploaded={(url) => {
              onUpdate({ imageUrl: url });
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
            Ajouter une image
          </Button>
        )}
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Lien</Label>
        <Input
          value={config.link}
          onChange={(e) => onUpdate({ link: e.target.value })}
          placeholder="https://…"
          className="h-8 text-sm"
        />
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Tags</Label>
        <div className="flex flex-wrap gap-1">
          {config.tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="gap-1 text-xs">
              {tag}
              <button onClick={() => removeTag(tag)}>
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
        <div className="flex gap-2">
          <Input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
            placeholder="Ajouter un tag"
            className="h-8 text-sm"
          />
          <Button variant="outline" size="sm" className="h-8" onClick={addTag}>
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
