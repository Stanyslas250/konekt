"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";

import type { SkillsTileConfig } from "@/types/editor";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

type Props = {
  config: SkillsTileConfig;
  onUpdate: (config: Partial<SkillsTileConfig>) => void;
};

export function SkillsTileEditor({ config, onUpdate }: Props) {
  const [newSkill, setNewSkill] = useState("");

  function addSkill() {
    const name = newSkill.trim();
    if (!name) return;
    onUpdate({ items: [...config.items, { name, level: 80 }] });
    setNewSkill("");
  }

  function removeSkill(idx: number) {
    onUpdate({ items: config.items.filter((_, i) => i !== idx) });
  }

  function updateLevel(idx: number, level: number) {
    const items = config.items.map((item, i) =>
      i === idx ? { ...item, level } : item,
    );
    onUpdate({ items });
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-xs">Style</Label>
        <div className="flex gap-1">
          <Button
            variant={config.style === "tags" ? "secondary" : "ghost"}
            size="sm"
            className="h-7 text-xs"
            onClick={() => onUpdate({ style: "tags" })}
          >
            Tags
          </Button>
          <Button
            variant={config.style === "bars" ? "secondary" : "ghost"}
            size="sm"
            className="h-7 text-xs"
            onClick={() => onUpdate({ style: "bars" })}
          >
            Barres
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        {config.items.map((item, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="min-w-[80px] text-sm">{item.name}</span>
            {config.style === "bars" && (
              <input
                type="range"
                min={0}
                max={100}
                value={item.level}
                onChange={(e) => updateLevel(i, Number(e.target.value))}
                className="flex-1"
              />
            )}
            {config.style === "bars" && (
              <span className="w-8 text-right text-xs text-muted-foreground">
                {item.level}%
              </span>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-destructive"
              onClick={() => removeSkill(i)}
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <Input
          value={newSkill}
          onChange={(e) => setNewSkill(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
          placeholder="Nouvelle compétence"
          className="h-8 text-sm"
        />
        <Button variant="outline" size="sm" className="h-8" onClick={addSkill}>
          <Plus className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
