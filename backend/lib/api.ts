import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/** Réponse JSON de succès. */
export function json<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

/** Réponse JSON d'erreur, format uniforme { error, details? }. */
export function fail(message: string, status = 400, details?: unknown) {
  return NextResponse.json({ error: message, details }, { status });
}

/** Lit un corps JSON et transforme les JSON malformés en erreur client. */
export async function readJson(req: Request): Promise<
  { data: unknown; res: null } | { data: null; res: NextResponse }
> {
  try {
    return { data: await req.json(), res: null };
  } catch {
    return { data: null, res: fail("JSON invalide", 400) };
  }
}

export type SessionUser = { id: string; role: string; email?: string | null };

/**
 * Exige un utilisateur connecté.
 * Retourne soit { user }, soit { res } (réponse 401 à renvoyer telle quelle).
 *
 *   const { user, res } = await requireAuth();
 *   if (res) return res;
 */
export async function requireAuth(): Promise<
  { user: SessionUser; res: null } | { user: null; res: NextResponse }
> {
  const session = await auth();
  if (!session?.user?.id) {
    return { user: null, res: fail("Non authentifié", 401) };
  }
  return {
    user: { id: session.user.id, role: session.user.role, email: session.user.email },
    res: null,
  };
}

/** Exige un utilisateur connecté ayant le rôle demandé. */
export async function requireRole(
  role: "STUDENT" | "COMPANY"
): Promise<
  { user: SessionUser; res: null } | { user: null; res: NextResponse }
> {
  const result = await requireAuth();
  if (result.res) return result;
  if (result.user.role !== role) {
    return { user: null, res: fail("Accès refusé (rôle insuffisant)", 403) };
  }
  return result;
}

/** Récupère le profil entreprise de l'utilisateur courant (ou null). */
export function getCompanyProfile(userId: string) {
  return prisma.companyProfile.findUnique({ where: { userId } });
}

/** Récupère le profil étudiant de l'utilisateur courant (ou null). */
export function getStudentProfile(userId: string) {
  return prisma.studentProfile.findUnique({ where: { userId } });
}
