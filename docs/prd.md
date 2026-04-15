# PRD : Konekt (V1.0)

|            |                          |
| ---------- | ------------------------ |
| **Statut** | Brouillon / Confidentiel |
| **Date**   | Mars 2026                |

**Objectif :** SaaS de création de portfolios professionnels avec export PDF et publication en ligne.

---

## 1. Vision du produit

Konekt permet aux professionnels (développeurs, designers, photographes) de créer un portfolio en ligne en moins de 10 minutes sans compétences techniques.

### Modes de création

- **Mode Template :** personnalisation via un assistant (wizard) de modèles préconçus.
- **Mode Éditeur libre :** construction par blocs drag & drop (tuiles).

---

## 2. Stack technique (priorité implémentation)

Le projet doit utiliser les technologies suivantes :

| Couche          | Technologie           | Rôle spécifique                                           |
| --------------- | --------------------- | --------------------------------------------------------- |
| Frontend        | Next.js 16 App Router | SSR pour SEO, Server Actions pour les mutations.          |
| Backend         | FastAPI (Python)      | Logique métier, endpoints REST robustes.                  |
| Base de données | PostgreSQL 16         | Stockage relationnel (Users, Portfolios, Plans).          |
| Cache / Liens   | Redis 7               | Gestion des TTL pour les liens temporaires.               |
| Export PDF      | Gotenberg             | Microservice Docker (Chromium headless) pour le rendu A4. |
| Auth            | Better Auth           | Authentification auto-hébergée (OAuth + JWT).             |
| Drag & Drop     | dnd-kit               | Bibliothèque React pour l’éditeur de tuiles.              |
| Stockage        | Minio (S3)            | Stockage des assets (images, PDFs générés).               |

---

## 3. Entités de données (schéma PostgreSQL)

Les modèles de données principaux à implémenter sont :

| Entité        | Champs                                                                                           |
| ------------- | ------------------------------------------------------------------------------------------------ |
| `users`       | `id`, `email`, `password_hash`, `plan` (free/paid).                                              |
| `portfolios`  | `id`, `user_id`, `title`, `mode` (template/editor), `data` (JSONB pour le contenu), `is_active`. |
| `templates`   | `id`, `name`, `category`, `thumbnail_url`, `is_premium`.                                         |
| `share_links` | `id`, `portfolio_id`, `uuid` (unique), `expires_at` (nullable).                                  |
| `pdf_exports` | `id`, `portfolio_id`, `file_url`, `month_key` (pour contrôle de quota).                          |

---

## 4. Fonctionnalités clés et règles métier

### 4.1 Système de publication et liens

- **Comptes gratuits :** génèrent un lien avec un TTL de 24 h stocké dans Redis.
- **Comptes payants :** génèrent un lien permanent sans expiration.
- **Accès public :** la route `/p/[uuid]` doit utiliser le SSR pour charger les données depuis Postgres après vérification de la validité dans Redis.

### 4.2 Éditeur de portfolio

- **Wizard (mode Template) :** 4 étapes — Identité, Projets, Compétences/Expériences, Contact.
- **Mode libre (drag & drop) :** système de tuiles (Texte, Image, Galerie, Projet, Compétences, Timeline, Contact, Séparateur).
- **Sauvegarde :** auto-save toutes les 30 secondes via `PATCH /api/portfolios/{id}`.

### 4.3 Export PDF (moteur Gotenberg)

- **Déclenchement :** bouton dans le dashboard.
- **Format :** A4 portrait, fidélité visuelle maximale par rapport au web.
- **Quotas :** 1 export/mois pour les gratuits, illimité pour les payants.
- **Flux :** FastAPI appelle Gotenberg → stockage du binaire dans Minio → retour d’une URL signée (validité 1 h).

---

## 5. Performance et UX

- **Performance :** score Lighthouse > 85. Temps d’affichage < 2 s sur 3G.
- **Assets :** images en WebP avec lazy loading.
- **Sécurité :** tokens JWT httpOnly, rate limiting à 100 req/min via Traefik.

---

## 6. Roadmap de développement (V1)

| Phase   | Contenu                                                  |
| ------- | -------------------------------------------------------- |
| Phase 0 | Setup infrastructure (Docker, CI/CD).                    |
| Phase 1 | Auth & dashboard (wizard template + 5 modèles gratuits). |
| Phase 2 | Publication & export PDF (Gotenberg + Redis).            |
| Phase 3 | Éditeur libre (dnd-kit + 8 types de tuiles).             |

> **Note pour Cursor :** les paiements sont exclus de la V1. L’activation des comptes « Payants » se fait manuellement en base de données pour la phase bêta.
