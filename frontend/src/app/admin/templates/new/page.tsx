"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { apiFetch } from "@/lib/api";
import { TemplateEditor } from "@/components/admin/TemplateEditor";

export default function NewTemplatePage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  async function handleSave(data: {
    name: string;
    category: string;
    is_premium: boolean;
    html_body: string;
    css_styles: string;
  }) {
    setSaving(true);
    try {
      await apiFetch("/api/admin/templates", {
        method: "POST",
        body: JSON.stringify(data),
      });
      toast.success("Template créé !");
      router.push("/admin/templates");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erreur");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Nouveau template</h1>
      <TemplateEditor onSave={handleSave} saving={saving} />
    </div>
  );
}
