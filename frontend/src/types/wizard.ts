export type WizardData = {
  identity?: {
    name?: string;
    title?: string;
    photoUrl?: string;
    bio?: string;
  };
  projects?: Array<{
    title: string;
    description?: string;
    imageUrl?: string;
    link?: string;
  }>;
  skills?: {
    skills?: string[];
    experiences?: Array<{
      title: string;
      company?: string;
      dates?: string;
      description?: string;
    }>;
  };
  contact?: {
    email?: string;
    linkedin?: string;
    github?: string;
    twitter?: string;
  };
  languages?: Array<{
    name: string;
    level?: string;
  }>;
  certificates?: Array<{
    title: string;
    issuer?: string;
    date?: string;
    url?: string;
  }>;
};

export type PortfolioData = {
  templateId?: string;
  wizard?: WizardData;
};
