# Guide de lancement — Konekt (développement local)

Ce document décrit comment faire tourner le stack **Next.js (Better Auth)** + **FastAPI** + **PostgreSQL** sur votre machine.

---

## Prérequis

| Outil | Version indicative | Rôle |
|--------|-------------------|------|
| [Node.js](https://nodejs.org/) | 20+ | Frontend |
| [pnpm](https://pnpm.io/) | 9+ | Gestionnaire de paquets Node |
| [uv](https://docs.astral.sh/uv/) | récent | Python / backend |
| [Docker Desktop](https://www.docker.com/products/docker-desktop/) | à jour | PostgreSQL (recommandé) |
| Python | 3.12+ | Requis par `uv` pour le backend |

---

## 1. Dépôt et dépendances

À la racine du projet (ou dans chaque dossier concerné) :

```bash
cd frontend && pnpm install
cd ../backend && uv sync
```

---

## 2. Base de données PostgreSQL

Le fichier `docker-compose.yml` expose PostgreSQL sur le **port hôte 5434** (conteneur interne : 5432).

```bash
docker compose up -d postgres
```

Vérifier que le conteneur est sain :

```bash
docker compose ps
```

Chaîne de connexion type (à aligner avec vos fichiers `.env`) :

```text
postgresql://konekt:konekt@127.0.0.1:5434/konekt
```

Si le port **5434** est déjà pris, modifiez le mapping dans `docker-compose.yml` et mettez à jour `DATABASE_URL` partout.

---

## 3. Variables d’environnement

### Frontend (`frontend/.env` ou `frontend/.env.local`)

Le frontend Next.js charge en priorité `.env.local`. Les variables **doivent** au minimum inclure :

- `DATABASE_URL` — **même** base que le backend (Better Auth utilise PostgreSQL).
- `BETTER_AUTH_SECRET` — au moins **32 caractères** (générez une valeur aléatoire en production).
- `BETTER_AUTH_URL` et `NEXT_PUBLIC_APP_URL` — URL publique du frontend, en local : `http://localhost:3000`.
- `NEXT_PUBLIC_API_URL` — URL du backend FastAPI, en local : `http://localhost:8000`.

OAuth (optionnel) : `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`, `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET`. Pour afficher les boutons OAuth côté client, vous pouvez dupliquer les identifiants **publics** dans `NEXT_PUBLIC_GOOGLE_CLIENT_ID` et `NEXT_PUBLIC_GITHUB_CLIENT_ID` si besoin.

Voir `frontend/.env.example` et la racine `.env.example` pour la liste complète.

### Backend (`backend/.env`)

Le backend doit pouvoir joindre le JWKS pour valider les JWT émis par Better Auth :

- `DATABASE_URL` — identique au frontend.
- `BETTER_AUTH_ISSUER` et `BETTER_AUTH_AUDIENCE` — en général `http://localhost:3000` (même base URL que le frontend).
- `JWKS_URL` — typiquement `http://localhost:3000/api/auth/jwks`.

Voir `backend/.env.example`.

---

## 4. Migrations (ordre recommandé)

Les deux outils partagent la **même** base PostgreSQL.

### 4.1 Tables Better Auth (schéma d’authentification)

```bash
cd frontend
pnpm auth:migrate
```

### 4.2 Tables métier (portfolios, templates, etc.)

```bash
cd backend
uv run alembic upgrade head
```

En cas de première installation, exécutez **d’abord** Better Auth, **puis** Alembic.

---

## 5. Lancer les services

Deux terminaux (ou deux onglets) :

**Terminal A — API FastAPI**

```bash
cd backend
uv run konekt-backend
```

Par défaut l’application écoute sur le port **8000**. Santé : `GET http://localhost:8000/health`.

**Terminal B — Next.js**

```bash
cd frontend
pnpm dev
```

Application : `http://localhost:3000`.

Ordre conseillé : **PostgreSQL** → migrations → **backend** → **frontend** (le backend doit pouvoir joindre `JWKS_URL`, donc le frontend doit être joignable si vous testez les appels API avec JWT depuis le navigateur).

---

## 6. Vérifications rapides

| Élément | URL ou action |
|--------|----------------|
| Page d’accueil | http://localhost:3000 |
| Inscription / connexion | http://localhost:3000/register , http://localhost:3000/login |
| API auth (Better Auth) | préfixe `/api/auth/...` |
| Health backend | http://localhost:8000/health |

Après connexion, le **dashboard** et l’assistant portfolio utilisent `NEXT_PUBLIC_API_URL` avec un **Bearer JWT** (plugin JWT Better Auth).

---

## 7. Build de production (frontend)

```bash
cd frontend
pnpm run build
pnpm start
```

Assurez-vous que toutes les variables nécessaires sont définies dans l’environnement d’exécution (notamment `DATABASE_URL`, `BETTER_AUTH_SECRET`, URLs).

---

## 8. Dépannage

- **Erreur de connexion PostgreSQL** : vérifier que Docker tourne, que le port dans `DATABASE_URL` correspond au `docker-compose` (ex. **5434**).
- **JWT / 401 sur l’API** : `BETTER_AUTH_ISSUER`, `BETTER_AUTH_AUDIENCE` et `JWKS_URL` doivent correspondre à l’URL réelle du frontend ; le frontend doit être démarré pour que `/api/auth/jwks` réponde.
- **Better Auth : secret** : longueur minimale 32 caractères ; en production utilisez un secret fort et unique.
- **pnpm : scripts bloqués** : si un paquet demande une approbation de build, suivre les instructions affichées par pnpm (`pnpm approve-builds` si besoin).

---

## 9. Rappel des ports par défaut

| Service | Port |
|---------|------|
| Next.js | 3000 |
| FastAPI | 8000 |
| PostgreSQL (hôte, via Docker) | 5434 |

---

*Document généré pour l’environnement décrit dans le dépôt ; adaptez les URLs et ports si votre configuration diffère.*
