# CONTRAT D'IMPLÉMENTATION — Plateforme de gestion des stages

Ce document est la **source de vérité** partagée par tous les modules.
Le squelette (auth, db, helpers, composants UI, routing) existe déjà et
**compile**. N'invente pas d'autres conventions : respecte exactement ce qui suit.

## Architecture

- **backend/** — Next.js **16** (App Router), API uniquement, sur `http://localhost:3000`.
- **frontend/** — React + Vite + TypeScript, SPA, sur `http://localhost:5173`.
- Auth = **Auth.js (next-auth v5)** côté backend, session par **cookie JWT**.
- CORS géré par `backend/proxy.ts` (credentials + origine du frontend). NE PAS y toucher.

## ⚠️ Conventions Next.js 16 (différent de tes connaissances)

- Handlers de route dans `app/api/.../route.ts` : `export async function GET/POST/PUT/PATCH/DELETE(req: Request|NextRequest, ctx)`.
- **`params` est une Promise** : `{ params }: { params: Promise<{ id: string }> }` puis `const { id } = await params;`.
- `cookies()` / `headers()` de `next/headers` sont **async** (`await cookies()`).
- Renvoyer du JSON : utiliser les helpers `json()` / `fail()` de `@/lib/api` (basés sur `NextResponse.json`).
- Runtime Node par défaut (fs, bcryptjs OK).

## Backend — helpers et libs DÉJÀ disponibles (ne pas recréer)

`@/lib/prisma` → `export const prisma` (PrismaClient singleton).

`@/lib/api` :
- `json(data, status=200)` → réponse succès.
- `fail(message, status=400, details?)` → réponse `{ error, details }`.
- `requireAuth()` → `{ user, res }`. Usage : `const { user, res } = await requireAuth(); if (res) return res;` puis `user.id`, `user.role`.
- `requireRole("STUDENT"|"COMPANY")` → idem mais vérifie le rôle (403 sinon).
- `getStudentProfile(userId)` → `prisma.studentProfile.findUnique({where:{userId}})`.
- `getCompanyProfile(userId)` → `prisma.companyProfile.findUnique({where:{userId}})`.

`@/lib/validation` (Zod v4) — schémas exportés :
`registerSchema, studentProfileSchema, companyProfileSchema, offerCreateSchema, offerUpdateSchema, applicationCreateSchema, applicationStatusSchema`
et constantes `ROLES, OFFER_TYPES, OFFER_STATUSES, APPLICATION_STATUSES`.
Pattern : `const parsed = offerCreateSchema.safeParse(await req.json()); if (!parsed.success) return fail("Données invalides", 422, parsed.error.issues); const data = parsed.data;`

## Modèles Prisma (champs exacts)

- **User**: id, email(unique), passwordHash, role("STUDENT"|"COMPANY"), createdAt, updatedAt ; relations `student`, `company`.
- **StudentProfile**: id, userId(unique), firstName, lastName, phone?, school?, fieldOfStudy?, bio?, cvUrl?, cvFileName? ; relation `applications`.
- **CompanyProfile**: id, userId(unique), companyName, sector?, website?, description?, logoUrl?, city? ; relation `offers`.
- **Offer**: id, companyId, title, description, location, domain, duration, type("REMOTE"|"ONSITE"|"HYBRID", défaut ONSITE), remuneration?, skills?, status("OPEN"|"CLOSED", défaut OPEN), startDate?(DateTime), createdAt, updatedAt ; relations `company`, `applications`.
- **Application**: id, offerId, studentId, status("PENDING"|"REVIEWED"|"ACCEPTED"|"REJECTED", défaut PENDING), coverLetter?, cvUrl?, cvFileName?, createdAt, updatedAt. Contrainte unique `@@unique([offerId, studentId])`.

## ENDPOINTS API (à implémenter)

Listes = renvoient un **tableau JSON directement** (pas d'enveloppe).
Erreurs = `fail(message, status)`. Toujours `try/catch` → `fail("Erreur serveur", 500)`.

| Méthode | Chemin | Auth | Description |
|---|---|---|---|
| POST | `/api/register` | public | Valide `registerSchema`. 409 si email existe. bcryptjs hash(10). Crée User + profil imbriqué. → 201 `{ ok: true }`. |
| GET | `/api/me` | connecté | → `CurrentUser` `{ id, email, role, student?, company? }` (inclure le profil correspondant). |
| PUT | `/api/me` | connecté | Body = `studentProfileSchema` ou `companyProfileSchema` selon le rôle. Met à jour SON profil. → `CurrentUser`. |
| GET | `/api/offers` | public | Query: `q`(titre/description/domaine, contains insensible casse), `domain`, `type`, `location`. Par défaut status=OPEN. Inclure `company {id,companyName,sector,city}`. Tri createdAt desc. Si étudiant connecté, ajouter `hasApplied:boolean` (en 1 requête groupée, pas de N+1). → `Offer[]`. |
| GET | `/api/offers/:id` | public | Une offre + `company`. Si étudiant connecté → `hasApplied`. 404 sinon. |
| POST | `/api/offers` | COMPANY | Body `offerCreateSchema`. `companyId` = profil entreprise courant. → 201 `Offer`. |
| PUT | `/api/offers/:id` | COMPANY propriétaire | Body `offerUpdateSchema`. 404 si absent, 403 si pas propriétaire. → `Offer`. |
| DELETE | `/api/offers/:id` | COMPANY propriétaire | → `{ ok: true }`. |
| GET | `/api/company/offers` | COMPANY | Offres de l'entreprise courante, chacune avec `applicationCount:number` (via `_count`). Tri createdAt desc. → `Offer[]`. |
| POST | `/api/offers/:id/apply` | STUDENT | Body `applicationCreateSchema`. Offre doit exister et être OPEN. Utiliser le cvUrl/cvFileName du profil étudiant si non fournis. 409 si déjà postulé. → 201 `Application`. |
| GET | `/api/student/applications` | STUDENT | Candidatures de l'étudiant, avec `offer` (incluant `company`). Tri createdAt desc. → `Application[]`. |
| DELETE | `/api/applications/:id` | STUDENT propriétaire | Retire SA candidature. 403 sinon. → `{ ok: true }`. |
| GET | `/api/company/applications` | COMPANY | Query `offerId?`, `status?`. Candidatures vers les offres de l'entreprise, avec `offer{id,title}` et `student` (+ `student.email` via la relation user). Tri createdAt desc. → `Application[]`. |
| PATCH | `/api/applications/:id` | COMPANY (proprio de l'offre) | Body `applicationStatusSchema`. → `Application`. |
| POST | `/api/upload/cv` | STUDENT | multipart/form-data champ `file`. Accepter pdf/doc/docx, max 5 Mo. Écrire dans `backend/public/uploads/cv/<cuid>.<ext>` (créer le dossier avec `fs.promises.mkdir(..., {recursive:true})`). Mettre à jour `cvUrl="/uploads/cv/<fichier>"` et `cvFileName` du profil. → `{ url, fileName }`. |
| GET | `/api/student/stats` | STUDENT | `{ total, pending, reviewed, accepted, rejected }`. |
| GET | `/api/company/stats` | COMPANY | `{ offers, openOffers, applications, pending, accepted, rejected }`. |

NB pour `student` dans `/api/company/applications` : `prisma...include:{ student:{ include:{ user:{ select:{ email:true } } } } }`, puis aplatir l'email dans la réponse en `student.email` si simple — sinon laisser `student.user.email` mais le frontend attend `student.email`. **Renvoie `student` avec un champ `email`.**

## Frontend — outils DÉJÀ disponibles (ne pas recréer)

Contraintes TS strictes : `verbatimModuleSyntax` (⇒ `import type {…}` pour les types),
`erasableSyntaxOnly` (⇒ **pas d'`enum`**, utiliser unions), `noUnusedLocals/Parameters`.

`src/lib/api.ts` :
- `API_URL` (string, base backend).
- `api.get<T>(path)`, `api.post<T>(path, body?)`, `api.put<T>(path, body?)`, `api.patch<T>(path, body?)`, `api.del<T>(path)`. Envoient toujours les cookies. `body` est sérialisé JSON (ou passé tel quel si `FormData`).
- `ApiError` (`.status`, `.message`, `.details`).

`src/context/AuthContext.tsx` :
- `useAuth()` → `{ user: CurrentUser|null, loading, login(email,password), register(input), logout(), refresh() }`.
- `RegisterInput` = `{ email, password, role, firstName?, lastName?, companyName? }`.

`src/types.ts` : `Role, OfferType, OfferStatus, ApplicationStatus, StudentProfile, CompanyProfile, CurrentUser, OfferCompany, Offer, Application, StudentStats, CompanyStats`.

`src/components/ui` (barrel `from "../components/ui"` ou `"../../components/ui"`) :
- `Button` (props: `variant?: "primary"|"secondary"|"outline"|"danger"|"ghost"`, `size?: "sm"|"md"|"lg"`, `loading?`, + props button).
- `Input`, `Textarea` (props: `label?`, `error?`, + props natifs ; **forwardRef** → compatibles `{...register("x")}`).
- `Select` (idem + `children` = `<option>`).
- `Card`, `CardBody`, `CardHeader`.
- `Badge` (`tone?: "gray"|"blue"|"green"|"red"|"yellow"|"indigo"`).
- `Spinner` (`size?`), `Alert` (`variant?: "error"|"success"|"info"|"warning"`), `EmptyState` (`title`, `description?`, `action?`).

`src/components/StatusBadge.tsx` :
- `<ApplicationStatusBadge status={...} />`, `<OfferStatusBadge status={...} />`, `offerTypeLabel(type)`.

Routing (react-router-dom v7) : `Link`, `NavLink`, `useNavigate`, `useParams`, `useSearchParams`. Les pages sont déjà câblées dans `App.tsx` et protégées par rôle ; n'ajoute pas de routes.

### Pattern formulaires (react-hook-form + zod) — à utiliser pour les formulaires complexes

```tsx
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input, Button } from "../components/ui";

const schema = z.object({ title: z.string().min(3, "Trop court") });
type Values = z.infer<typeof schema>;

export default function Page() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<Values>({ resolver: zodResolver(schema) });
  const onSubmit = handleSubmit(async (v) => { /* api.post(...) */ });
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Input label="Titre" {...register("title")} error={errors.title?.message} />
      <Button type="submit" loading={isSubmitting}>Enregistrer</Button>
    </form>
  );
}
```

### Liens de téléchargement CV
Le `cvUrl` renvoyé est relatif au backend. Construire l'URL complète : `` `${API_URL}${cvUrl}` ``.

## Règles communes
- Code et libellés UI **en français**.
- Tailwind pour le style (cohérent avec les composants UI existants : slate/indigo).
- Gérer les états **loading / erreur / vide** sur chaque page (Spinner, Alert, EmptyState).
- Ne crée PAS de nouveaux composants partagés ni de fichiers hors de ta liste assignée (évite les conflits). Tu peux définir de petits sous-composants **dans** tes propres fichiers de page.
