# 🎓 StageConnect — Plateforme de gestion des stages

Plateforme web permettant aux **étudiants** de rechercher et postuler à des
offres de stage, et aux **entreprises** de publier et gérer leurs offres et les
candidatures reçues.

## 🧱 Architecture

Le projet est un **monorepo** avec deux applications séparées :

```
laamimi_project/
├── backend/     → API REST (Next.js 16, App Router, API uniquement)   :3000
│   ├── app/api/         routes API (auth, offers, applications, upload…)
│   ├── lib/             prisma, auth (Auth.js), helpers, validation (Zod)
│   ├── prisma/          schéma + seed (SQLite)
│   └── proxy.ts         CORS pour le frontend
└── frontend/    → SPA (React + Vite + TypeScript + Tailwind)           :5173
    └── src/
        ├── pages/       pages (auth, offres, espaces étudiant & entreprise)
        ├── components/  composants réutilisables (UI, Layout, ProtectedRoute…)
        ├── context/     AuthContext (session)
        ├── lib/         client API + flux Auth.js
        └── types.ts     types du domaine
```

| Élément        | Choix techniques                                   |
| -------------- | -------------------------------------------------- |
| Frontend       | React 19 + Vite + TypeScript + Tailwind CSS v4     |
| Backend        | Next.js 16 (App Router, routes API)                |
| Base de données| SQLite + Prisma ORM                                |
| Authentification| Auth.js (NextAuth v5) — session cookie JWT        |
| Formulaires    | react-hook-form + Zod                              |

## ⚙️ Prérequis

- Node.js ≥ 20
- npm

## 🚀 Installation et lancement

### 1. Backend (API) — port 3000

```bash
cd backend
npm install
npx prisma generate        # génère le client Prisma
npx prisma db push         # crée la base SQLite (prisma/dev.db)
node prisma/seed.mjs       # (optionnel) données de démonstration
npm run dev                # démarre l'API sur http://localhost:3000
```

> Le fichier `backend/.env` est déjà fourni (DB SQLite + secret de dev).
> En production, régénérer `AUTH_SECRET` avec `npx auth secret`.

### 2. Frontend (SPA) — port 5173

Dans un **second terminal** :

```bash
cd frontend
npm install
npm run dev                # démarre le SPA sur http://localhost:5173
```

Ouvrir **http://localhost:5173**.

## 👤 Comptes de démonstration (après le seed)

| Rôle       | Email                  | Mot de passe  |
| ---------- | ---------------------- | ------------- |
| Entreprise | `contact@techcorp.ma`  | `password123` |
| Entreprise | `rh@dataplus.ma`       | `password123` |
| Étudiant   | `etudiant@test.ma`     | `password123` |

## ✨ Fonctionnalités

**Authentification & comptes**
- Inscription / connexion sécurisées (mot de passe haché bcrypt, session cookie)
- Comptes étudiants et entreprises (rôles distincts)
- Tableau de bord personnalisé selon le type d'utilisateur
- Gestion du profil et des informations personnelles
- **Routes protégées** par authentification et par rôle

**Métier**
- Publication et gestion (CRUD) des offres de stage par les entreprises
- Consultation et **recherche/filtrage** des stages disponibles
- Système de **candidatures en ligne**
- **Upload de CV** (PDF/DOC/DOCX) et gestion
- Suivi de l'état des candidatures (en attente / examinée / acceptée / refusée)
- Historique des candidatures
- Tableaux de bord de suivi (étudiants & entreprises)

## 🔌 Aperçu de l'API

Voir [`CONTRACT.md`](./CONTRACT.md) pour la spécification complète. Points clés :

- `POST /api/register`, `GET/PUT /api/me`
- Auth.js : `/api/auth/*` (csrf, callback/credentials, session, signout)
- `GET/POST /api/offers`, `GET/PUT/DELETE /api/offers/:id`, `GET /api/company/offers`
- `POST /api/offers/:id/apply`, `GET /api/student/applications`
- `GET /api/company/applications`, `PATCH/DELETE /api/applications/:id`
- `POST /api/upload/cv`
- `GET /api/student/stats`, `GET /api/company/stats`

## 📝 Notes techniques

- **Auth.js + SPA séparé** : Auth.js vit dans le backend ; le frontend pilote le
  flux via les endpoints HTTP (`/api/auth/csrf` → `callback/credentials` →
  `session`) avec `credentials: 'include'`. Le CORS (origine + credentials) est
  géré par `backend/proxy.ts`.
- **Next.js 16** : `middleware` est renommé `proxy` ; les `params` des routes
  dynamiques sont des `Promise` (`await params`).
- Les **CV uploadés** sont stockés dans `backend/public/uploads/cv/` (ignoré par git).
- La base **SQLite** (`prisma/dev.db`) est locale et ignorée par git ;
  recréer avec `npx prisma db push`.
