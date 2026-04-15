"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Save,
  ChevronRight,
  Check,
  Plus,
  Pencil,
  User,
  FileText,
  Briefcase,
  GraduationCap,
  Wrench,
  Languages,
  Award,
  Mail,
  ArrowLeft,
  Sparkles,
  Download,
  LayoutTemplate,
  Trash2,
  Link2,
} from "lucide-react";

import { TemplatePreview } from "@/components/templates/TemplatePreview";
import { apiFetch } from "@/lib/api";
import type { Portfolio, Template } from "@/types/portfolio";
import type { WizardData } from "@/types/wizard";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useWizardAutoSave, type SaveStatus } from "@/hooks/use-wizard-auto-save";

/* ─────────────── Constants ─────────────── */

const LANGUAGE_LEVELS = [
  { value: "native", label: "Natif" },
  { value: "C2", label: "C2 — Maîtrise" },
  { value: "C1", label: "C1 — Avancé" },
  { value: "B2", label: "B2 — Intermédiaire sup." },
  { value: "B1", label: "B1 — Intermédiaire" },
  { value: "A2", label: "A2 — Élémentaire" },
  { value: "A1", label: "A1 — Débutant" },
];

type SectionKey =
  | "identity"
  | "summary"
  | "projects"
  | "skills"
  | "education"
  | "contact"
  | "languages"
  | "certificates";

const SECTIONS: { key: SectionKey; label: string; icon: React.ElementType }[] = [
  { key: "identity", label: "Informations personnelles", icon: User },
  { key: "summary", label: "Résumé professionnel", icon: FileText },
  { key: "projects", label: "Projets", icon: Briefcase },
  { key: "skills", label: "Compétences", icon: Wrench },
  { key: "education", label: "Éducation", icon: GraduationCap },
  { key: "contact", label: "Contact", icon: Mail },
  { key: "languages", label: "Langues", icon: Languages },
  { key: "certificates", label: "Certificats", icon: Award },
];

/* ─────────────── Helpers ─────────────── */

function isSectionComplete(key: SectionKey, wizard: WizardData): boolean {
  switch (key) {
    case "identity":
      return !!(wizard.identity?.name && wizard.identity?.title);
    case "summary":
      return !!(wizard.identity?.bio && wizard.identity.bio.length > 10);
    case "projects":
      return !!(wizard.projects?.length && wizard.projects[0]?.title);
    case "skills":
      return !!(wizard.skills?.skills?.length && wizard.skills.skills.length > 0);
    case "education":
      return !!(wizard.skills?.experiences?.length && wizard.skills.experiences[0]?.title);
    case "contact":
      return !!(wizard.contact?.email);
    case "languages":
      return !!(wizard.languages?.length && wizard.languages[0]?.name);
    case "certificates":
      return !!(wizard.certificates?.length && wizard.certificates[0]?.title);
    default:
      return false;
  }
}

function SaveIndicator({ status }: { status: SaveStatus }) {
  const labels: Record<SaveStatus, string> = {
    idle: "",
    dirty: "Modifications non sauvegardées",
    saving: "Sauvegarde…",
    saved: "Sauvegardé",
    error: "Erreur de sauvegarde",
  };
  const colors: Record<SaveStatus, string> = {
    idle: "",
    dirty: "text-amber-500",
    saving: "text-muted-foreground",
    saved: "text-emerald-500",
    error: "text-destructive",
  };
  if (status === "idle") return null;
  return (
    <span className={cn("text-xs font-medium transition-colors", colors[status])}>
      {labels[status]}
    </span>
  );
}

/* ─────────────── Stepper Section ─────────────── */

function StepperSection({
  section,
  stepNumber,
  isOpen,
  isComplete,
  onToggle,
  onNext,
  isLast,
  children,
}: {
  section: { key: string; label: string; icon: React.ElementType };
  stepNumber: number;
  isOpen: boolean;
  isComplete: boolean;
  onToggle: () => void;
  onNext: () => void;
  isLast: boolean;
  children: React.ReactNode;
}) {
  const Icon = section.icon;
  return (
    <div className="relative">
      {/* Connector line */}
      {!isLast && (
        <div
          className={cn(
            "absolute left-[1.3rem] top-[3.25rem] bottom-0 w-px transition-colors duration-300",
            isComplete ? "bg-primary/40" : "bg-border",
          )}
        />
      )}

      {/* Header */}
      <button
        type="button"
        onClick={onToggle}
        className={cn(
          "group relative flex w-full items-center gap-4 rounded-xl px-3 py-3.5 text-left transition-all duration-200",
          isOpen
            ? "bg-primary/5"
            : "hover:bg-muted/60",
        )}
      >
        {/* Step circle */}
        <div
          className={cn(
            "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all duration-300",
            isComplete
              ? "bg-primary text-primary-foreground shadow-md shadow-primary/25"
              : isOpen
                ? "bg-primary/15 text-primary ring-2 ring-primary/30"
                : "bg-muted text-muted-foreground group-hover:bg-muted-foreground/15",
          )}
        >
          {isComplete ? <Check className="h-3.5 w-3.5" /> : stepNumber}
        </div>

        {/* Label & icon */}
        <div className="flex flex-1 items-center gap-2.5 min-w-0">
          <Icon
            className={cn(
              "h-4 w-4 shrink-0 transition-colors",
              isOpen ? "text-primary" : "text-muted-foreground",
            )}
          />
          <span
            className={cn(
              "text-sm font-semibold truncate transition-colors",
              isOpen ? "text-foreground" : "text-muted-foreground group-hover:text-foreground",
            )}
          >
            {section.label}
          </span>
        </div>

        {/* Chevron */}
        <ChevronRight
          className={cn(
            "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-300",
            isOpen && "rotate-90",
          )}
        />
      </button>

      {/* Content with animation */}
      <div
        className={cn(
          "grid transition-all duration-300 ease-in-out",
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="overflow-hidden">
          <div className="px-3 pb-2 pl-[3.25rem]">
            <div className="rounded-xl border border-border/40 bg-card p-5 shadow-sm">
              {children}

              {/* Next button */}
              {!isLast && (
                <div className="mt-5 flex justify-end">
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1.5 text-xs"
                    onClick={(e) => {
                      e.stopPropagation();
                      onNext();
                    }}
                  >
                    Suivant
                    <ChevronRight className="h-3 w-3" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Main Page ─────────────── */

export default function WizardPage() {
  const params = useParams<{ portfolioId: string }>();
  const router = useRouter();
  const portfolioId = params.portfolioId;

  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [openSection, setOpenSection] = useState<SectionKey | null>("identity");
  const [loading, setLoading] = useState(true);

  const {
    wizard,
    updateWizard,
    forceSave,
    status,
  } = useWizardAutoSave(portfolio);

  const selectedTemplate = useMemo(() => {
    const tid = portfolio?.data?.templateId;
    if (!tid) return null;
    return templates.find((t) => t.id === tid) ?? null;
  }, [portfolio, templates]);

  const templateName = selectedTemplate?.name ?? "Minimal";
  const templateIsBuiltin = selectedTemplate?.is_builtin ?? true;
  const templateHtmlBody = selectedTemplate?.html_body ?? null;
  const templateCssStyles = selectedTemplate?.css_styles ?? null;

  const completedCount = SECTIONS.filter((s) => isSectionComplete(s.key, wizard)).length;
  const progressPercent = Math.round((completedCount / SECTIONS.length) * 100);

  const toggleSection = (key: SectionKey) => {
    setOpenSection((prev) => (prev === key ? null : key));
  };

  const goToNext = (currentKey: SectionKey) => {
    const idx = SECTIONS.findIndex((s) => s.key === currentKey);
    if (idx < SECTIONS.length - 1) {
      setOpenSection(SECTIONS[idx + 1].key);
    }
  };

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const [p, ts] = await Promise.all([
        apiFetch(`/api/portfolios/${portfolioId}`) as Promise<Portfolio>,
        apiFetch("/api/templates") as Promise<Template[]>,
      ]);
      setPortfolio(p);
      setTemplates(ts);
      if (p.mode !== "template") {
        toast.message("Ce portfolio n'est pas en mode assistant.");
        router.push("/dashboard");
        return;
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Chargement impossible");
      router.push("/dashboard");
    } finally {
      setLoading(false);
    }
  }, [portfolioId, router]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading || !portfolio) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Chargement de l&apos;assistant…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      {/* ─── Header ─── */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-border/40 bg-card/80 backdrop-blur-sm px-4">
        <div className="flex items-center gap-3">
          <Link href="/dashboard">
            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="h-5 w-px bg-border/60" />
          <div className="flex items-center gap-2">
            <h1 className="max-w-[200px] truncate text-sm font-semibold sm:max-w-none">
              {portfolio.title}
            </h1>
            <button type="button" className="text-muted-foreground hover:text-foreground transition-colors">
              <Pencil className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <SaveIndicator status={status} />

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => void forceSave()}
              disabled={status === "saving" || status === "idle"}
            >
              <Save className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Construire</span>
            </Button>
            <Button variant="outline" size="sm" className="gap-1.5">
              <LayoutTemplate className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Template</span>
            </Button>
          </div>

          <div className="h-5 w-px bg-border/60" />

          <Button size="sm" className="gap-1.5 shadow-md shadow-primary/20">
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Télécharger</span>
          </Button>
        </div>
      </header>

      {/* ─── Progress bar ─── */}
      <div className="h-1 shrink-0 bg-muted/50">
        <div
          className="h-full bg-gradient-to-r from-primary/80 to-primary transition-all duration-500 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* ─── Split layout ─── */}
      <div className="flex min-h-0 flex-1">
        {/* Left: stepper form */}
        <div className="w-full overflow-y-auto lg:w-[480px] xl:w-[540px]">
          <div className="p-4 pb-8">
            {/* Progress summary */}
            <div className="mb-5 flex items-center justify-between rounded-xl bg-muted/40 px-4 py-3">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Progression</p>
                <p className="text-sm font-bold text-foreground">
                  {completedCount}/{SECTIONS.length} sections
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-2 w-24 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <span className="text-xs font-bold text-primary">{progressPercent}%</span>
              </div>
            </div>

            {/* Sections */}
            <div className="space-y-1">
              {SECTIONS.map((section, index) => (
                <StepperSection
                  key={section.key}
                  section={section}
                  stepNumber={index + 1}
                  isOpen={openSection === section.key}
                  isComplete={isSectionComplete(section.key, wizard)}
                  onToggle={() => toggleSection(section.key)}
                  onNext={() => goToNext(section.key)}
                  isLast={index === SECTIONS.length - 1}
                >
                  {section.key === "identity" && (
                    <IdentitySection wizard={wizard} onChange={updateWizard} />
                  )}
                  {section.key === "summary" && (
                    <SummarySection wizard={wizard} onChange={updateWizard} />
                  )}
                  {section.key === "projects" && (
                    <ProjectsSection wizard={wizard} onChange={updateWizard} />
                  )}
                  {section.key === "skills" && (
                    <SkillsSection wizard={wizard} onChange={updateWizard} />
                  )}
                  {section.key === "education" && (
                    <ExperienceSection wizard={wizard} onChange={updateWizard} />
                  )}
                  {section.key === "contact" && (
                    <ContactSection wizard={wizard} onChange={updateWizard} />
                  )}
                  {section.key === "languages" && (
                    <LanguagesSection wizard={wizard} onChange={updateWizard} />
                  )}
                  {section.key === "certificates" && (
                    <CertificatesSection wizard={wizard} onChange={updateWizard} />
                  )}
                </StepperSection>
              ))}
            </div>
          </div>
        </div>

        {/* Right: live preview */}
        <div className="hidden flex-1 overflow-y-auto border-l border-border/40 bg-muted/20 p-6 lg:block">
          <div className="mx-auto max-w-[600px]">
            <div className="overflow-hidden rounded-xl border border-border/40 bg-card shadow-lg">
              <TemplatePreview
                templateName={templateName}
                data={wizard}
                title={portfolio.title}
                isBuiltin={templateIsBuiltin}
                htmlBody={templateHtmlBody}
                cssStyles={templateCssStyles}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Section components ─────────────── */

type SectionProps = {
  wizard: WizardData;
  onChange: (w: WizardData) => void;
};

function IdentitySection({ wizard, onChange }: SectionProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-1.5">
        <Label htmlFor="name" className="text-xs font-medium text-muted-foreground">Nom</Label>
        <Input
          id="name"
          placeholder="John Doe"
          value={wizard.identity?.name ?? ""}
          onChange={(e) =>
            onChange({ identity: { ...wizard.identity, name: e.target.value } })
          }
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="title" className="text-xs font-medium text-muted-foreground">Titre professionnel</Label>
        <Input
          id="title"
          placeholder="Product Designer"
          value={wizard.identity?.title ?? ""}
          onChange={(e) =>
            onChange({ identity: { ...wizard.identity, title: e.target.value } })
          }
        />
      </div>
      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor="photo" className="text-xs font-medium text-muted-foreground">URL photo</Label>
        <Input
          id="photo"
          placeholder="https://..."
          value={wizard.identity?.photoUrl ?? ""}
          onChange={(e) =>
            onChange({ identity: { ...wizard.identity, photoUrl: e.target.value } })
          }
        />
      </div>
    </div>
  );
}

function SummarySection({ wizard, onChange }: SectionProps) {
  return (
    <div className="space-y-3">
      <Textarea
        placeholder="Décrivez votre parcours professionnel en quelques lignes..."
        rows={5}
        value={wizard.identity?.bio ?? ""}
        onChange={(e) =>
          onChange({ identity: { ...wizard.identity, bio: e.target.value } })
        }
        className="resize-none"
      />
      <Button variant="outline" size="sm" className="gap-1.5" disabled>
        <Sparkles className="h-3.5 w-3.5" />
        Écrire avec l&apos;IA
      </Button>
    </div>
  );
}

function SkillsSection({ wizard, onChange }: SectionProps) {
  return (
    <div className="space-y-3">
      <Label className="text-xs font-medium text-muted-foreground">
        Compétences (séparées par des virgules)
      </Label>
      <Input
        placeholder="React, TypeScript, Figma, ..."
        value={wizard.skills?.skills?.join(", ") ?? ""}
        onChange={(e) =>
          onChange({
            skills: {
              ...wizard.skills,
              skills: e.target.value
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
              experiences: wizard.skills?.experiences ?? [],
            },
          })
        }
      />
      {wizard.skills?.skills && wizard.skills.skills.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {wizard.skills.skills.map((skill, i) => (
            <span
              key={i}
              className="inline-flex items-center rounded-md bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary"
            >
              {skill}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function ContactSection({ wizard, onChange }: SectionProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {(
        [
          ["email", "Email", "vous@exemple.com"],
          ["linkedin", "LinkedIn", "https://linkedin.com/in/..."],
          ["github", "GitHub", "https://github.com/..."],
          ["twitter", "X / Twitter", "https://x.com/..."],
        ] as const
      ).map(([key, label, placeholder]) => (
        <div key={key} className="space-y-1.5">
          <Label htmlFor={key} className="text-xs font-medium text-muted-foreground">{label}</Label>
          <Input
            id={key}
            placeholder={placeholder}
            value={(wizard.contact?.[key] as string | undefined) ?? ""}
            onChange={(e) =>
              onChange({ contact: { ...wizard.contact, [key]: e.target.value } })
            }
          />
        </div>
      ))}
    </div>
  );
}

/* ─────────────── Projects ─────────────── */

function ProjectsSection({ wizard, onChange }: SectionProps) {
  const projects = wizard.projects?.length ? wizard.projects : [{ title: "", description: "" }];

  function setProjects(next: WizardData["projects"]) {
    onChange({ ...wizard, projects: next });
  }

  return (
    <div className="space-y-3">
      {projects.map((proj, index) => (
        <div key={index} className="rounded-lg border border-border/40 bg-muted/20 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">
              Projet {index + 1}
            </span>
            <button
              type="button"
              className="text-muted-foreground hover:text-destructive transition-colors"
              onClick={() => {
                const next = projects.filter((_, i) => i !== index);
                setProjects(next.length ? next : [{ title: "", description: "" }]);
              }}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Titre</Label>
              <Input
                placeholder="Mon projet"
                value={proj.title}
                onChange={(e) => {
                  const next = [...projects];
                  next[index] = { ...proj, title: e.target.value };
                  setProjects(next);
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Lien</Label>
              <Input
                placeholder="https://..."
                value={proj.link ?? ""}
                onChange={(e) => {
                  const next = [...projects];
                  next[index] = { ...proj, link: e.target.value };
                  setProjects(next);
                }}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Description</Label>
            <Input
              placeholder="Décrivez ce projet..."
              value={proj.description ?? ""}
              onChange={(e) => {
                const next = [...projects];
                next[index] = { ...proj, description: e.target.value };
                setProjects(next);
              }}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Image (URL)</Label>
            <Input
              placeholder="https://..."
              value={proj.imageUrl ?? ""}
              onChange={(e) => {
                const next = [...projects];
                next[index] = { ...proj, imageUrl: e.target.value };
                setProjects(next);
              }}
            />
          </div>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="gap-1.5 w-full border-dashed"
        onClick={() => setProjects([...projects, { title: "", description: "" }])}
      >
        <Plus className="h-3.5 w-3.5" />
        Ajouter un projet
      </Button>
    </div>
  );
}

/* ─────────────── Experiences ─────────────── */

function ExperienceSection({ wizard, onChange }: SectionProps) {
  const experiences = wizard.skills?.experiences?.length
    ? wizard.skills.experiences
    : [{ title: "", company: "", dates: "", description: "" }];

  function update(next: typeof experiences) {
    onChange({
      ...wizard,
      skills: { ...wizard.skills, skills: wizard.skills?.skills ?? [], experiences: next },
    });
  }

  return (
    <div className="space-y-3">
      {experiences.map((ex, index) => (
        <div key={index} className="rounded-lg border border-border/40 bg-muted/20 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">
              Expérience {index + 1}
            </span>
            <button
              type="button"
              className="text-muted-foreground hover:text-destructive transition-colors"
              onClick={() => {
                const next = experiences.filter((_, i) => i !== index);
                update(next.length ? next : [{ title: "", company: "", dates: "", description: "" }]);
              }}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Poste</Label>
              <Input
                placeholder="Product Designer"
                value={ex.title}
                onChange={(e) => {
                  const next = [...experiences];
                  next[index] = { ...ex, title: e.target.value };
                  update(next);
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Entreprise</Label>
              <Input
                placeholder="Company, Location"
                value={ex.company ?? ""}
                onChange={(e) => {
                  const next = [...experiences];
                  next[index] = { ...ex, company: e.target.value };
                  update(next);
                }}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Période</Label>
            <Input
              placeholder="Jan 2022 — Présent"
              value={ex.dates ?? ""}
              onChange={(e) => {
                const next = [...experiences];
                next[index] = { ...ex, dates: e.target.value };
                update(next);
              }}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Description</Label>
            <Input
              placeholder="Décrivez vos responsabilités..."
              value={ex.description ?? ""}
              onChange={(e) => {
                const next = [...experiences];
                next[index] = { ...ex, description: e.target.value };
                update(next);
              }}
            />
          </div>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="gap-1.5 w-full border-dashed"
        onClick={() =>
          update([...experiences, { title: "", company: "", dates: "", description: "" }])
        }
      >
        <Plus className="h-3.5 w-3.5" />
        Ajouter une expérience
      </Button>
    </div>
  );
}

/* ─────────────── Languages ─────────────── */

function LanguagesSection({ wizard, onChange }: SectionProps) {
  const languages = wizard.languages?.length
    ? wizard.languages
    : [{ name: "", level: "" }];

  function update(next: typeof languages) {
    onChange({ ...wizard, languages: next });
  }

  return (
    <div className="space-y-3">
      {languages.map((lang, index) => (
        <div key={index} className="flex items-start gap-3">
          <div className="flex-1 space-y-1.5">
            <Label className="text-xs text-muted-foreground">Langue</Label>
            <Input
              placeholder="Français"
              value={lang.name}
              onChange={(e) => {
                const next = [...languages];
                next[index] = { ...lang, name: e.target.value };
                update(next);
              }}
            />
          </div>
          <div className="w-48 space-y-1.5">
            <Label className="text-xs text-muted-foreground">Niveau</Label>
            <Select
              value={lang.level ?? ""}
              onValueChange={(v) => {
                const next = [...languages];
                next[index] = { ...lang, level: v };
                update(next);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Sélectionner" />
              </SelectTrigger>
              <SelectContent>
                {LANGUAGE_LEVELS.map((lvl) => (
                  <SelectItem key={lvl.value} value={lvl.value}>
                    {lvl.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <button
            type="button"
            className="mt-7 text-muted-foreground hover:text-destructive transition-colors"
            onClick={() => {
              const next = languages.filter((_, i) => i !== index);
              update(next.length ? next : [{ name: "", level: "" }]);
            }}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="gap-1.5 w-full border-dashed"
        onClick={() => update([...languages, { name: "", level: "" }])}
      >
        <Plus className="h-3.5 w-3.5" />
        Ajouter une langue
      </Button>
    </div>
  );
}

/* ─────────────── Certificates ─────────────── */

function CertificatesSection({ wizard, onChange }: SectionProps) {
  const certificates = wizard.certificates?.length
    ? wizard.certificates
    : [{ title: "", issuer: "", date: "", url: "" }];

  function update(next: typeof certificates) {
    onChange({ ...wizard, certificates: next });
  }

  return (
    <div className="space-y-3">
      {certificates.map((cert, index) => (
        <div key={index} className="rounded-lg border border-border/40 bg-muted/20 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">
              Certificat {index + 1}
            </span>
            <button
              type="button"
              className="text-muted-foreground hover:text-destructive transition-colors"
              onClick={() => {
                const next = certificates.filter((_, i) => i !== index);
                update(next.length ? next : [{ title: "", issuer: "", date: "", url: "" }]);
              }}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Titre</Label>
              <Input
                placeholder="AWS Certified Solutions Architect"
                value={cert.title}
                onChange={(e) => {
                  const next = [...certificates];
                  next[index] = { ...cert, title: e.target.value };
                  update(next);
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Organisme</Label>
              <Input
                placeholder="Amazon Web Services"
                value={cert.issuer ?? ""}
                onChange={(e) => {
                  const next = [...certificates];
                  next[index] = { ...cert, issuer: e.target.value };
                  update(next);
                }}
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Date</Label>
              <Input
                placeholder="Janvier 2024"
                value={cert.date ?? ""}
                onChange={(e) => {
                  const next = [...certificates];
                  next[index] = { ...cert, date: e.target.value };
                  update(next);
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground flex items-center gap-1">
                <Link2 className="h-3 w-3" />
                Lien (optionnel)
              </Label>
              <Input
                placeholder="https://..."
                value={cert.url ?? ""}
                onChange={(e) => {
                  const next = [...certificates];
                  next[index] = { ...cert, url: e.target.value };
                  update(next);
                }}
              />
            </div>
          </div>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="gap-1.5 w-full border-dashed"
        onClick={() =>
          update([...certificates, { title: "", issuer: "", date: "", url: "" }])
        }
      >
        <Plus className="h-3.5 w-3.5" />
        Ajouter un certificat
      </Button>
    </div>
  );
}
