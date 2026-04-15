"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Check, Layers, MousePointerClick, Rocket } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type LandingCms = {
  hero_title?: string;
  hero_subtitle?: string;
  hero_cta_text?: string;
  hero_cta_url?: string;
  features?: Array<{ title: string; description: string }>;
  final_cta_title?: string;
  final_cta_text?: string;
};

const DEFAULTS: Required<LandingCms> = {
  hero_title: "Créez des Portfolios qui expliquent votre travail",
  hero_subtitle:
    "Transformez vos projets en case studies clairs et prêts pour les recruteurs avec des templates structurés, un guidage étape par étape et un rendu optimisé mobile.",
  hero_cta_text: "Commencer gratuitement",
  hero_cta_url: "/register",
  features: [],
  final_cta_title: "Prêt à créer votre portfolio ?",
  final_cta_text:
    "Gratuit, sans carte de crédit. Créez votre premier portfolio en quelques minutes.",
};

const TEMPLATE_CATEGORIES = [
  "Portfolio",
  "Freelance",
  "Creative",
  "Corporate",
  "Bold",
] as const;

const TEMPLATES = [
  {
    name: "Minimal",
    category: "Portfolio",
    description: "Design épuré centré sur la clarté et la lisibilité.",
  },
  {
    name: "Creative",
    category: "Creative",
    description: "Mise en page audacieuse avec typographie expressive et grille photo.",
  },
  {
    name: "Bold Dark",
    category: "Bold",
    description: "Contraste élevé, texte impactant et badges de compétences.",
  },
  {
    name: "Corporate",
    category: "Corporate",
    description: "Structure professionnelle avec timeline d'expérience.",
  },
  {
    name: "Gallery",
    category: "Creative",
    description: "Grille visuelle pour mettre en avant vos projets visuels.",
  },
];

const PROBLEMS = [
  "Designs génériques, zéro contexte.",
  "Projets sans storytelling.",
  "Trop d'outils, aucune direction.",
  "Les recruteurs ne savent pas quoi regarder.",
];

const SOLUTIONS = [
  "Frameworks de case studies structurés",
  "Guidage étape par étape",
  "Mises en page optimisées pour les recruteurs",
  "Portfolios optimisés mobile",
];

const STEPS = [
  {
    icon: MousePointerClick,
    title: "Choisissez un template",
    description: "Sélectionnez parmi nos modèles conçus pour la lisibilité et l'impact.",
  },
  {
    icon: Layers,
    title: "Ajoutez votre contenu",
    description: "L'assistant guidé vous aide à remplir identité, projets, compétences et contact.",
  },
  {
    icon: Rocket,
    title: "Publiez et partagez",
    description: "Un lien, accessible partout. Export PDF disponible.",
  },
];

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState<string>("Portfolio");
  const [cms, setCms] = useState<LandingCms>({});

  useEffect(() => {
    fetch(`${API_URL}/api/cms/home`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.structured_data) {
          setCms(data.structured_data as LandingCms);
        }
      })
      .catch(() => {});
  }, []);

  const hero_title = cms.hero_title || DEFAULTS.hero_title;
  const hero_subtitle = cms.hero_subtitle || DEFAULTS.hero_subtitle;
  const hero_cta_text = cms.hero_cta_text || DEFAULTS.hero_cta_text;
  const hero_cta_url = cms.hero_cta_url || DEFAULTS.hero_cta_url;
  const final_cta_title = cms.final_cta_title || DEFAULTS.final_cta_title;
  const final_cta_text = cms.final_cta_text || DEFAULTS.final_cta_text;

  const filtered = TEMPLATES.filter(
    (t) => activeCategory === "Portfolio" || t.category === activeCategory,
  );

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden px-4 pb-24 pt-28 text-center">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,oklch(0.6_0.15_170/0.15),transparent_60%)]" />
        <div className="pointer-events-none absolute -left-40 top-20 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-40 top-40 h-64 w-64 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative mx-auto max-w-3xl space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary">
            Pas de carte de crédit. Publiez à tout moment.
          </span>
          <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            {hero_title.includes("Portfolios") ? (
              <>
                {hero_title.split("Portfolios")[0]}
                <span className="text-primary">Portfolios</span>
                {hero_title.split("Portfolios")[1]}
              </>
            ) : (
              hero_title
            )}
          </h1>
          <p className="mx-auto max-w-xl text-lg text-muted-foreground">
            {hero_subtitle}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
            <Link href={hero_cta_url} className={cn(buttonVariants({ size: "lg" }), "gap-2 shadow-lg shadow-primary/25")}>
              {hero_cta_text} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="#templates"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
            >
              Voir les templates
            </Link>
          </div>
        </div>
      </section>

      {/* Why / Solution */}
      <section className="border-t border-border/50 px-4 py-20">
        <div className="mx-auto grid max-w-5xl gap-12 lg:grid-cols-2">
          <div className="space-y-6">
            <h2 className="text-2xl font-bold tracking-tight">
              Pourquoi la plupart des portfolios échouent
            </h2>
            <ul className="space-y-4">
              {PROBLEMS.map((p, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-destructive/20 text-xs font-bold text-destructive">
                    {i + 1}
                  </span>
                  <span className="text-muted-foreground">{p}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-6">
            <h2 className="text-2xl font-bold tracking-tight">
              On transforme vos projets en histoires convaincantes
            </h2>
            <ul className="space-y-4">
              {SOLUTIONS.map((s, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/20 text-xs text-primary">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-muted-foreground">{s}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="border-t border-border/50 px-4 py-20">
        <div className="mx-auto max-w-5xl space-y-12 text-center">
          <div className="space-y-3">
            <h2 className="text-3xl font-bold tracking-tight">Comment ça marche</h2>
            <p className="mx-auto max-w-lg text-muted-foreground">
              Un workflow guidé qui transforme vos projets en case studies structurés.
            </p>
          </div>
          <div className="grid gap-8 sm:grid-cols-3">
            {STEPS.map((s, i) => (
              <div key={i} className="group space-y-4 rounded-xl border border-border/50 bg-card p-6 text-left transition-all hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary shadow-sm shadow-primary/10">
                  <s.icon className="h-5 w-5" />
                </div>
                <h3 className="font-semibold">{s.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{s.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Template Showcase */}
      <section id="templates" className="border-t border-border/50 px-4 py-20">
        <div className="mx-auto max-w-5xl space-y-10">
          <div className="space-y-3 text-center">
            <h2 className="text-3xl font-bold tracking-tight">Choisissez votre template</h2>
            <p className="mx-auto max-w-lg text-muted-foreground">
              Des designs professionnels optimisés pour la lisibilité, pensés pour chaque métier.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            {TEMPLATE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-sm transition-colors",
                  activeCategory === cat
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-muted-foreground hover:text-foreground",
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((t) => (
              <div
                key={t.name}
                className="group overflow-hidden rounded-xl border border-border/50 bg-card transition-colors hover:border-primary/30"
              >
                <div className="flex aspect-4/3 items-center justify-center bg-secondary/50 text-muted-foreground">
                  <span className="text-sm">Aperçu {t.name}</span>
                </div>
                <div className="space-y-1 p-4">
                  <h3 className="font-semibold">{t.name}</h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">{t.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center">
            <Link href="/register" className={cn(buttonVariants({ size: "lg" }), "gap-2 shadow-lg shadow-primary/25")}>
              Commencer avec un template <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="border-t border-border/50 px-4 py-20">
        <div className="mx-auto max-w-3xl space-y-10 text-center">
          <h2 className="text-2xl font-bold tracking-tight">
            Utilisé par des créateurs partout dans le monde
          </h2>
          <div className="grid grid-cols-3 gap-6">
            {[
              { value: "1 000+", label: "Portfolios créés" },
              { value: "4.8/5", label: "Note moyenne" },
              { value: "15+", label: "Templates" },
            ].map((stat) => (
              <div key={stat.label} className="space-y-1">
                <p className="text-2xl font-bold text-primary sm:text-3xl">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-t border-border/50 px-4 py-20 text-center">
        <div className="mx-auto max-w-xl space-y-6">
          <h2 className="text-3xl font-bold tracking-tight">
            {final_cta_title}
          </h2>
          <p className="text-muted-foreground">
            {final_cta_text}
          </p>
          <Link href={hero_cta_url} className={cn(buttonVariants({ size: "lg" }), "gap-2 shadow-lg shadow-primary/25")}>
            {hero_cta_text} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
