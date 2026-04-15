"use client";

import { useState } from "react";
import {
  Type,
  Image,
  LayoutGrid,
  Briefcase,
  BarChart3,
  Clock,
  Mail,
  Minus,
  Crown,
  PanelTop,
  PanelBottom,
  Play,
  Quote,
  Hash,
  Star,
  Megaphone,
  ChevronDown,
  Plus,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { TILE_CATEGORIES, TILE_LABELS } from "@/types/editor";
import type { TileType, EditorAction } from "@/types/editor";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const TILE_ICONS: Record<TileType, LucideIcon> = {
  hero: Crown,
  navbar: PanelTop,
  footer: PanelBottom,
  text: Type,
  image: Image,
  gallery: LayoutGrid,
  video: Play,
  quote: Quote,
  project: Briefcase,
  skills: BarChart3,
  timeline: Clock,
  stats: Hash,
  testimonial: Star,
  contact: Mail,
  cta: Megaphone,
  separator: Minus,
};

type Props = {
  dispatch: React.Dispatch<EditorAction>;
};

function CategorySection({
  label,
  types,
  dispatch,
  defaultOpen,
}: {
  label: string;
  types: TileType[];
  dispatch: React.Dispatch<EditorAction>;
  defaultOpen: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground transition-colors hover:text-foreground"
      >
        {label}
        <ChevronDown
          className={cn("h-3 w-3 transition-transform", open && "rotate-180")}
        />
      </button>
      {open && (
        <div className="space-y-0.5 px-2 pb-2">
          {types.map((tileType) => {
            const Icon = TILE_ICONS[tileType];
            return (
              <Button
                key={tileType}
                variant="ghost"
                className="group w-full justify-between gap-2 px-2 text-sm"
                onClick={() => dispatch({ type: "ADD_TILE", tileType })}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 text-muted-foreground" />
                  {TILE_LABELS[tileType]}
                </span>
                <Plus className="h-3 w-3 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
              </Button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function EditorSidebar({ dispatch }: Props) {
  return (
    <aside className="flex h-full w-60 shrink-0 flex-col border-r border-border/50 bg-card">
      <div className="border-b border-border/50 px-4 py-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Composants
        </h2>
      </div>
      <div className="flex-1 overflow-y-auto py-1">
        {TILE_CATEGORIES.map((cat, i) => (
          <CategorySection
            key={cat.label}
            label={cat.label}
            types={cat.types}
            dispatch={dispatch}
            defaultOpen={i < 2}
          />
        ))}
      </div>
    </aside>
  );
}
