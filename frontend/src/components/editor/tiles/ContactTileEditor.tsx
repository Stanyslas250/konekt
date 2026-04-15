"use client";

import { Mail, Linkedin, Github, Twitter, Globe } from "lucide-react";

import type { ContactTileConfig } from "@/types/editor";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Props = {
  config: ContactTileConfig;
  onUpdate: (config: Partial<ContactTileConfig>) => void;
};

const FIELDS: Array<{
  key: keyof ContactTileConfig;
  label: string;
  icon: typeof Mail;
  placeholder: string;
}> = [
  { key: "email", label: "Email", icon: Mail, placeholder: "vous@exemple.com" },
  { key: "linkedin", label: "LinkedIn", icon: Linkedin, placeholder: "https://linkedin.com/in/…" },
  { key: "github", label: "GitHub", icon: Github, placeholder: "https://github.com/…" },
  { key: "twitter", label: "Twitter / X", icon: Twitter, placeholder: "https://x.com/…" },
  { key: "website", label: "Site web", icon: Globe, placeholder: "https://…" },
];

export function ContactTileEditor({ config, onUpdate }: Props) {
  return (
    <div className="space-y-3">
      {FIELDS.map(({ key, label, icon: Icon, placeholder }) => (
        <div key={key} className="space-y-1">
          <Label className="flex items-center gap-1.5 text-xs">
            <Icon className="h-3 w-3 text-muted-foreground" />
            {label}
          </Label>
          <Input
            value={config[key]}
            onChange={(e) => onUpdate({ [key]: e.target.value })}
            placeholder={placeholder}
            className="h-8 text-sm"
          />
        </div>
      ))}
    </div>
  );
}
