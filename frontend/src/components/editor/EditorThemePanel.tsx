"use client";

import { X } from "lucide-react";

import type { EditorAction, EditorTheme } from "@/types/editor";
import { DEFAULT_EDITOR_THEME } from "@/types/editor";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  theme: EditorTheme | undefined;
  dispatch: React.Dispatch<EditorAction>;
};

const COLOR_PRESETS = [
  { label: "Émeraude", primary: "#22c55e", bg: "#0a0a0a", text: "#ffffff" },
  { label: "Bleu", primary: "#3b82f6", bg: "#0a0a0a", text: "#ffffff" },
  { label: "Violet", primary: "#8b5cf6", bg: "#0a0a0a", text: "#ffffff" },
  { label: "Rose", primary: "#ec4899", bg: "#0a0a0a", text: "#ffffff" },
  { label: "Orange", primary: "#f97316", bg: "#0a0a0a", text: "#ffffff" },
  { label: "Clair", primary: "#16a34a", bg: "#ffffff", text: "#171717" },
  { label: "Crème", primary: "#d97706", bg: "#fefce8", text: "#1c1917" },
  { label: "Ardoise", primary: "#6366f1", bg: "#1e293b", text: "#f1f5f9" },
];

const FONT_OPTIONS = [
  { label: "System", value: "system-ui, sans-serif" },
  { label: "Inter", value: "'Inter', sans-serif" },
  { label: "Montserrat", value: "'Montserrat', sans-serif" },
  { label: "Playfair", value: "'Playfair Display', serif" },
  { label: "Fira Code", value: "'Fira Code', monospace" },
  { label: "Georgia", value: "Georgia, serif" },
];

export function EditorThemePanel({ theme: themeProp, dispatch }: Props) {
  const theme = themeProp ?? DEFAULT_EDITOR_THEME;

  function update(partial: Partial<EditorTheme>) {
    dispatch({ type: "UPDATE_THEME", theme: partial });
  }

  return (
    <aside className="flex h-full w-72 shrink-0 flex-col border-l border-border/50 bg-card">
      <div className="flex items-center justify-between border-b border-border/50 px-4 py-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Thème
        </h2>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          onClick={() => dispatch({ type: "TOGGLE_THEME_PANEL" })}
        >
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto p-4">
        {/* Color presets */}
        <div className="space-y-2">
          <Label className="text-xs">Presets de couleurs</Label>
          <div className="grid grid-cols-4 gap-2">
            {COLOR_PRESETS.map((preset) => (
              <button
                key={preset.label}
                className={cn(
                  "flex h-10 flex-col items-center justify-center rounded-lg border border-border/50 text-[9px] transition-all hover:border-primary/50",
                  theme.primaryColor === preset.primary &&
                    theme.backgroundColor === preset.bg &&
                    "ring-2 ring-primary ring-offset-1 ring-offset-background",
                )}
                style={{ backgroundColor: preset.bg }}
                onClick={() =>
                  update({
                    primaryColor: preset.primary,
                    backgroundColor: preset.bg,
                    textColor: preset.text,
                  })
                }
                title={preset.label}
              >
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: preset.primary }}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Custom colors */}
        <div className="space-y-3">
          <Label className="text-xs">Couleurs personnalisées</Label>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={theme.primaryColor}
                onChange={(e) => update({ primaryColor: e.target.value })}
                className="h-7 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
              />
              <div className="flex-1">
                <Input
                  value={theme.primaryColor}
                  onChange={(e) => update({ primaryColor: e.target.value })}
                  className="h-7 font-mono text-xs"
                  placeholder="#22c55e"
                />
              </div>
              <span className="text-[10px] text-muted-foreground">Accent</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={theme.backgroundColor}
                onChange={(e) => update({ backgroundColor: e.target.value })}
                className="h-7 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
              />
              <div className="flex-1">
                <Input
                  value={theme.backgroundColor}
                  onChange={(e) => update({ backgroundColor: e.target.value })}
                  className="h-7 font-mono text-xs"
                  placeholder="#0a0a0a"
                />
              </div>
              <span className="text-[10px] text-muted-foreground">Fond</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={theme.textColor}
                onChange={(e) => update({ textColor: e.target.value })}
                className="h-7 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
              />
              <div className="flex-1">
                <Input
                  value={theme.textColor}
                  onChange={(e) => update({ textColor: e.target.value })}
                  className="h-7 font-mono text-xs"
                  placeholder="#ffffff"
                />
              </div>
              <span className="text-[10px] text-muted-foreground">Texte</span>
            </div>
          </div>
        </div>

        {/* Typography */}
        <div className="space-y-3">
          <Label className="text-xs">Typographie</Label>
          <div className="space-y-2">
            <div className="space-y-1">
              <span className="text-[10px] text-muted-foreground">Corps</span>
              <select
                value={theme.fontBody}
                onChange={(e) => update({ fontBody: e.target.value })}
                className="h-8 w-full rounded-md border border-border bg-background px-2 text-xs"
              >
                {FONT_OPTIONS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] text-muted-foreground">Titres</span>
              <select
                value={theme.fontHeading}
                onChange={(e) => update({ fontHeading: e.target.value })}
                className="h-8 w-full rounded-md border border-border bg-background px-2 text-xs"
              >
                {FONT_OPTIONS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Spacing */}
        <div className="space-y-2">
          <Label className="text-xs">Espacement</Label>
          <div className="flex gap-1">
            {(["compact", "normal", "large"] as const).map((s) => (
              <Button
                key={s}
                variant={theme.spacing === s ? "secondary" : "ghost"}
                size="sm"
                className="h-7 flex-1 text-xs"
                onClick={() => update({ spacing: s })}
              >
                {s === "compact" ? "Compact" : s === "normal" ? "Normal" : "Large"}
              </Button>
            ))}
          </div>
        </div>

        {/* Border radius */}
        <div className="space-y-2">
          <Label className="text-xs">Coins arrondis</Label>
          <div className="flex gap-1">
            {(["none", "small", "medium", "large"] as const).map((r) => (
              <Button
                key={r}
                variant={theme.borderRadius === r ? "secondary" : "ghost"}
                size="sm"
                className="h-7 flex-1 text-xs"
                onClick={() => update({ borderRadius: r })}
              >
                {r === "none" ? "Aucun" : r === "small" ? "Petit" : r === "medium" ? "Moyen" : "Grand"}
              </Button>
            ))}
          </div>
        </div>

        {/* Preview swatch */}
        <div className="space-y-2">
          <Label className="text-xs">Aperçu</Label>
          <div
            className="rounded-lg border border-border p-4"
            style={{
              backgroundColor: theme.backgroundColor,
              color: theme.textColor,
              fontFamily: theme.fontBody,
            }}
          >
            <h3
              className="text-base font-bold"
              style={{ fontFamily: theme.fontHeading, color: theme.primaryColor }}
            >
              Titre d&apos;exemple
            </h3>
            <p className="mt-1 text-xs opacity-80">
              Voici un aperçu de votre thème avec les couleurs, polices et styles sélectionnés.
            </p>
            <div
              className="mt-3 inline-block rounded-md px-3 py-1 text-xs font-medium"
              style={{ backgroundColor: theme.primaryColor, color: theme.backgroundColor }}
            >
              Bouton
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
