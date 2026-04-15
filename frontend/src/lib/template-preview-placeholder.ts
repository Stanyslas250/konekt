import type { WizardData } from "@/types/wizard";

/** Données factices pour les miniatures (cohérent avec le rendu public). */
export const TEMPLATE_PREVIEW_PLACEHOLDER: WizardData = {
  identity: {
    name: "Aperçu",
    title: "Titre professionnel",
    bio: "Extrait du modèle choisi.",
    photoUrl: "",
  },
  projects: [
    {
      title: "Projet",
      description: "Description",
      imageUrl: "",
      link: "",
    },
  ],
  skills: {
    skills: ["Compétence"],
    experiences: [
      {
        title: "Poste",
        company: "Entreprise",
        dates: "20xx",
        description: "",
      },
    ],
  },
  contact: { email: "contact@example.com" },
};
