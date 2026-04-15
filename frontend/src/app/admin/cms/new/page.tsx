"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { apiFetch } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { RichTextEditor } from "@/components/admin/RichTextEditor";

export default function NewCmsPage() {
  const router = useRouter();
  const [slug, setSlug] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [isPublished, setIsPublished] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!slug.trim() || !title.trim()) return;
    setSaving(true);
    try {
      await apiFetch("/api/admin/cms", {
        method: "POST",
        body: JSON.stringify({
          slug: slug.trim(),
          title: title.trim(),
          content,
          meta_description: metaDescription || null,
          is_published: isPublished,
        }),
      });
      toast.success("Page créée !");
      router.push("/admin/cms");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erreur");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Nouvelle page CMS</h1>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="slug">Slug (URL)</Label>
          <Input
            id="slug"
            value={slug}
            onChange={(e) =>
              setSlug(
                e.target.value
                  .toLowerCase()
                  .replace(/[^a-z0-9-]/g, "-")
                  .replace(/-+/g, "-"),
              )
            }
            placeholder="cgu, a-propos, confidentialite…"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="title">Titre</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Conditions Générales d'Utilisation"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="meta">Meta description (SEO)</Label>
        <Textarea
          id="meta"
          value={metaDescription}
          onChange={(e) => setMetaDescription(e.target.value)}
          placeholder="Description pour les moteurs de recherche…"
          rows={2}
        />
      </div>

      <div className="space-y-2">
        <Label>Contenu</Label>
        <RichTextEditor content={content} onChange={setContent} />
      </div>

      <div className="flex items-center gap-3">
        <Switch
          id="published"
          checked={isPublished}
          onCheckedChange={setIsPublished}
        />
        <Label htmlFor="published">Publier immédiatement</Label>
      </div>

      <Button
        onClick={handleSave}
        disabled={saving || !slug.trim() || !title.trim()}
      >
        {saving ? "Enregistrement…" : "Créer la page"}
      </Button>
    </div>
  );
}
