"use client";

import { Plus, X } from "lucide-react";

import type { TimelineTileConfig } from "@/types/editor";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

type Props = {
  config: TimelineTileConfig;
  onUpdate: (config: Partial<TimelineTileConfig>) => void;
};

export function TimelineTileEditor({ config, onUpdate }: Props) {
  function addEntry() {
    onUpdate({
      entries: [
        ...config.entries,
        { title: "", company: "", dates: "", description: "" },
      ],
    });
  }

  function removeEntry(idx: number) {
    onUpdate({ entries: config.entries.filter((_, i) => i !== idx) });
  }

  function updateEntry(idx: number, field: string, value: string) {
    const entries = config.entries.map((entry, i) =>
      i === idx ? { ...entry, [field]: value } : entry,
    );
    onUpdate({ entries });
  }

  return (
    <div className="space-y-4">
      {config.entries.map((entry, i) => (
        <div
          key={i}
          className="relative space-y-2 rounded-lg border border-border p-3"
        >
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-2 top-2 h-6 w-6 text-destructive"
            onClick={() => removeEntry(i)}
          >
            <X className="h-3 w-3" />
          </Button>

          <div className="grid gap-2 sm:grid-cols-2">
            <div className="space-y-1">
              <Label className="text-xs">Poste</Label>
              <Input
                value={entry.title}
                onChange={(e) => updateEntry(i, "title", e.target.value)}
                placeholder="Développeur Full Stack"
                className="h-8 text-sm"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Entreprise</Label>
              <Input
                value={entry.company}
                onChange={(e) => updateEntry(i, "company", e.target.value)}
                placeholder="Acme Corp"
                className="h-8 text-sm"
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label className="text-xs">Dates</Label>
            <Input
              value={entry.dates}
              onChange={(e) => updateEntry(i, "dates", e.target.value)}
              placeholder="Jan 2023 — Présent"
              className="h-8 text-sm"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-xs">Description</Label>
            <Textarea
              value={entry.description}
              onChange={(e) => updateEntry(i, "description", e.target.value)}
              placeholder="Décrivez vos responsabilités…"
              rows={2}
              className="text-sm"
            />
          </div>
        </div>
      ))}

      <Button
        variant="outline"
        size="sm"
        className="w-full gap-1.5"
        onClick={addEntry}
      >
        <Plus className="h-3.5 w-3.5" />
        Ajouter une expérience
      </Button>
    </div>
  );
}
