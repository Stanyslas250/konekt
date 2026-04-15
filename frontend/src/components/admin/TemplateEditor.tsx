"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Handlebars from "handlebars";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[400px] items-center justify-center rounded-lg border border-border bg-muted text-sm text-muted-foreground">
      Chargement de l&apos;éditeur…
    </div>
  ),
});

const SAMPLE_DATA = {
  identity: {
    name: "Marie Dupont",
    title: "Développeuse Full-Stack",
    bio: "Passionnée par le web et les interfaces utilisateur modernes.",
    photoUrl: "",
  },
  projects: [
    {
      title: "PortfolioForge",
      description: "Plateforme de création de portfolios.",
      imageUrl: "",
      link: "https://portfolioforge.io",
    },
    {
      title: "Dashboard UI",
      description: "Interface d'administration moderne.",
      imageUrl: "",
      link: "",
    },
  ],
  skills: ["React", "TypeScript", "Python", "FastAPI", "PostgreSQL"],
  experiences: [
    {
      title: "Développeuse Senior",
      company: "TechCorp",
      dates: "2023–présent",
      description: "Lead frontend sur le produit principal.",
    },
    {
      title: "Développeuse",
      company: "StartupXYZ",
      dates: "2020–2023",
      description: "",
    },
  ],
  contact: {
    email: "marie@example.com",
    linkedin: "https://linkedin.com/in/marie",
    github: "https://github.com/marie",
    twitter: "",
  },
};

const DEFAULT_HTML = `<div class="portfolio">
  <header class="hero">
    {{#if identity.photoUrl}}
      <img src="{{identity.photoUrl}}" alt="" class="avatar" />
    {{/if}}
    <h1>{{identity.name}}</h1>
    <p class="subtitle">{{identity.title}}</p>
    {{#if identity.bio}}
      <p class="bio">{{identity.bio}}</p>
    {{/if}}
  </header>

  {{#if projects.length}}
  <section class="section">
    <h2>Projets</h2>
    <div class="grid">
      {{#each projects}}
      <div class="card">
        <h3>{{this.title}}</h3>
        {{#if this.description}}<p>{{this.description}}</p>{{/if}}
        {{#if this.link}}<a href="{{this.link}}" target="_blank">Voir →</a>{{/if}}
      </div>
      {{/each}}
    </div>
  </section>
  {{/if}}

  {{#if skills.length}}
  <section class="section">
    <h2>Compétences</h2>
    <div class="tags">
      {{#each skills}}
      <span class="tag">{{this}}</span>
      {{/each}}
    </div>
  </section>
  {{/if}}

  {{#if experiences.length}}
  <section class="section">
    <h2>Expérience</h2>
    {{#each experiences}}
    <div class="timeline-item">
      <h3>{{this.title}}</h3>
      <p class="meta">{{this.company}} · {{this.dates}}</p>
    </div>
    {{/each}}
  </section>
  {{/if}}

  {{#if contact.email}}
  <footer class="section">
    <h2>Contact</h2>
    <a href="mailto:{{contact.email}}">{{contact.email}}</a>
  </footer>
  {{/if}}
</div>`;

const DEFAULT_CSS = `.portfolio {
  max-width: 48rem;
  margin: 0 auto;
  padding: 3rem 1.5rem;
  font-family: system-ui, sans-serif;
  color: #e5e5e5;
}
.hero { text-align: center; margin-bottom: 3rem; }
.hero h1 { font-size: 2.5rem; font-weight: 800; margin: 0; }
.hero .subtitle { color: #a3a3a3; font-size: 1.1rem; margin-top: 0.5rem; }
.hero .bio { max-width: 32rem; margin: 1rem auto 0; color: #a3a3a3; }
.avatar { width: 8rem; height: 8rem; border-radius: 50%; object-fit: cover; margin-bottom: 1rem; }
.section { margin-bottom: 2.5rem; }
.section h2 { font-size: 1.25rem; font-weight: 700; margin-bottom: 1rem; border-bottom: 1px solid #333; padding-bottom: 0.5rem; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr)); gap: 1rem; }
.card { border: 1px solid #333; border-radius: 0.75rem; padding: 1rem; }
.card h3 { font-size: 1rem; font-weight: 600; margin: 0 0 0.25rem; }
.card p { font-size: 0.875rem; color: #a3a3a3; margin: 0 0 0.5rem; }
.card a { font-size: 0.875rem; color: #22c55e; text-decoration: none; }
.card a:hover { text-decoration: underline; }
.tags { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.tag { display: inline-block; padding: 0.25rem 0.75rem; border-radius: 9999px; border: 1px solid #333; font-size: 0.875rem; }
.timeline-item { margin-bottom: 1rem; }
.timeline-item h3 { font-size: 1rem; font-weight: 600; margin: 0; }
.timeline-item .meta { font-size: 0.875rem; color: #a3a3a3; margin: 0.25rem 0 0; }
footer a { color: #22c55e; text-decoration: none; }
footer a:hover { text-decoration: underline; }`;

function PreviewIframe({ html, css }: { html: string; css: string }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    const doc = iframe.contentDocument;
    if (!doc) return;

    doc.open();
    doc.write(`<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
html{-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;}
body{background:#1a1a1a;color:#e5e5e5;font-family:system-ui,-apple-system,sans-serif;line-height:1.6;}
img{max-width:100%;height:auto;}
a{color:inherit;}
${css}
</style>
</head>
<body>${html}</body>
</html>`);
    doc.close();

    requestAnimationFrame(() => {
      const h = doc.documentElement?.scrollHeight;
      if (h) iframe.style.height = `${h}px`;
    });
  }, [html, css]);

  return (
    <iframe
      ref={iframeRef}
      className="w-full min-h-[500px] rounded-lg border border-border bg-[#1a1a1a]"
      title="Aperçu du template"
    />
  );
}

type Props = {
  initialName?: string;
  initialCategory?: string;
  initialIsPremium?: boolean;
  initialHtmlBody?: string;
  initialCssStyles?: string;
  onSave: (data: {
    name: string;
    category: string;
    is_premium: boolean;
    html_body: string;
    css_styles: string;
  }) => Promise<void>;
  saving: boolean;
};

export function TemplateEditor({
  initialName = "",
  initialCategory = "",
  initialIsPremium = false,
  initialHtmlBody,
  initialCssStyles,
  onSave,
  saving,
}: Props) {
  const [name, setName] = useState(initialName);
  const [category, setCategory] = useState(initialCategory);
  const [isPremium, setIsPremium] = useState(initialIsPremium);
  const [htmlBody, setHtmlBody] = useState(initialHtmlBody ?? DEFAULT_HTML);
  const [cssStyles, setCssStyles] = useState(initialCssStyles ?? DEFAULT_CSS);

  const preview = useMemo(() => {
    try {
      const compiled = Handlebars.compile(htmlBody);
      return compiled(SAMPLE_DATA);
    } catch {
      return "<p style='color:red;'>Erreur dans le template Handlebars</p>";
    }
  }, [htmlBody]);

  const handleSave = useCallback(async () => {
    if (!name.trim() || !category.trim()) {
      return;
    }
    await onSave({
      name: name.trim(),
      category: category.trim(),
      is_premium: isPremium,
      html_body: htmlBody,
      css_styles: cssStyles,
    });
  }, [name, category, isPremium, htmlBody, cssStyles, onSave]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="name">Nom du template</Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Mon template"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="category">Catégorie</Label>
          <Input
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Designer, Développeur…"
          />
        </div>
        <div className="flex items-end gap-3 pb-0.5">
          <Switch
            id="premium"
            checked={isPremium}
            onCheckedChange={setIsPremium}
          />
          <Label htmlFor="premium">Premium</Label>
        </div>
      </div>

      <Tabs defaultValue="html" className="w-full">
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="html">HTML (Handlebars)</TabsTrigger>
            <TabsTrigger value="css">CSS</TabsTrigger>
            <TabsTrigger value="preview">Aperçu</TabsTrigger>
            <TabsTrigger value="docs">Variables</TabsTrigger>
          </TabsList>
          <button
            type="button"
            disabled={saving || !name.trim() || !category.trim()}
            onClick={handleSave}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {saving ? "Enregistrement…" : "Enregistrer"}
          </button>
        </div>

        <TabsContent value="html" className="mt-4">
          <div className="overflow-hidden rounded-lg border border-border">
            <MonacoEditor
              height="500px"
              language="html"
              theme="vs-dark"
              value={htmlBody}
              onChange={(v) => setHtmlBody(v ?? "")}
              options={{
                minimap: { enabled: false },
                fontSize: 13,
                wordWrap: "on",
                scrollBeyondLastLine: false,
              }}
            />
          </div>
        </TabsContent>

        <TabsContent value="css" className="mt-4">
          <div className="overflow-hidden rounded-lg border border-border">
            <MonacoEditor
              height="500px"
              language="css"
              theme="vs-dark"
              value={cssStyles}
              onChange={(v) => setCssStyles(v ?? "")}
              options={{
                minimap: { enabled: false },
                fontSize: 13,
                wordWrap: "on",
                scrollBeyondLastLine: false,
              }}
            />
          </div>
        </TabsContent>

        <TabsContent value="preview" className="mt-4">
          <PreviewIframe html={preview} css={cssStyles} />
        </TabsContent>

        <TabsContent value="docs" className="mt-4">
          <div className="rounded-lg border border-border bg-card p-6 text-sm space-y-4">
            <h3 className="font-semibold">Variables Handlebars disponibles</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <h4 className="font-medium text-primary">Identité</h4>
                <code className="text-xs text-muted-foreground block mt-1">
                  {"{{identity.name}}, {{identity.title}}, {{identity.bio}}, {{identity.photoUrl}}"}
                </code>
              </div>
              <div>
                <h4 className="font-medium text-primary">Projets</h4>
                <code className="text-xs text-muted-foreground block mt-1">
                  {"{{#each projects}} {{this.title}} {{this.description}} {{this.imageUrl}} {{this.link}} {{/each}}"}
                </code>
              </div>
              <div>
                <h4 className="font-medium text-primary">Compétences</h4>
                <code className="text-xs text-muted-foreground block mt-1">
                  {"{{#each skills}} {{this}} {{/each}}"}
                </code>
              </div>
              <div>
                <h4 className="font-medium text-primary">Expériences</h4>
                <code className="text-xs text-muted-foreground block mt-1">
                  {"{{#each experiences}} {{this.title}} {{this.company}} {{this.dates}} {{/each}}"}
                </code>
              </div>
              <div>
                <h4 className="font-medium text-primary">Contact</h4>
                <code className="text-xs text-muted-foreground block mt-1">
                  {"{{contact.email}}, {{contact.linkedin}}, {{contact.github}}, {{contact.twitter}}"}
                </code>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
