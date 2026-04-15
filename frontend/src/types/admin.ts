export type AdminTemplate = {
  id: string;
  name: string;
  category: string;
  thumbnail_url: string | null;
  is_premium: boolean;
  is_builtin: boolean;
  html_body: string | null;
  css_styles: string | null;
};

export type AdminUser = {
  id: string;
  name: string | null;
  email: string;
  role: string;
  plan: string;
  created_at: string;
  portfolio_count: number;
};

export type AdminUserListResponse = {
  items: AdminUser[];
  total: number;
  page: number;
  page_size: number;
};

export type AdminUserPortfolioBrief = {
  id: string;
  title: string;
  mode: string;
  is_active: boolean;
};

export type AdminUserDetail = AdminUser & {
  portfolios: AdminUserPortfolioBrief[];
  pdf_exports_this_month: number;
};

export type CmsPage = {
  id: string;
  slug: string;
  title: string;
  content: string | null;
  structured_data: Record<string, unknown> | null;
  meta_description: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};
