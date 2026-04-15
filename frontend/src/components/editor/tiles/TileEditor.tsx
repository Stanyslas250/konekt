"use client";

import type {
  EditorAction,
  EditorTile,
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
} from "@/types/editor";
import { TextTileEditor } from "./TextTileEditor";
import { ImageTileEditor } from "./ImageTileEditor";
import { GalleryTileEditor } from "./GalleryTileEditor";
import { ProjectTileEditor } from "./ProjectTileEditor";
import { SkillsTileEditor } from "./SkillsTileEditor";
import { TimelineTileEditor } from "./TimelineTileEditor";
import { ContactTileEditor } from "./ContactTileEditor";
import { SeparatorTileEditor } from "./SeparatorTileEditor";
import { HeroTileEditor } from "./HeroTileEditor";
import { NavbarTileEditor } from "./NavbarTileEditor";
import { FooterTileEditor } from "./FooterTileEditor";
import { StatsTileEditor } from "./StatsTileEditor";
import { TestimonialTileEditor } from "./TestimonialTileEditor";
import { CTATileEditor } from "./CTATileEditor";
import { VideoTileEditor } from "./VideoTileEditor";
import { QuoteTileEditor } from "./QuoteTileEditor";

type Props = {
  tile: EditorTile;
  dispatch: React.Dispatch<EditorAction>;
};

export function TileEditor({ tile, dispatch }: Props) {
  const update = (config: Record<string, unknown>) =>
    dispatch({ type: "UPDATE_TILE", tileId: tile.id, config });

  switch (tile.type) {
    case "text":
      return <TextTileEditor config={tile.config as TextTileConfig} onUpdate={update} />;
    case "image":
      return <ImageTileEditor config={tile.config as ImageTileConfig} onUpdate={update} />;
    case "gallery":
      return <GalleryTileEditor config={tile.config as GalleryTileConfig} onUpdate={update} />;
    case "project":
      return <ProjectTileEditor config={tile.config as ProjectTileConfig} onUpdate={update} />;
    case "skills":
      return <SkillsTileEditor config={tile.config as SkillsTileConfig} onUpdate={update} />;
    case "timeline":
      return <TimelineTileEditor config={tile.config as TimelineTileConfig} onUpdate={update} />;
    case "contact":
      return <ContactTileEditor config={tile.config as ContactTileConfig} onUpdate={update} />;
    case "separator":
      return <SeparatorTileEditor config={tile.config as SeparatorTileConfig} onUpdate={update} />;
    case "hero":
      return <HeroTileEditor config={tile.config as HeroTileConfig} onUpdate={update} />;
    case "navbar":
      return <NavbarTileEditor config={tile.config as NavbarTileConfig} onUpdate={update} />;
    case "footer":
      return <FooterTileEditor config={tile.config as FooterTileConfig} onUpdate={update} />;
    case "stats":
      return <StatsTileEditor config={tile.config as StatsTileConfig} onUpdate={update} />;
    case "testimonial":
      return <TestimonialTileEditor config={tile.config as TestimonialTileConfig} onUpdate={update} />;
    case "cta":
      return <CTATileEditor config={tile.config as CTATileConfig} onUpdate={update} />;
    case "video":
      return <VideoTileEditor config={tile.config as VideoTileConfig} onUpdate={update} />;
    case "quote":
      return <QuoteTileEditor config={tile.config as QuoteTileConfig} onUpdate={update} />;
    default:
      return <p className="text-sm text-muted-foreground">Tuile inconnue</p>;
  }
}
