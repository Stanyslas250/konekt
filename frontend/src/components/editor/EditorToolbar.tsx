"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Undo2,
  Redo2,
  Save,
  Check,
  Loader2,
  Eye,
  Pencil,
  Monitor,
  Tablet,
  Smartphone,
  Palette,
} from "lucide-react";

import type { EditorAction, EditorState } from "@/types/editor";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  state: EditorState;
  dispatch: React.Dispatch<EditorAction>;
  forceSave: () => void;
  portfolioTitle: string;
};

export function EditorToolbar({
  state,
  dispatch,
  forceSave,
  portfolioTitle,
}: Props) {
  const canUndo = state.historyIndex > 0;
  const canRedo = state.historyIndex < state.history.length - 1;

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border/50 bg-card px-4">
      {/* Left: back + title */}
      <div className="flex items-center gap-3">
        <Link href="/dashboard">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="h-5 w-px bg-border" />
        <h1 className="max-w-[200px] truncate text-sm font-semibold sm:max-w-none">
          {portfolioTitle}
        </h1>
      </div>

      {/* Center: viewport + preview toggle */}
      <div className="hidden items-center gap-1 md:flex">
        <div className="flex items-center gap-0.5 rounded-lg border border-border/50 p-0.5">
          {([
            { value: "desktop", icon: Monitor, label: "Desktop" },
            { value: "tablet", icon: Tablet, label: "Tablette" },
            { value: "mobile", icon: Smartphone, label: "Mobile" },
          ] as const).map(({ value, icon: Icon, label }) => (
            <Button
              key={value}
              variant="ghost"
              size="icon"
              className={cn(
                "h-7 w-7",
                state.viewport === value && "bg-muted text-foreground",
              )}
              onClick={() => dispatch({ type: "SET_VIEWPORT", viewport: value })}
              title={label}
            >
              <Icon className="h-3.5 w-3.5" />
            </Button>
          ))}
        </div>

        <div className="mx-2 h-5 w-px bg-border" />

        <Button
          variant={state.previewMode ? "secondary" : "ghost"}
          size="sm"
          className="h-8 gap-1.5 text-xs"
          onClick={() => dispatch({ type: "TOGGLE_PREVIEW" })}
        >
          {state.previewMode ? (
            <>
              <Eye className="h-3.5 w-3.5" />
              Aperçu
            </>
          ) : (
            <>
              <Pencil className="h-3.5 w-3.5" />
              Édition
            </>
          )}
        </Button>
      </div>

      {/* Right: theme + undo/redo + save */}
      <div className="flex items-center gap-2">
        <Button
          variant={state.themePanelOpen ? "secondary" : "ghost"}
          size="icon"
          className="h-8 w-8"
          onClick={() => dispatch({ type: "TOGGLE_THEME_PANEL" })}
          title="Personnaliser le thème"
        >
          <Palette className="h-4 w-4" />
        </Button>

        <div className="h-5 w-px bg-border" />

        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          disabled={!canUndo}
          onClick={() => dispatch({ type: "UNDO" })}
          title="Annuler"
        >
          <Undo2 className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          disabled={!canRedo}
          onClick={() => dispatch({ type: "REDO" })}
          title="Rétablir"
        >
          <Redo2 className="h-4 w-4" />
        </Button>

        <div className="h-5 w-px bg-border" />

        {state.isSaving ? (
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Loader2 className="h-3 w-3 animate-spin" />
            Sauvegarde…
          </span>
        ) : state.isDirty ? (
          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 text-xs shadow-sm shadow-primary/10"
            onClick={forceSave}
          >
            <Save className="h-3.5 w-3.5" />
            Sauvegarder
          </Button>
        ) : (
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Check className="h-3 w-3" />
            Sauvegardé
          </span>
        )}
      </div>
    </header>
  );
}
