// ── Tile configuration types ────────────────────────────────────────

export type TextTileConfig = {
  html: string;
};

export type ImageTileConfig = {
  url: string;
  alt: string;
  caption: string;
};

export type GalleryTileConfig = {
  images: Array<{ url: string; alt: string }>;
  columns: 2 | 3 | 4;
};

export type ProjectTileConfig = {
  title: string;
  description: string;
  imageUrl: string;
  link: string;
  tags: string[];
};

export type SkillsTileConfig = {
  style: "tags" | "bars";
  items: Array<{ name: string; level: number }>;
};

export type TimelineTileConfig = {
  entries: Array<{
    title: string;
    company: string;
    dates: string;
    description: string;
  }>;
};

export type ContactTileConfig = {
  email: string;
  linkedin: string;
  github: string;
  twitter: string;
  website: string;
};

export type SeparatorTileConfig = {
  style: "line" | "space" | "dots";
  height: number;
};

// ── New tile configuration types ────────────────────────────────────

export type HeroTileConfig = {
  photoUrl: string;
  photoShape: "circle" | "square";
  name: string;
  title: string;
  subtitle: string;
  bio: string;
  alignment: "center" | "left";
  backgroundStyle: "gradient" | "solid" | "image";
  backgroundValue: string;
  ctaButtons: Array<{ text: string; url: string }>;
};

export type NavbarTileConfig = {
  logoText: string;
  logoUrl: string;
  links: Array<{ label: string; url: string }>;
  style: "transparent" | "solid" | "floating";
};

export type FooterTileConfig = {
  copyright: string;
  links: Array<{ label: string; url: string }>;
  socials: Array<{ platform: string; url: string }>;
  style: "minimal" | "centered" | "columns";
};

export type StatsTileConfig = {
  items: Array<{ value: string; label: string }>;
  layout: "row" | "grid";
  style: "cards" | "inline" | "highlight";
};

export type TestimonialTileConfig = {
  items: Array<{
    text: string;
    author: string;
    role: string;
    photoUrl: string;
  }>;
  style: "cards" | "simple";
};

export type CTATileConfig = {
  title: string;
  description: string;
  primaryButton: { text: string; url: string };
  secondaryButton: { text: string; url: string };
  backgroundStyle: "primary" | "gradient" | "muted";
};

export type VideoTileConfig = {
  url: string;
  title: string;
  aspectRatio: "16:9" | "4:3";
};

export type QuoteTileConfig = {
  text: string;
  author: string;
  source: string;
  style: "bordered" | "large" | "highlighted";
};

// ── Tile type enum ──────────────────────────────────────────────────

export const TILE_TYPES = [
  "hero",
  "navbar",
  "footer",
  "text",
  "image",
  "gallery",
  "video",
  "quote",
  "project",
  "skills",
  "timeline",
  "stats",
  "testimonial",
  "contact",
  "cta",
  "separator",
] as const;

export type TileType = (typeof TILE_TYPES)[number];

// ── Config map ──────────────────────────────────────────────────────

export type TileConfigMap = {
  text: TextTileConfig;
  image: ImageTileConfig;
  gallery: GalleryTileConfig;
  project: ProjectTileConfig;
  skills: SkillsTileConfig;
  timeline: TimelineTileConfig;
  contact: ContactTileConfig;
  separator: SeparatorTileConfig;
  hero: HeroTileConfig;
  navbar: NavbarTileConfig;
  footer: FooterTileConfig;
  stats: StatsTileConfig;
  testimonial: TestimonialTileConfig;
  cta: CTATileConfig;
  video: VideoTileConfig;
  quote: QuoteTileConfig;
};

// ── Editor tile (discriminated union) ───────────────────────────────

export type EditorTile<T extends TileType = TileType> = {
  id: string;
  type: T;
  config: TileConfigMap[T];
};

// ── Default configs ─────────────────────────────────────────────────

export const DEFAULT_TILE_CONFIGS: { [K in TileType]: TileConfigMap[K] } = {
  text: { html: "<p>Votre texte ici…</p>" },
  image: { url: "", alt: "", caption: "" },
  gallery: { images: [], columns: 3 },
  project: { title: "", description: "", imageUrl: "", link: "", tags: [] },
  skills: { style: "tags", items: [] },
  timeline: { entries: [] },
  contact: { email: "", linkedin: "", github: "", twitter: "", website: "" },
  separator: { style: "line", height: 1 },
  hero: {
    photoUrl: "",
    photoShape: "circle",
    name: "Votre nom",
    title: "Votre titre",
    subtitle: "",
    bio: "",
    alignment: "center",
    backgroundStyle: "gradient",
    backgroundValue: "",
    ctaButtons: [],
  },
  navbar: {
    logoText: "Mon Portfolio",
    logoUrl: "",
    links: [],
    style: "solid",
  },
  footer: {
    copyright: `© ${new Date().getFullYear()} Mon Portfolio`,
    links: [],
    socials: [],
    style: "centered",
  },
  stats: {
    items: [],
    layout: "row",
    style: "cards",
  },
  testimonial: {
    items: [],
    style: "cards",
  },
  cta: {
    title: "Prêt à collaborer ?",
    description: "",
    primaryButton: { text: "Me contacter", url: "" },
    secondaryButton: { text: "", url: "" },
    backgroundStyle: "primary",
  },
  video: {
    url: "",
    title: "",
    aspectRatio: "16:9",
  },
  quote: {
    text: "",
    author: "",
    source: "",
    style: "bordered",
  },
};

// ── Tile labels ─────────────────────────────────────────────────────

export const TILE_LABELS: Record<TileType, string> = {
  hero: "Hero",
  navbar: "Navbar",
  footer: "Footer",
  text: "Texte",
  image: "Image",
  gallery: "Galerie",
  video: "Vidéo",
  quote: "Citation",
  project: "Projet",
  skills: "Compétences",
  timeline: "Timeline",
  stats: "Statistiques",
  testimonial: "Témoignages",
  contact: "Contact",
  cta: "Call-to-Action",
  separator: "Séparateur",
};

// ── Tile categories (sidebar) ───────────────────────────────────────

export const TILE_CATEGORIES: Array<{
  label: string;
  types: TileType[];
}> = [
  { label: "Structure", types: ["hero", "navbar", "footer", "separator"] },
  { label: "Contenu", types: ["text", "image", "gallery", "video", "quote"] },
  { label: "Vitrine", types: ["project", "skills", "timeline", "stats", "testimonial"] },
  { label: "Interaction", types: ["contact", "cta"] },
];

// ── Editor theme ────────────────────────────────────────────────────

export type EditorTheme = {
  primaryColor: string;
  backgroundColor: string;
  textColor: string;
  fontBody: string;
  fontHeading: string;
  spacing: "compact" | "normal" | "large";
  borderRadius: "none" | "small" | "medium" | "large";
};

export const DEFAULT_EDITOR_THEME: EditorTheme = {
  primaryColor: "#22c55e",
  backgroundColor: "#0a0a0a",
  textColor: "#ffffff",
  fontBody: "system-ui, sans-serif",
  fontHeading: "system-ui, sans-serif",
  spacing: "normal",
  borderRadius: "medium",
};

// ── Editor state ────────────────────────────────────────────────────

export type EditorState = {
  tiles: EditorTile[];
  selectedTileId: string | null;
  history: EditorTile[][];
  historyIndex: number;
  isDirty: boolean;
  isSaving: boolean;
  theme: EditorTheme;
  previewMode: boolean;
  viewport: "desktop" | "tablet" | "mobile";
  themePanelOpen: boolean;
};

// ── Editor actions (reducer) ────────────────────────────────────────

export type EditorAction =
  | { type: "ADD_TILE"; tileType: TileType; atIndex?: number }
  | { type: "REMOVE_TILE"; tileId: string }
  | { type: "DUPLICATE_TILE"; tileId: string }
  | { type: "UPDATE_TILE"; tileId: string; config: Partial<TileConfigMap[TileType]> }
  | { type: "REORDER_TILES"; activeId: string; overId: string }
  | { type: "SELECT_TILE"; tileId: string | null }
  | { type: "SET_TILES"; tiles: EditorTile[] }
  | { type: "UNDO" }
  | { type: "REDO" }
  | { type: "MARK_SAVING" }
  | { type: "MARK_SAVED" }
  | { type: "MARK_DIRTY" }
  | { type: "UPDATE_THEME"; theme: Partial<EditorTheme> }
  | { type: "SET_THEME"; theme: EditorTheme }
  | { type: "TOGGLE_PREVIEW" }
  | { type: "SET_VIEWPORT"; viewport: "desktop" | "tablet" | "mobile" }
  | { type: "TOGGLE_THEME_PANEL" };
