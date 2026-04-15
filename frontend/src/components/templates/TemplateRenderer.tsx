"use client";

import Handlebars from "handlebars";
import { useMemo } from "react";

import type { WizardData } from "@/types/wizard";

type Props = {
  templateName: string;
  data: WizardData;
  /** Réservé (metadata / SEO) — le rendu des templates intégrés n’utilise pas encore ce champ. */
  title?: string;
  isBuiltin?: boolean;
  htmlBody?: string | null;
  cssStyles?: string | null;
};

function SectionProjects({ projects }: { projects: WizardData["projects"] }) {
  if (!projects?.length) return null;
  return (
    <section className="space-y-4">
      <h3 className="text-lg font-semibold">Projets</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        {projects.map((p, i) => (
          <div key={i} className="overflow-hidden rounded-lg border border-border bg-card">
            {p.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.imageUrl} alt={p.title} className="aspect-video w-full object-cover" />
            )}
            <div className="space-y-1 p-4">
              <h4 className="font-medium">{p.title}</h4>
              {p.description && <p className="text-sm text-muted-foreground">{p.description}</p>}
              {p.link && (
                <a href={p.link} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">
                  Voir le projet →
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function SectionSkills({ skills }: { skills?: string[] }) {
  if (!skills?.length) return null;
  return (
    <section className="space-y-3">
      <h3 className="text-lg font-semibold">Compétences</h3>
      <div className="flex flex-wrap gap-2">
        {skills.map((s, i) => (
          <span key={i} className="rounded-full border border-border bg-muted px-3 py-1 text-sm">
            {s}
          </span>
        ))}
      </div>
    </section>
  );
}

function SectionExperiences({ experiences }: { experiences?: NonNullable<WizardData["skills"]>["experiences"] }) {
  if (!experiences?.length) return null;
  return (
    <section className="space-y-3">
      <h3 className="text-lg font-semibold">Expérience</h3>
      <div className="space-y-4 border-l-2 border-border pl-4">
        {experiences.map((e, i) => (
          <div key={i} className="space-y-1">
            <h4 className="font-medium">{e.title}</h4>
            <p className="text-sm text-muted-foreground">
              {e.company && <span>{e.company}</span>}
              {e.dates && <span> · {e.dates}</span>}
            </p>
            {e.description && <p className="text-sm">{e.description}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}

function SectionContact({ contact }: { contact?: WizardData["contact"] }) {
  if (!contact) return null;
  const links = [
    contact.email && { label: "Email", href: `mailto:${contact.email}`, text: contact.email },
    contact.linkedin && { label: "LinkedIn", href: contact.linkedin, text: "LinkedIn" },
    contact.github && { label: "GitHub", href: contact.github, text: "GitHub" },
    contact.twitter && { label: "Twitter", href: contact.twitter, text: "Twitter" },
  ].filter(Boolean) as { label: string; href: string; text: string }[];

  if (!links.length) return null;
  return (
    <section className="space-y-3">
      <h3 className="text-lg font-semibold">Contact</h3>
      <div className="flex flex-wrap gap-4">
        {links.map((l) => (
          <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">
            {l.text}
          </a>
        ))}
      </div>
    </section>
  );
}

function MinimalTemplate({ data }: { data: WizardData }) {
  return (
    <div className="mx-auto max-w-2xl space-y-10 px-6 py-12 text-center">
      {data.identity?.photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={data.identity.photoUrl} alt="" className="mx-auto h-32 w-32 rounded-full object-cover" />
      ) : (
        <div className="mx-auto flex h-32 w-32 items-center justify-center rounded-full bg-muted text-muted-foreground">Photo</div>
      )}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">{data.identity?.name ?? "Votre nom"}</h1>
        <p className="text-lg text-muted-foreground">{data.identity?.title ?? "Titre professionnel"}</p>
      </div>
      {data.identity?.bio && <p className="mx-auto max-w-prose text-muted-foreground">{data.identity.bio}</p>}
      <div className="space-y-10 text-left">
        <SectionProjects projects={data.projects} />
        <SectionSkills skills={data.skills?.skills} />
        <SectionExperiences experiences={data.skills?.experiences} />
        <SectionContact contact={data.contact} />
      </div>
    </div>
  );
}

function CreativeTemplate({ data }: { data: WizardData }) {
  return (
    <div className="mx-auto max-w-4xl space-y-10 px-6 py-12">
      <div className="grid gap-8 md:grid-cols-2">
        <div>
          {data.identity?.photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={data.identity.photoUrl} alt="" className="aspect-square w-full max-w-sm rounded-2xl object-cover" />
          ) : (
            <div className="flex aspect-square w-full max-w-sm items-center justify-center rounded-2xl bg-muted text-muted-foreground">Photo</div>
          )}
        </div>
        <div className="flex flex-col justify-center space-y-4">
          <h1 className="text-4xl font-bold tracking-tight">{data.identity?.name ?? "Votre nom"}</h1>
          <p className="text-xl text-primary">{data.identity?.title ?? "Titre professionnel"}</p>
          {data.identity?.bio && <p className="text-muted-foreground">{data.identity.bio}</p>}
        </div>
      </div>
      <SectionProjects projects={data.projects} />
      <SectionSkills skills={data.skills?.skills} />
      <SectionExperiences experiences={data.skills?.experiences} />
      <SectionContact contact={data.contact} />
    </div>
  );
}

function GalleryTemplate({ data }: { data: WizardData }) {
  return (
    <div className="mx-auto max-w-5xl space-y-10 px-6 py-12">
      <div className="space-y-2 text-center">
        <h1 className="text-4xl font-semibold">{data.identity?.name ?? "Votre nom"}</h1>
        <p className="text-muted-foreground">{data.identity?.title}</p>
        {data.identity?.bio && <p className="mx-auto mt-4 max-w-prose text-sm text-muted-foreground">{data.identity.bio}</p>}
      </div>
      {data.projects?.length ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {data.projects.map((p, i) => (
            <div key={i} className="group relative aspect-4/3 overflow-hidden rounded-lg bg-muted">
              {p.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.imageUrl} alt={p.title} className="h-full w-full object-cover transition-transform group-hover:scale-105" />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-muted-foreground">{p.title}</div>
              )}
              <div className="absolute inset-0 flex items-end bg-linear-to-t from-black/60 to-transparent p-3 opacity-0 transition-opacity group-hover:opacity-100">
                <div>
                  <p className="text-sm font-medium text-white">{p.title}</p>
                  {p.link && (
                    <a href={p.link} target="_blank" rel="noopener noreferrer" className="text-xs text-white/80 hover:text-white">
                      Voir →
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : null}
      <SectionSkills skills={data.skills?.skills} />
      <SectionContact contact={data.contact} />
    </div>
  );
}

function CorporateTemplate({ data }: { data: WizardData }) {
  return (
    <div className="mx-auto max-w-3xl space-y-8 border-l-4 border-primary px-8 py-12">
      <header className="space-y-1">
        <h1 className="text-3xl font-semibold">{data.identity?.name ?? "Votre nom"}</h1>
        <p className="text-muted-foreground">{data.identity?.title}</p>
      </header>
      {data.identity?.bio && <p className="max-w-prose text-sm leading-relaxed">{data.identity.bio}</p>}
      <SectionExperiences experiences={data.skills?.experiences} />
      <SectionSkills skills={data.skills?.skills} />
      <SectionProjects projects={data.projects} />
      <SectionContact contact={data.contact} />
    </div>
  );
}

function BoldTemplate({ data }: { data: WizardData }) {
  return (
    <div className="mx-auto max-w-4xl space-y-12 px-6 py-12">
      <div className="rounded-2xl bg-primary/5 p-10 space-y-4">
        <h1 className="text-5xl font-black tracking-tight text-primary">{data.identity?.name ?? "Votre nom"}</h1>
        <p className="text-2xl font-medium">{data.identity?.title ?? "Titre professionnel"}</p>
        {data.identity?.bio && <p className="max-w-2xl text-lg text-muted-foreground">{data.identity.bio}</p>}
      </div>
      {data.skills?.skills?.length ? (
        <div className="flex flex-wrap gap-2">
          {data.skills.skills.map((s, i) => (
            <span key={i} className="rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground">
              {s}
            </span>
          ))}
        </div>
      ) : null}
      <SectionProjects projects={data.projects} />
      <SectionExperiences experiences={data.skills?.experiences} />
      <SectionContact contact={data.contact} />
    </div>
  );
}

function CustomTemplate({
  data,
  htmlBody,
  cssStyles,
}: {
  data: WizardData;
  htmlBody: string;
  cssStyles: string;
}) {
  const rendered = useMemo(() => {
    try {
      const hbsData = {
        identity: data.identity ?? {},
        projects: data.projects ?? [],
        skills: data.skills?.skills ?? [],
        experiences: data.skills?.experiences ?? [],
        contact: data.contact ?? {},
      };
      const compiled = Handlebars.compile(htmlBody);
      return compiled(hbsData);
    } catch {
      return "<p style='color:red;padding:2rem;'>Erreur dans le template</p>";
    }
  }, [data, htmlBody]);

  return (
    <>
      {cssStyles && <style dangerouslySetInnerHTML={{ __html: cssStyles }} />}
      <div dangerouslySetInnerHTML={{ __html: rendered }} />
    </>
  );
}

export function TemplateRenderer({
  templateName,
  data,
  isBuiltin = true,
  htmlBody,
  cssStyles,
}: Props) {
  if (!isBuiltin && htmlBody) {
    return (
      <CustomTemplate
        data={data}
        htmlBody={htmlBody}
        cssStyles={cssStyles ?? ""}
      />
    );
  }

  const normalized = templateName.toLowerCase();

  if (normalized.includes("creative")) return <CreativeTemplate data={data} />;
  if (normalized.includes("gallery")) return <GalleryTemplate data={data} />;
  if (normalized.includes("corporate")) return <CorporateTemplate data={data} />;
  if (normalized.includes("bold")) return <BoldTemplate data={data} />;
  return <MinimalTemplate data={data} />;
}
