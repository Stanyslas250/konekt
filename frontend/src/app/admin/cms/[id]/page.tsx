"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { apiFetch } from "@/lib/api";
import type { CmsPage } from "@/types/admin";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RichTextEditor } from "@/components/admin/RichTextEditor";

type LandingData = {
  hero_title: string;
  hero_subtitle: string;
  hero_cta_text: string;
  hero_cta_url: string;
  features: Array<{ title: string; description: string }>;
  final_cta_title: string;
  final_cta_text: string;
};

const DEFAULT_LANDING: LandingData = {
  hero_title: "",
  hero_subtitle: "",
  hero_cta_text: "",
  hero_cta_url: "",
  features: [
    { title: "", description: "" },
    { title: "", description: "" },
    { title: "", description: "" },
  ],
  final_cta_title: "",
  final_cta_text: "",
};

function LandingEditor({
  data,
  onChange,
}: {
  data: LandingData;
  onChange: (d: LandingData) => void;
}) {
  const update = (key: keyof LandingData, val: unknown) =>
    onChange({ ...data, [key]: val });

  const updateFeature = (
    idx: number,
    key: "title" | "description",
    val: string,
  ) => {
    const features = [...data.features];
    features[idx] = { ...features[idx], [key]: val };
    onChange({ ...data, features });
  };

  const addFeature = () =>
    onChange({
      ...data,
      features: [...data.features, { title: "", description: "" }],
    });

  const removeFeature = (idx: number) =>
    onChange({
      ...data,
      features: data.features.filter((_, i) => i !== idx),
    });

  return (
    <div className="space-y-6">
      <div className="space-y-4 rounded-lg border border-border p-4">
        <h3 className="font-semibold">Section Hero</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Titre principal</Label>
            <Input
              value={data.hero_title}
              onChange={(e) => update("hero_title", e.target.value)}
              placeholder='Créez des Portfolios qui…'
            />
          </div>
          <div className="space-y-2">
            <Label>Sous-titre</Label>
            <Input
              value={data.hero_subtitle}
              onChange={(e) => update("hero_subtitle", e.target.value)}
              placeholder="Transformez vos projets…"
            />
          </div>
          <div className="space-y-2">
            <Label>Texte CTA</Label>
            <Input
              value={data.hero_cta_text}
              onChange={(e) => update("hero_cta_text", e.target.value)}
              placeholder="Commencer gratuitement"
            />
          </div>
          <div className="space-y-2">
            <Label>URL CTA</Label>
            <Input
              value={data.hero_cta_url}
              onChange={(e) => update("hero_cta_url", e.target.value)}
              placeholder="/register"
            />
          </div>
        </div>
      </div>

      <div className="space-y-4 rounded-lg border border-border p-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Features</h3>
          <Button type="button" variant="outline" size="sm" onClick={addFeature}>
            Ajouter
          </Button>
        </div>
        {data.features.map((f, i) => (
          <div key={i} className="flex items-start gap-3">
            <div className="grid flex-1 gap-2 sm:grid-cols-2">
              <Input
                value={f.title}
                onChange={(e) => updateFeature(i, "title", e.target.value)}
                placeholder={`Feature ${i + 1} titre`}
              />
              <Input
                value={f.description}
                onChange={(e) =>
                  updateFeature(i, "description", e.target.value)
                }
                placeholder="Description"
              />
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="mt-0.5 text-destructive"
              onClick={() => removeFeature(i)}
            >
              ×
            </Button>
          </div>
        ))}
      </div>

      <div className="space-y-4 rounded-lg border border-border p-4">
        <h3 className="font-semibold">CTA final</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Titre</Label>
            <Input
              value={data.final_cta_title}
              onChange={(e) => update("final_cta_title", e.target.value)}
              placeholder="Prêt à créer votre portfolio ?"
            />
          </div>
          <div className="space-y-2">
            <Label>Texte</Label>
            <Input
              value={data.final_cta_text}
              onChange={(e) => update("final_cta_text", e.target.value)}
              placeholder="Gratuit, sans carte de crédit…"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function EditCmsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [page, setPage] = useState<CmsPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [isPublished, setIsPublished] = useState(false);
  const [landingData, setLandingData] = useState<LandingData>(DEFAULT_LANDING);

  const isLanding = page?.slug === "home";

  const load = useCallback(async () => {
    try {
      const data = (await apiFetch(`/api/admin/cms/${id}`)) as CmsPage;
      setPage(data);
      setTitle(data.title);
      setContent(data.content ?? "");
      setMetaDescription(data.meta_description ?? "");
      setIsPublished(data.is_published);
      if (data.structured_data) {
        setLandingData({ ...DEFAULT_LANDING, ...(data.structured_data as Partial<LandingData>) });
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Chargement impossible");
      router.push("/admin/cms");
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleSave() {
    setSaving(true);
    try {
      const body: Record<string, unknown> = {
        title: title.trim(),
        content,
        meta_description: metaDescription || null,
        is_published: isPublished,
      };
      if (isLanding) {
        body.structured_data = landingData;
      }
      await apiFetch(`/api/admin/cms/${id}`, {
        method: "PUT",
        body: JSON.stringify(body),
      });
      toast.success("Page mise à jour !");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erreur");
    } finally {
      setSaving(false);
    }
  }

  if (loading || !page) {
    return <p className="text-sm text-muted-foreground">Chargement…</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">
          Éditer : {page.title}{" "}
          <span className="text-sm font-normal text-muted-foreground">
            /{page.slug}
          </span>
        </h1>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? "Enregistrement…" : "Enregistrer"}
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="title">Titre</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="meta">Meta description</Label>
          <Textarea
            id="meta"
            value={metaDescription}
            onChange={(e) => setMetaDescription(e.target.value)}
            rows={2}
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Switch
          id="published"
          checked={isPublished}
          onCheckedChange={setIsPublished}
        />
        <Label htmlFor="published">Publié</Label>
      </div>

      {isLanding ? (
        <Tabs defaultValue="structured">
          <TabsList>
            <TabsTrigger value="structured">Contenu structuré</TabsTrigger>
            <TabsTrigger value="html">Contenu libre (HTML)</TabsTrigger>
          </TabsList>
          <TabsContent value="structured" className="mt-4">
            <LandingEditor data={landingData} onChange={setLandingData} />
          </TabsContent>
          <TabsContent value="html" className="mt-4">
            <RichTextEditor content={content} onChange={setContent} />
          </TabsContent>
        </Tabs>
      ) : (
        <div className="space-y-2">
          <Label>Contenu</Label>
          <RichTextEditor content={content} onChange={setContent} />
        </div>
      )}
    </div>
  );
}
