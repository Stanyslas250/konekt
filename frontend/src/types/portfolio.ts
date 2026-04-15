import type { PortfolioData } from "@/types/wizard";

export type Portfolio = {
  id: string;
  user_id: string;
  title: string;
  mode: "template" | "editor";
  data: PortfolioData & Record<string, unknown>;
  is_active: boolean;
  share_uuid: string | null;
  share_url: string | null;
};

export type Template = {
  id: string;
  name: string;
  category: string;
  thumbnail_url: string | null;
  is_premium: boolean;
  is_builtin?: boolean;
  html_body?: string | null;
  css_styles?: string | null;
};

export type PublishResult = {
  share_uuid: string;
  share_url: string;
  is_permanent: boolean;
  expires_at: string | null;
};

export type SharedPortfolio = {
  title: string;
  mode: string;
  data: PortfolioData & Record<string, unknown>;
  template_name: string | null;
  is_builtin: boolean;
  html_body: string | null;
  css_styles: string | null;
};

export type Quota = {
  plan: string;
  pdf_exports_used: number;
  pdf_exports_limit: number | null;
  pdf_can_export: boolean;
  share_is_permanent: boolean;
};
