"use client";

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Copy, Trash2, LayoutTemplate } from "lucide-react";

import type { EditorAction, EditorState, EditorTile } from "@/types/editor";
import { TILE_LABELS } from "@/types/editor";
import { Button } from "@/components/ui/button";
import { TileEditor } from "@/components/editor/tiles/TileEditor";
import { EditorRenderer } from "@/components/editor/EditorRenderer";
import { cn } from "@/lib/utils";

// ── Sortable tile wrapper ───────────────────────────────────────────

function SortableTile({
  tile,
  isSelected,
  dispatch,
}: {
  tile: EditorTile;
  isSelected: boolean;
  dispatch: React.Dispatch<EditorAction>;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: tile.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group relative rounded-xl border transition-colors",
        isSelected
          ? "border-primary bg-primary/5"
          : "border-border bg-card hover:border-primary/30",
      )}
      onClick={() => dispatch({ type: "SELECT_TILE", tileId: tile.id })}
    >
      <div className="flex items-center gap-2 border-b border-border/50 px-3 py-2">
        <button
          className="cursor-grab touch-none text-muted-foreground hover:text-foreground"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4" />
        </button>
        <span className="text-xs font-medium text-muted-foreground">
          {TILE_LABELS[tile.type]}
        </span>
        <div className="ml-auto flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={(e) => {
              e.stopPropagation();
              dispatch({ type: "DUPLICATE_TILE", tileId: tile.id });
            }}
            title="Dupliquer"
          >
            <Copy className="h-3 w-3" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 text-destructive hover:text-destructive"
            onClick={(e) => {
              e.stopPropagation();
              if (confirm("Supprimer cette tuile ?")) {
                dispatch({ type: "REMOVE_TILE", tileId: tile.id });
              }
            }}
            title="Supprimer"
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </div>

      <div className="p-4">
        <TileEditor tile={tile} dispatch={dispatch} />
      </div>
    </div>
  );
}

// ── Viewport width mapping ──────────────────────────────────────────

const VIEWPORT_WIDTHS = {
  desktop: "max-w-3xl",
  tablet: "max-w-md",
  mobile: "max-w-xs",
} as const;

// ── Canvas ──────────────────────────────────────────────────────────

type Props = {
  state: EditorState;
  dispatch: React.Dispatch<EditorAction>;
};

export function EditorCanvas({ state, dispatch }: Props) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      dispatch({
        type: "REORDER_TILES",
        activeId: String(active.id),
        overId: String(over.id),
      });
    }
  }

  const viewportClass = VIEWPORT_WIDTHS[state.viewport];

  if (state.tiles.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center p-8">
        <div className="text-center space-y-3">
          <LayoutTemplate className="mx-auto h-12 w-12 text-muted-foreground/30" />
          <p className="text-lg font-medium text-muted-foreground">
            Aucun composant
          </p>
          <p className="text-sm text-muted-foreground/70">
            Ajoutez des composants depuis la barre latérale pour construire votre portfolio.
          </p>
        </div>
      </div>
    );
  }

  if (state.previewMode) {
    return (
      <div className="flex-1 overflow-y-auto bg-background">
        <div className={cn("mx-auto transition-all duration-300", viewportClass)}>
          <EditorRenderer tiles={state.tiles} theme={state.theme} />
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className={cn("mx-auto space-y-4 transition-all duration-300", viewportClass)}>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={state.tiles.map((t) => t.id)}
            strategy={verticalListSortingStrategy}
          >
            {state.tiles.map((tile) => (
              <SortableTile
                key={tile.id}
                tile={tile}
                isSelected={state.selectedTileId === tile.id}
                dispatch={dispatch}
              />
            ))}
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
}
