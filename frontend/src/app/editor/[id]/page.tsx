"use client";

import { use, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { useEditorState } from "@/hooks/useEditorState";
import { EditorToolbar } from "@/components/editor/EditorToolbar";
import { EditorSidebar } from "@/components/editor/EditorSidebar";
import { EditorCanvas } from "@/components/editor/EditorCanvas";
import { EditorThemePanel } from "@/components/editor/EditorThemePanel";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default function EditorPage({ params }: PageProps) {
  const { id } = use(params);
  const { data: session, isPending } = authClient.useSession();
  const [title, setTitle] = useState("Chargement…");
  const { state, dispatch, forceSave } = useEditorState(id);

  useEffect(() => {
    (async () => {
      try {
        const portfolio = (await apiFetch(`/api/portfolios/${id}`)) as {
          title: string;
        };
        setTitle(portfolio.title);
      } catch {
        setTitle("Portfolio introuvable");
      }
    })();
  }, [id]);

  if (isPending) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="flex h-screen items-center justify-center text-muted-foreground">
        Session expirée — veuillez vous reconnecter.
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      <EditorToolbar
        state={state}
        dispatch={dispatch}
        forceSave={forceSave}
        portfolioTitle={title}
      />
      <div className="flex min-h-0 flex-1">
        {!state.previewMode && <EditorSidebar dispatch={dispatch} />}
        <EditorCanvas state={state} dispatch={dispatch} />
        {state.themePanelOpen && (
          <EditorThemePanel theme={state.theme} dispatch={dispatch} />
        )}
      </div>
    </div>
  );
}
