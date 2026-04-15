"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { apiFetch } from "@/lib/api";
import { TemplateEditor } from "@/components/admin/TemplateEditor";
import type { AdminTemplate } from "@/types/admin";

export default function EditTemplatePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [template, setTemplate] = useState<AdminTemplate | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = (await apiFetch(
        `/api/admin/templates/${id}`,
      )) as AdminTemplate;
      setTemplate(data);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Chargement impossible");
      router.push("/admin/templates");
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleSave(data: {
    name: string;
    category: string;
    is_premium: boolean;
    html_body: string;
    css_styles: string;
  }) {
    setSaving(true);
    try {
      await apiFetch(`/api/admin/templates/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
      toast.success("Template mis à jour !");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erreur");
    } finally {
      setSaving(false);
    }
  }

  if (loading || !template) {
    return <p className="text-sm text-muted-foreground">Chargement…</p>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">
        Éditer : {template.name}
        {template.is_builtin && (
          <span className="ml-3 text-sm font-normal text-muted-foreground">
            (template intégré — seules les métadonnées sont modifiables)
          </span>
        )}
      </h1>
      <TemplateEditor
        initialName={template.name}
        initialCategory={template.category}
        initialIsPremium={template.is_premium}
        initialHtmlBody={template.html_body ?? ""}
        initialCssStyles={template.css_styles ?? ""}
        onSave={handleSave}
        saving={saving}
      />
    </div>
  );
}
