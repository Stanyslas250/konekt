"use client";

import type { EditorTile } from "@/types/editor";
import type {
  TextTileConfig,
  ImageTileConfig,
  GalleryTileConfig,
  ProjectTileConfig,
  SkillsTileConfig,
  TimelineTileConfig,
  ContactTileConfig,
  SeparatorTileConfig,
  HeroTileConfig,
  NavbarTileConfig,
  FooterTileConfig,
  StatsTileConfig,
  TestimonialTileConfig,
  CTATileConfig,
  VideoTileConfig,
  QuoteTileConfig,
  EditorTheme,
} from "@/types/editor";
import { DEFAULT_EDITOR_THEME } from "@/types/editor";

// ── Existing read-only tile renderers ───────────────────────────────

function TextTileView({ config }: { config: TextTileConfig }) {
  return (
    <div
      className="prose prose-sm dark:prose-invert max-w-none"
      dangerouslySetInnerHTML={{ __html: config.html }}
    />
  );
}

function ImageTileView({ config }: { config: ImageTileConfig }) {
  if (!config.url) return null;
  return (
    <figure className="space-y-2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={config.url}
        alt={config.alt}
        className="w-full rounded-lg object-cover"
        loading="lazy"
      />
      {config.caption && (
        <figcaption className="text-center text-sm text-muted-foreground">
          {config.caption}
        </figcaption>
      )}
    </figure>
  );
}

function GalleryTileView({ config }: { config: GalleryTileConfig }) {
  if (!config.images.length) return null;
  return (
    <div
      className="grid gap-2"
      style={{ gridTemplateColumns: `repeat(${config.columns}, 1fr)` }}
    >
      {config.images.map((img, i) => (
        <div key={i} className="aspect-square overflow-hidden rounded-lg bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={img.url}
            alt={img.alt}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        </div>
      ))}
    </div>
  );
}

function ProjectTileView({ config }: { config: ProjectTileConfig }) {
  if (!config.title) return null;
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      {config.imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={config.imageUrl}
          alt={config.title}
          className="aspect-video w-full object-cover"
          loading="lazy"
        />
      )}
      <div className="space-y-2 p-4">
        <h3 className="text-lg font-semibold">{config.title}</h3>
        {config.description && (
          <p className="text-sm text-muted-foreground">{config.description}</p>
        )}
        {config.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {config.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
        {config.link && (
          <a
            href={config.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-sm text-primary hover:underline"
          >
            Voir le projet →
          </a>
        )}
      </div>
    </div>
  );
}

function SkillsTileView({ config }: { config: SkillsTileConfig }) {
  if (!config.items.length) return null;
  if (config.style === "bars") {
    return (
      <div className="space-y-3">
        {config.items.map((item, i) => (
          <div key={i} className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span>{item.name}</span>
              <span className="text-xs text-muted-foreground">{item.level}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${item.level}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="flex flex-wrap gap-2">
      {config.items.map((item, i) => (
        <span
          key={i}
          className="rounded-full border border-border bg-muted px-3 py-1 text-sm"
        >
          {item.name}
        </span>
      ))}
    </div>
  );
}

function TimelineTileView({ config }: { config: TimelineTileConfig }) {
  if (!config.entries.length) return null;
  return (
    <div className="space-y-4 border-l-2 border-border pl-4">
      {config.entries.map((entry, i) => (
        <div key={i} className="space-y-1">
          <h4 className="font-medium">{entry.title}</h4>
          <p className="text-sm text-muted-foreground">
            {entry.company && <span>{entry.company}</span>}
            {entry.dates && <span> · {entry.dates}</span>}
          </p>
          {entry.description && <p className="text-sm">{entry.description}</p>}
        </div>
      ))}
    </div>
  );
}

function ContactTileView({ config }: { config: ContactTileConfig }) {
  const links = [
    config.email && { label: "Email", href: `mailto:${config.email}`, text: config.email },
    config.linkedin && { label: "LinkedIn", href: config.linkedin, text: "LinkedIn" },
    config.github && { label: "GitHub", href: config.github, text: "GitHub" },
    config.twitter && { label: "Twitter", href: config.twitter, text: "Twitter / X" },
    config.website && { label: "Site web", href: config.website, text: "Site web" },
  ].filter(Boolean) as { label: string; href: string; text: string }[];

  if (!links.length) return null;
  return (
    <div className="flex flex-wrap gap-4">
      {links.map((l) => (
        <a
          key={l.label}
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-primary hover:underline"
        >
          {l.text}
        </a>
      ))}
    </div>
  );
}

function SeparatorTileView({ config }: { config: SeparatorTileConfig }) {
  if (config.style === "line") {
    return <hr className="border-border" style={{ marginBlock: config.height }} />;
  }
  if (config.style === "dots") {
    return (
      <div className="flex items-center justify-center gap-2" style={{ height: config.height }}>
        <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground" />
        <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground" />
        <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground" />
      </div>
    );
  }
  return <div style={{ height: config.height }} />;
}

// ── New read-only tile renderers ────────────────────────────────────

function HeroTileView({ config }: { config: HeroTileConfig }) {
  const bgClass =
    config.backgroundStyle === "gradient"
      ? "bg-gradient-to-br from-primary/20 via-background to-primary/5"
      : config.backgroundStyle === "solid"
        ? "bg-primary/10"
        : "";

  const bgImage =
    config.backgroundStyle === "image" && config.backgroundValue
      ? { backgroundImage: `url(${config.backgroundValue})`, backgroundSize: "cover", backgroundPosition: "center" }
      : {};

  return (
    <div
      className={`relative overflow-hidden rounded-2xl px-8 py-16 ${bgClass} ${config.alignment === "center" ? "text-center" : "text-left"}`}
      style={bgImage}
    >
      {config.backgroundStyle === "image" && config.backgroundValue && (
        <div className="absolute inset-0 bg-background/70" />
      )}
      <div className={`relative z-10 space-y-4 ${config.alignment === "center" ? "mx-auto max-w-2xl" : "max-w-2xl"}`}>
        {config.photoUrl && (
          <div className={config.alignment === "center" ? "flex justify-center" : ""}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={config.photoUrl}
              alt={config.name}
              className={`h-28 w-28 object-cover ${config.photoShape === "circle" ? "rounded-full" : "rounded-xl"}`}
            />
          </div>
        )}
        {config.name && <h1 className="text-4xl font-bold tracking-tight">{config.name}</h1>}
        {config.title && <p className="text-xl text-primary font-medium">{config.title}</p>}
        {config.subtitle && <p className="text-lg text-muted-foreground">{config.subtitle}</p>}
        {config.bio && <p className="text-muted-foreground">{config.bio}</p>}
        {config.ctaButtons.length > 0 && (
          <div className={`flex gap-3 pt-2 ${config.alignment === "center" ? "justify-center" : ""}`}>
            {config.ctaButtons.map((btn, i) => (
              <a
                key={i}
                href={btn.url || "#"}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center rounded-lg px-6 py-2.5 text-sm font-medium transition-colors ${
                  i === 0
                    ? "bg-primary text-primary-foreground hover:bg-primary/90"
                    : "border border-border bg-background hover:bg-muted"
                }`}
              >
                {btn.text || "Bouton"}
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function NavbarTileView({ config }: { config: NavbarTileConfig }) {
  const styleClass =
    config.style === "floating"
      ? "mx-4 mt-4 rounded-full border border-border/50 bg-background/80 px-6 py-3 shadow-lg backdrop-blur-md"
      : config.style === "transparent"
        ? "bg-transparent px-6 py-4"
        : "border-b border-border bg-card px-6 py-4";

  return (
    <nav className={`flex items-center justify-between ${styleClass}`}>
      <div className="flex items-center gap-2">
        {config.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={config.logoUrl} alt="Logo" className="h-8 object-contain" />
        ) : (
          <span className="text-lg font-bold">{config.logoText}</span>
        )}
      </div>
      {config.links.length > 0 && (
        <div className="flex items-center gap-6">
          {config.links.map((link, i) => (
            <a
              key={i}
              href={link.url || "#"}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </a>
          ))}
        </div>
      )}
    </nav>
  );
}

function FooterTileView({ config }: { config: FooterTileConfig }) {
  if (config.style === "columns") {
    return (
      <footer className="border-t border-border bg-card px-6 py-10">
        <div className="mx-auto grid max-w-4xl gap-8 md:grid-cols-3">
          <div>
            <p className="text-sm text-muted-foreground">{config.copyright}</p>
          </div>
          {config.links.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Liens</h4>
              {config.links.map((link, i) => (
                <a key={i} href={link.url} className="block text-sm hover:text-primary">{link.label}</a>
              ))}
            </div>
          )}
          {config.socials.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Réseaux</h4>
              {config.socials.map((s, i) => (
                <a key={i} href={s.url} target="_blank" rel="noopener noreferrer" className="block text-sm capitalize hover:text-primary">
                  {s.platform}
                </a>
              ))}
            </div>
          )}
        </div>
      </footer>
    );
  }

  return (
    <footer className={`border-t border-border px-6 py-8 ${config.style === "centered" ? "text-center" : ""}`}>
      <div className="mx-auto max-w-4xl space-y-4">
        {config.socials.length > 0 && (
          <div className={`flex gap-4 ${config.style === "centered" ? "justify-center" : ""}`}>
            {config.socials.map((s, i) => (
              <a key={i} href={s.url} target="_blank" rel="noopener noreferrer" className="text-sm capitalize text-muted-foreground hover:text-primary">
                {s.platform}
              </a>
            ))}
          </div>
        )}
        {config.links.length > 0 && (
          <div className={`flex gap-4 ${config.style === "centered" ? "justify-center" : ""}`}>
            {config.links.map((link, i) => (
              <a key={i} href={link.url} className="text-sm text-muted-foreground hover:text-primary">{link.label}</a>
            ))}
          </div>
        )}
        <p className="text-xs text-muted-foreground">{config.copyright}</p>
      </div>
    </footer>
  );
}

function StatsTileView({ config }: { config: StatsTileConfig }) {
  if (!config.items.length) return null;

  if (config.style === "highlight") {
    return (
      <div className={`${config.layout === "grid" ? "grid grid-cols-2 gap-4 md:grid-cols-4" : "flex flex-wrap justify-center gap-8"}`}>
        {config.items.map((item, i) => (
          <div key={i} className="text-center">
            <p className="text-4xl font-black text-primary">{item.value}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.label}</p>
          </div>
        ))}
      </div>
    );
  }

  if (config.style === "inline") {
    return (
      <div className={`${config.layout === "grid" ? "grid grid-cols-2 gap-4 md:grid-cols-4" : "flex flex-wrap justify-center gap-8"}`}>
        {config.items.map((item, i) => (
          <div key={i} className="text-center">
            <p className="text-2xl font-bold">{item.value}</p>
            <p className="text-xs text-muted-foreground">{item.label}</p>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={`${config.layout === "grid" ? "grid grid-cols-2 gap-4 md:grid-cols-4" : "flex flex-wrap justify-center gap-4"}`}>
      {config.items.map((item, i) => (
        <div key={i} className="rounded-xl border border-border bg-card p-6 text-center">
          <p className="text-3xl font-bold text-primary">{item.value}</p>
          <p className="mt-1 text-sm text-muted-foreground">{item.label}</p>
        </div>
      ))}
    </div>
  );
}

function TestimonialTileView({ config }: { config: TestimonialTileConfig }) {
  if (!config.items.length) return null;

  if (config.style === "simple") {
    return (
      <div className="space-y-6">
        {config.items.map((item, i) => (
          <div key={i} className="space-y-2">
            <p className="text-sm italic">&ldquo;{item.text}&rdquo;</p>
            <div className="flex items-center gap-2">
              {item.photoUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.photoUrl} alt={item.author} className="h-8 w-8 rounded-full object-cover" />
              )}
              <div>
                <p className="text-sm font-medium">{item.author}</p>
                {item.role && <p className="text-xs text-muted-foreground">{item.role}</p>}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {config.items.map((item, i) => (
        <div key={i} className="rounded-xl border border-border bg-card p-6 space-y-4">
          <p className="text-sm italic leading-relaxed">&ldquo;{item.text}&rdquo;</p>
          <div className="flex items-center gap-3">
            {item.photoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.photoUrl} alt={item.author} className="h-10 w-10 rounded-full object-cover" />
            )}
            <div>
              <p className="text-sm font-semibold">{item.author}</p>
              {item.role && <p className="text-xs text-muted-foreground">{item.role}</p>}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function CTATileView({ config }: { config: CTATileConfig }) {
  const bgClass =
    config.backgroundStyle === "primary"
      ? "bg-primary text-primary-foreground"
      : config.backgroundStyle === "gradient"
        ? "bg-gradient-to-r from-primary to-primary/60 text-primary-foreground"
        : "bg-muted text-foreground";

  return (
    <div className={`rounded-2xl px-8 py-12 text-center ${bgClass}`}>
      {config.title && <h2 className="text-2xl font-bold">{config.title}</h2>}
      {config.description && (
        <p className={`mx-auto mt-2 max-w-lg text-sm ${config.backgroundStyle === "muted" ? "text-muted-foreground" : "opacity-90"}`}>
          {config.description}
        </p>
      )}
      <div className="mt-6 flex justify-center gap-3">
        {config.primaryButton.text && (
          <a
            href={config.primaryButton.url || "#"}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex rounded-lg px-6 py-2.5 text-sm font-medium transition-colors ${
              config.backgroundStyle === "muted"
                ? "bg-primary text-primary-foreground hover:bg-primary/90"
                : "bg-background text-foreground hover:bg-background/90"
            }`}
          >
            {config.primaryButton.text}
          </a>
        )}
        {config.secondaryButton.text && (
          <a
            href={config.secondaryButton.url || "#"}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex rounded-lg border px-6 py-2.5 text-sm font-medium transition-colors ${
              config.backgroundStyle === "muted"
                ? "border-border hover:bg-background"
                : "border-current/30 hover:bg-white/10"
            }`}
          >
            {config.secondaryButton.text}
          </a>
        )}
      </div>
    </div>
  );
}

function VideoTileView({ config }: { config: VideoTileConfig }) {
  function getEmbedUrl(url: string): string | null {
    try {
      const u = new URL(url);
      if (u.hostname.includes("youtube.com") || u.hostname.includes("youtu.be")) {
        const id = u.hostname.includes("youtu.be")
          ? u.pathname.slice(1)
          : u.searchParams.get("v");
        return id ? `https://www.youtube.com/embed/${id}` : null;
      }
      if (u.hostname.includes("vimeo.com")) {
        const match = u.pathname.match(/\/(\d+)/);
        return match ? `https://player.vimeo.com/video/${match[1]}` : null;
      }
    } catch {
      // invalid URL
    }
    return null;
  }

  const embedUrl = getEmbedUrl(config.url);
  if (!embedUrl) return null;

  return (
    <div className="space-y-2">
      {config.title && <h3 className="text-lg font-semibold">{config.title}</h3>}
      <div
        className="relative w-full overflow-hidden rounded-lg"
        style={{ paddingBottom: config.aspectRatio === "16:9" ? "56.25%" : "75%" }}
      >
        <iframe
          src={embedUrl}
          className="absolute inset-0 h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          title={config.title || "Video"}
        />
      </div>
    </div>
  );
}

function QuoteTileView({ config }: { config: QuoteTileConfig }) {
  if (!config.text) return null;

  if (config.style === "large") {
    return (
      <div className="py-4 text-center">
        <p className="text-2xl font-medium italic leading-relaxed">&ldquo;{config.text}&rdquo;</p>
        {config.author && (
          <p className="mt-4 text-sm text-muted-foreground">
            — {config.author}{config.source ? `, ${config.source}` : ""}
          </p>
        )}
      </div>
    );
  }

  if (config.style === "highlighted") {
    return (
      <div className="rounded-xl bg-primary/10 p-6">
        <p className="text-sm italic leading-relaxed">{config.text}</p>
        {config.author && (
          <p className="mt-3 text-sm font-medium text-primary">
            — {config.author}{config.source ? `, ${config.source}` : ""}
          </p>
        )}
      </div>
    );
  }

  return (
    <blockquote className="border-l-4 border-primary pl-6 py-2">
      <p className="text-sm italic leading-relaxed">{config.text}</p>
      {config.author && (
        <footer className="mt-3 text-xs text-muted-foreground">
          — {config.author}{config.source ? `, ${config.source}` : ""}
        </footer>
      )}
    </blockquote>
  );
}

// ── Tile dispatcher ─────────────────────────────────────────────────

function TileView({ tile }: { tile: EditorTile }) {
  switch (tile.type) {
    case "text":
      return <TextTileView config={tile.config as TextTileConfig} />;
    case "image":
      return <ImageTileView config={tile.config as ImageTileConfig} />;
    case "gallery":
      return <GalleryTileView config={tile.config as GalleryTileConfig} />;
    case "project":
      return <ProjectTileView config={tile.config as ProjectTileConfig} />;
    case "skills":
      return <SkillsTileView config={tile.config as SkillsTileConfig} />;
    case "timeline":
      return <TimelineTileView config={tile.config as TimelineTileConfig} />;
    case "contact":
      return <ContactTileView config={tile.config as ContactTileConfig} />;
    case "separator":
      return <SeparatorTileView config={tile.config as SeparatorTileConfig} />;
    case "hero":
      return <HeroTileView config={tile.config as HeroTileConfig} />;
    case "navbar":
      return <NavbarTileView config={tile.config as NavbarTileConfig} />;
    case "footer":
      return <FooterTileView config={tile.config as FooterTileConfig} />;
    case "stats":
      return <StatsTileView config={tile.config as StatsTileConfig} />;
    case "testimonial":
      return <TestimonialTileView config={tile.config as TestimonialTileConfig} />;
    case "cta":
      return <CTATileView config={tile.config as CTATileConfig} />;
    case "video":
      return <VideoTileView config={tile.config as VideoTileConfig} />;
    case "quote":
      return <QuoteTileView config={tile.config as QuoteTileConfig} />;
    default:
      return null;
  }
}

// ── Main renderer ───────────────────────────────────────────────────

type Props = {
  tiles: EditorTile[];
  theme?: EditorTheme;
};

export function EditorRenderer({ tiles, theme }: Props) {
  const t = theme ?? DEFAULT_EDITOR_THEME;

  if (!tiles.length) {
    return (
      <div className="py-20 text-center text-muted-foreground">
        Ce portfolio est vide.
      </div>
    );
  }

  const spacingClass =
    t.spacing === "compact" ? "space-y-4" : t.spacing === "large" ? "space-y-12" : "space-y-8";

  const radiusClass =
    t.borderRadius === "none"
      ? "[--radius:0]"
      : t.borderRadius === "small"
        ? "[--radius:0.375rem]"
        : t.borderRadius === "large"
          ? "[--radius:1rem]"
          : "[--radius:0.75rem]";

  return (
    <div
      className={`mx-auto max-w-3xl px-6 py-12 ${spacingClass} ${radiusClass}`}
      style={{
        fontFamily: t.fontBody,
        color: t.textColor,
        ["--primary" as string]: t.primaryColor,
      }}
    >
      {tiles.map((tile) => (
        <div key={tile.id}>
          <TileView tile={tile} />
        </div>
      ))}
    </div>
  );
}
