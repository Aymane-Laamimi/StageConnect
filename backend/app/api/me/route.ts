import { fail, json, readJson, requireAuth } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { companyProfileSchema, studentProfileSchema } from "@/lib/validation";

/**
 * Construit l'objet CurrentUser ({ id, email, role, student?/company? })
 * à partir de l'utilisateur courant et de son profil correspondant.
 */
async function buildCurrentUser(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { student: true, company: true },
  });
  if (!user) return null;

  if (user.role === "STUDENT") {
    return {
      id: user.id,
      email: user.email,
      role: user.role,
      student: user.student,
    };
  }
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    company: user.company,
  };
}

/**
 * GET /api/me (connecté)
 * Renvoie le CurrentUser : identité + profil correspondant au rôle.
 */
export async function GET() {
  try {
    const { user, res } = await requireAuth();
    if (res) return res;

    const current = await buildCurrentUser(user.id);
    if (!current) return fail("Utilisateur introuvable", 404);

    return json(current);
  } catch {
    return fail("Erreur serveur", 500);
  }
}

/**
 * PUT /api/me (connecté)
 * Met à jour le profil de l'utilisateur courant selon son rôle,
 * puis renvoie le CurrentUser à jour.
 */
export async function PUT(req: Request) {
  try {
    const { user, res } = await requireAuth();
    if (res) return res;

    const { data: body, res: bodyRes } = await readJson(req);
    if (bodyRes) return bodyRes;

    if (user.role === "STUDENT") {
      const parsed = studentProfileSchema.safeParse(body);
      if (!parsed.success) {
        return fail("Données invalides", 422, parsed.error.issues);
      }
      await prisma.studentProfile.update({
        where: { userId: user.id },
        data: parsed.data,
      });
    } else {
      const parsed = companyProfileSchema.safeParse(body);
      if (!parsed.success) {
        return fail("Données invalides", 422, parsed.error.issues);
      }
      await prisma.companyProfile.update({
        where: { userId: user.id },
        data: parsed.data,
      });
    }

    const current = await buildCurrentUser(user.id);
    if (!current) return fail("Utilisateur introuvable", 404);

    return json(current);
  } catch {
    return fail("Erreur serveur", 500);
  }
}
