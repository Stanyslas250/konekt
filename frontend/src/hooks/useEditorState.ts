"use client";

import { useCallback, useEffect, useReducer, useRef } from "react";

import { apiFetch } from "@/lib/api";
import type {
  EditorAction,
  EditorState,
  EditorTile,
  EditorTheme,
  TileConfigMap,
} from "@/types/editor";
import { DEFAULT_TILE_CONFIGS, DEFAULT_EDITOR_THEME } from "@/types/editor";

// ── Helpers ─────────────────────────────────────────────────────────

let _tileCounter = 0;
function newTileId(): string {
  _tileCounter += 1;
  return `tile-${Date.now()}-${_tileCounter}`;
}

function pushHistory(state: EditorState): EditorState {
  const trimmed = state.history.slice(0, state.historyIndex + 1);
  trimmed.push(state.tiles.map((t) => ({ ...t, config: { ...t.config } })));
  if (trimmed.length > 50) trimmed.shift();
  return { ...state, history: trimmed, historyIndex: trimmed.length - 1 };
}

// ── Reducer ─────────────────────────────────────────────────────────

function editorReducer(state: EditorState, action: EditorAction): EditorState {
  switch (action.type) {
    case "ADD_TILE": {
      const tile: EditorTile = {
        id: newTileId(),
        type: action.tileType,
        config: structuredClone(DEFAULT_TILE_CONFIGS[action.tileType]),
      };
      const tiles = [...state.tiles];
      const idx = action.atIndex ?? tiles.length;
      tiles.splice(idx, 0, tile);
      return pushHistory({
        ...state,
        tiles,
        selectedTileId: tile.id,
        isDirty: true,
      });
    }

    case "REMOVE_TILE": {
      const tiles = state.tiles.filter((t) => t.id !== action.tileId);
      const sel =
        state.selectedTileId === action.tileId ? null : state.selectedTileId;
      return pushHistory({ ...state, tiles, selectedTileId: sel, isDirty: true });
    }

    case "DUPLICATE_TILE": {
      const idx = state.tiles.findIndex((t) => t.id === action.tileId);
      if (idx === -1) return state;
      const source = state.tiles[idx];
      const clone: EditorTile = {
        id: newTileId(),
        type: source.type,
        config: structuredClone(source.config),
      };
      const tiles = [...state.tiles];
      tiles.splice(idx + 1, 0, clone);
      return pushHistory({
        ...state,
        tiles,
        selectedTileId: clone.id,
        isDirty: true,
      });
    }

    case "UPDATE_TILE": {
      const tiles = state.tiles.map((t) =>
        t.id === action.tileId
          ? { ...t, config: { ...t.config, ...action.config } as TileConfigMap[typeof t.type] }
          : t,
      );
      return pushHistory({ ...state, tiles, isDirty: true });
    }

    case "REORDER_TILES": {
      const oldIdx = state.tiles.findIndex((t) => t.id === action.activeId);
      const newIdx = state.tiles.findIndex((t) => t.id === action.overId);
      if (oldIdx === -1 || newIdx === -1 || oldIdx === newIdx) return state;
      const tiles = [...state.tiles];
      const [moved] = tiles.splice(oldIdx, 1);
      tiles.splice(newIdx, 0, moved);
      return pushHistory({ ...state, tiles, isDirty: true });
    }

    case "SELECT_TILE":
      return { ...state, selectedTileId: action.tileId };

    case "SET_TILES":
      return {
        ...state,
        tiles: action.tiles,
        history: [action.tiles.map((t) => ({ ...t, config: { ...t.config } }))],
        historyIndex: 0,
        isDirty: false,
      };

    case "UNDO": {
      if (state.historyIndex <= 0) return state;
      const newIdx = state.historyIndex - 1;
      return {
        ...state,
        tiles: state.history[newIdx].map((t) => ({ ...t, config: { ...t.config } })),
        historyIndex: newIdx,
        isDirty: true,
      };
    }

    case "REDO": {
      if (state.historyIndex >= state.history.length - 1) return state;
      const newIdx = state.historyIndex + 1;
      return {
        ...state,
        tiles: state.history[newIdx].map((t) => ({ ...t, config: { ...t.config } })),
        historyIndex: newIdx,
        isDirty: true,
      };
    }

    case "MARK_SAVING":
      return { ...state, isSaving: true };

    case "MARK_SAVED":
      return { ...state, isSaving: false, isDirty: false };

    case "MARK_DIRTY":
      return { ...state, isDirty: true };

    case "UPDATE_THEME":
      return {
        ...state,
        theme: { ...(state.theme ?? DEFAULT_EDITOR_THEME), ...action.theme },
        isDirty: true,
      };

    case "SET_THEME":
      return { ...state, theme: action.theme };

    case "TOGGLE_PREVIEW":
      return { ...state, previewMode: !state.previewMode };

    case "SET_VIEWPORT":
      return { ...state, viewport: action.viewport };

    case "TOGGLE_THEME_PANEL":
      return { ...state, themePanelOpen: !state.themePanelOpen };

    default:
      return state;
  }
}

// ── Initial state ───────────────────────────────────────────────────

const INITIAL_STATE: EditorState = {
  tiles: [],
  selectedTileId: null,
  history: [[]],
  historyIndex: 0,
  isDirty: false,
  isSaving: false,
  theme: DEFAULT_EDITOR_THEME,
  previewMode: false,
  viewport: "desktop",
  themePanelOpen: false,
};

// ── Hook ────────────────────────────────────────────────────────────

export function useEditorState(portfolioId: string) {
  const [state, dispatch] = useReducer(editorReducer, INITIAL_STATE);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const portfolio = (await apiFetch(`/api/portfolios/${portfolioId}`)) as {
          data: { tiles?: EditorTile[]; theme?: EditorTheme };
        };
        if (!cancelled) {
          if (portfolio.data?.tiles) {
            dispatch({ type: "SET_TILES", tiles: portfolio.data.tiles });
          }
          if (portfolio.data?.theme) {
            dispatch({ type: "SET_THEME", theme: portfolio.data.theme });
          }
        }
      } catch {
        // portfolio may not exist yet or have no tiles
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [portfolioId]);

  const save = useCallback(async () => {
    const s = stateRef.current;
    if (!s.isDirty || s.isSaving) return;
    dispatch({ type: "MARK_SAVING" });
    try {
      await apiFetch(`/api/portfolios/${portfolioId}`, {
        method: "PATCH",
        body: JSON.stringify({ data: { tiles: s.tiles, theme: s.theme } }),
      });
      dispatch({ type: "MARK_SAVED" });
    } catch {
      dispatch({ type: "MARK_DIRTY" });
    }
  }, [portfolioId]);

  useEffect(() => {
    if (!state.isDirty) return;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => void save(), 30_000);
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [state.isDirty, state.tiles, state.theme, save]);

  useEffect(() => {
    return () => {
      if (stateRef.current.isDirty) {
        void save();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const forceSave = useCallback(() => void save(), [save]);

  return { state, dispatch, forceSave };
}
