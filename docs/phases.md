# Konekt — Phases de développement (V1)

> Découpage détaillé basé sur le PRD V1.0 — Mars 2026

---

## Phase 0 — Infrastructure & Fondations

**Objectif :** Mettre en place l'environnement de développement, le socle technique et les outils de qualité.

### 0.1 — Initialisation du projet

- [ ] Initialiser le monorepo (structure `frontend/` + `backend/`)
- [ ] Créer le projet Next.js 16 (App Router) dans `frontend/`
- [ ] Créer le projet FastAPI dans `backend/`
- [ ] Configurer TypeScript, ESLint, Prettier (frontend)
- [ ] Configurer Ruff / Black (backend Python)

### 0.2 — Docker & Services

- [ ] Écrire le `docker-compose.yml` avec tous les services :
  - PostgreSQL 16
  - Redis 7
  - Minio (S3)
  - Gotenberg
  - Frontend (Next.js)
  - Backend (FastAPI)
- [ ] Dockerfile pour le frontend (multi-stage build)
- [ ] Dockerfile pour le backend
- [ ] Configurer les volumes persistants (Postgres, Minio)
- [ ] Configurer le réseau interne Docker

### 0.3 — Base de données

- [ ] Choisir et configurer l'ORM (SQLAlchemy + Alembic)
- [ ] Créer la migration initiale avec les 5 entités :
  - `users` (`id`, `email`, `password_hash`, `plan`)
  - `portfolios` (`id`, `user_id`, `title`, `mode`, `data` JSONB, `is_active`)
  - `templates` (`id`, `name`, `category`, `thumbnail_url`, `is_premium`)
  - `share_links` (`id`, `portfolio_id`, `uuid`, `expires_at`)
  - `pdf_exports` (`id`, `portfolio_id`, `file_url`, `month_key`)
- [ ] Ajouter les index nécessaires (user_id, uuid, month_key)
- [ ] Script de seed pour les données de test

### 0.4 — CI/CD (optionnel en V1)

- [ ] GitHub Actions : lint + tests sur chaque PR
- [ ] Build Docker automatisé sur `main`

**Livrables :** Environnement fonctionnel, `docker compose up` lance tout le stack, base de données migrée.

---

## Phase 1 — Authentification & Dashboard

**Objectif :** Permettre à un utilisateur de s'inscrire, se connecter, et accéder à un dashboard avec le wizard de création par template.

### 1.1 — Authentification (Better Auth)

- [ ] Intégrer Better Auth côté backend (OAuth + JWT)
- [ ] Endpoints API :
  - `POST /api/auth/register` — inscription email/mot de passe
  - `POST /api/auth/login` — connexion, retourne JWT httpOnly
  - `POST /api/auth/logout` — invalidation du token
  - `GET /api/auth/me` — récupérer l'utilisateur connecté
- [ ] Configurer les providers OAuth (Google, GitHub)
- [ ] Middleware d'authentification FastAPI (vérification JWT)
- [ ] Protection des routes Next.js (middleware côté serveur)

### 1.2 — Pages Auth (Frontend)

- [ ] Page `/login` — formulaire de connexion + OAuth
- [ ] Page `/register` — formulaire d'inscription
- [ ] Page `/forgot-password` — réinitialisation de mot de passe
- [ ] Gestion des erreurs et validations côté client
- [ ] Redirections post-auth vers le dashboard

### 1.3 — Dashboard utilisateur

- [ ] Page `/dashboard` — vue principale
- [ ] Liste des portfolios de l'utilisateur (cards)
- [ ] Actions par portfolio : éditer, dupliquer, supprimer, publier
- [ ] Bouton « Nouveau portfolio » → choix du mode (template / éditeur libre)
- [ ] Indicateur du plan (gratuit / payant) et quotas restants
- [ ] Endpoints API :
  - `GET /api/portfolios` — liste des portfolios de l'utilisateur
  - `POST /api/portfolios` — créer un portfolio
  - `DELETE /api/portfolios/{id}` — supprimer un portfolio

### 1.4 — Wizard Template (4 étapes)

- [ ] Sélection du template (galerie de 5 modèles gratuits)
- [ ] **Étape 1 — Identité :** nom, titre, photo, bio courte
- [ ] **Étape 2 — Projets :** ajout de projets (titre, description, image, lien)
- [ ] **Étape 3 — Compétences & Expériences :** liste de compétences, timeline
- [ ] **Étape 4 — Contact :** email, réseaux sociaux, formulaire de contact
- [ ] Navigation entre étapes (précédent / suivant / sauter)
- [ ] Prévisualisation en temps réel du template
- [ ] Sauvegarde des données dans le champ `data` JSONB du portfolio

### 1.5 — Création des 5 templates

- [ ] Template 1 — **Minimal** : sobre, centré texte, idéal développeur
- [ ] Template 2 — **Creative** : grille asymétrique, idéal designer
- [ ] Template 3 — **Gallery** : focus images, idéal photographe
- [ ] Template 4 — **Corporate** : professionnel, CV-like
- [ ] Template 5 — **Bold** : couleurs vives, sections larges
- [ ] Composants React réutilisables pour chaque template
- [ ] Enregistrement en base (`templates`) + thumbnails dans Minio

**Livrables :** Auth complète, dashboard fonctionnel, création de portfolio par wizard avec 5 templates.

---

## Phase 2 — Publication & Export PDF

**Objectif :** Permettre de publier un portfolio via un lien partageable et d'exporter en PDF.

### 2.1 — Système de publication

- [x] Endpoint `POST /api/portfolios/{id}/publish` :
  - Génère un UUID unique
  - Gratuits : stocke dans Redis avec TTL 24h
  - Payants : stocke dans Redis sans TTL + Postgres
- [x] Endpoint `GET /api/share/{uuid}` :
  - Vérifie la validité dans Redis
  - Retourne les données du portfolio
- [x] Endpoint `DELETE /api/portfolios/{id}/unpublish` :
  - Supprime le lien de Redis et met `is_active` à false

### 2.2 — Page publique du portfolio

- [x] Route Next.js `/p/[uuid]` avec SSR
- [x] Chargement des données depuis le backend (vérification Redis)
- [x] Rendu du template correspondant avec les données
- [x] Meta tags SEO dynamiques (titre, description, image OG)
- [x] Page 404 personnalisée si lien expiré ou invalide
- [ ] Performance : score Lighthouse > 85

### 2.3 — Export PDF (Gotenberg)

- [x] Endpoint `POST /api/portfolios/{id}/export-pdf` :
  - Vérification du quota (1/mois gratuit, illimité payant)
  - Appel à Gotenberg (URL → PDF A4 portrait)
  - Stockage du PDF dans Minio
  - Retour d'une URL signée (validité 1h)
  - Enregistrement dans `pdf_exports`
- [x] Configuration Gotenberg (margins, format A4, fidélité CSS)
- [x] Bouton « Exporter en PDF » dans le dashboard
- [x] Indicateur de progression pendant la génération
- [x] Gestion des erreurs (Gotenberg indisponible, quota atteint)

### 2.4 — Gestion des quotas et plans

- [x] Logique métier pour différencier gratuit / payant :
  - Liens temporaires vs permanents
  - 1 export PDF/mois vs illimité
- [x] Endpoint `GET /api/users/me/quota` — quotas restants
- [x] Affichage des limites dans le dashboard
- [x] Messages clairs quand un quota est atteint

**Livrables :** Liens partageables fonctionnels, page publique SSR optimisée SEO, export PDF via Gotenberg.

---

## Phase 3 — Éditeur libre (Drag & Drop)

**Objectif :** Offrir un éditeur visuel par tuiles avec drag & drop pour une personnalisation totale.

### 3.1 — Architecture de l'éditeur

- [ ] Layout de l'éditeur : sidebar (tuiles) + canvas (preview) + toolbar
- [ ] Intégration de dnd-kit (DndContext, SortableContext)
- [ ] Système de grille responsive pour le canvas
- [ ] State management de l'éditeur (données des tuiles, ordre, config)

### 3.2 — Les 8 types de tuiles

- [ ] **Texte** — éditeur rich text (titre, paragraphe, listes)
- [ ] **Image** — upload + recadrage + légende
- [ ] **Galerie** — grille d'images avec lightbox
- [ ] **Projet** — card de projet (titre, description, image, lien, tags)
- [ ] **Compétences** — barres de progression ou tags
- [ ] **Timeline** — expériences chronologiques (poste, entreprise, dates)
- [ ] **Contact** — formulaire ou liens sociaux
- [ ] **Séparateur** — ligne horizontale ou espace configurable

### 3.3 — Interactions de l'éditeur

- [ ] Drag & drop pour réordonner les tuiles
- [ ] Ajout de tuile depuis la sidebar
- [ ] Suppression d'une tuile (avec confirmation)
- [ ] Duplication d'une tuile
- [ ] Configuration par tuile (panneau latéral ou modal)
- [ ] Undo / Redo (historique des actions)

### 3.4 — Upload d'assets

- [ ] Endpoint `POST /api/assets/upload` :
  - Validation du fichier (type, taille max)
  - Conversion en WebP
  - Stockage dans Minio
  - Retour de l'URL
- [ ] Composant d'upload avec preview et progression
- [ ] Lazy loading des images dans l'éditeur et le rendu

### 3.5 — Auto-save

- [ ] Sauvegarde automatique toutes les 30 secondes
- [ ] Endpoint `PATCH /api/portfolios/{id}` — mise à jour partielle du `data` JSONB
- [ ] Indicateur visuel de sauvegarde (« Sauvegardé », « En cours... »)
- [ ] Détection de conflits (version optimiste)

### 3.6 — Rendu public de l'éditeur libre

- [ ] Composant de rendu pour chaque type de tuile (mode lecture)
- [ ] Compatibilité avec la route `/p/[uuid]` (détection du mode)
- [ ] Export PDF compatible avec le mode éditeur libre

**Livrables :** Éditeur drag & drop complet avec 8 tuiles, auto-save, upload d'images, rendu public.

---

## Récapitulatif

| Phase   | Durée estimée | Dépendances       |
| ------- | ------------- | ------------------ |
| Phase 0 | 1 semaine     | —                  |
| Phase 1 | 2-3 semaines  | Phase 0            |
| Phase 2 | 1-2 semaines  | Phase 1            |
| Phase 3 | 2-3 semaines  | Phase 1 + Phase 2  |

**Durée totale estimée : 6 à 9 semaines**

> Chaque phase est indépendamment testable et déployable. Il est recommandé de valider chaque phase avant de passer à la suivante.
