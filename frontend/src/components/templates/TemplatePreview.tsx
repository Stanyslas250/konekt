"use client";

import Handlebars from "handlebars";
import { useEffect, useMemo, useRef } from "react";

import { TemplateRenderer } from "@/components/templates/TemplateRenderer";
import type { WizardData } from "@/types/wizard";
import { cn } from "@/lib/utils";

type Props = {
  templateName: string;
  data: WizardData;
  title?: string;
  isBuiltin?: boolean;
  htmlBody?: string | null;
  cssStyles?: string | null;
  /** Facteur d'échelle visuelle (ex. 0.45). */
  scale?: number;
  /** Hauteur visible du cadre (px). */
  height?: number;
  className?: string;
};

/**
 * Miniature fidèle du rendu public : réutilise `TemplateRenderer` (même logique que /p et PDF).
 * Les templates custom (non-builtin) sont rendus dans un iframe isolé pour éviter
 * que leur CSS ne fuite sur la page parente (dashboard, wizard…).
 */
export function TemplatePreview({
  templateName,
  data,
  title = "",
  isBuiltin = true,
  htmlBody,
  cssStyles,
  scale = 0.45,
  height = 500,
  className,
}: Props) {
  const invPct = 100 / scale;
  const useIframe = !isBuiltin && !!htmlBody;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-lg border border-border bg-background",
        className,
      )}
      style={{ height }}
    >
      {useIframe ? (
        <IsolatedCustomPreview
          htmlBody={htmlBody!}
          cssStyles={cssStyles ?? ""}
          data={data}
          scale={scale}
          invPct={invPct}
        />
      ) : (
        <div
          className="absolute left-0 top-0 origin-top-left"
          style={{
            transform: `scale(${scale})`,
            width: `${invPct}%`,
          }}
        >
          <TemplateRenderer
            templateName={templateName}
            data={data}
            title={title}
            isBuiltin={isBuiltin}
            htmlBody={htmlBody ?? undefined}
            cssStyles={cssStyles ?? undefined}
          />
        </div>
      )}
    </div>
  );
}

/**
 * Rend un template custom (Handlebars + CSS) dans un iframe totalement isolé
 * pour empêcher le CSS du template d'affecter la page parente.
 */
function IsolatedCustomPreview({
  htmlBody,
  cssStyles,
  data,
  scale,
  invPct,
}: {
  htmlBody: string;
  cssStyles: string;
  data: WizardData;
  scale: number;
  invPct: number;
}) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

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
${cssStyles}
</style>
</head>
<body>${rendered}</body>
</html>`);
    doc.close();
  }, [rendered, cssStyles]);

  return (
    <iframe
      ref={iframeRef}
      className="absolute left-0 top-0 origin-top-left border-0"
      style={{
        transform: `scale(${scale})`,
        width: `${invPct}%`,
        height: `${invPct}%`,
      }}
      title="Aperçu du template"
    />
  );
}
