import { fail, json, requireRole, getStudentProfile } from "@/lib/api";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/student/applications (STUDENT)
 * Candidatures de l'étudiant courant, avec l'offre et son entreprise.
 * Tri createdAt desc. -> Application[].
 */
export async function GET() {
  try {
    const { user, res } = await requireRole("STUDENT");
    if (res) return res;

    const profile = await getStudentProfile(user.id);
    if (!profile) return fail("Profil étudiant introuvable", 400);

    const applications = await prisma.application.findMany({
      where: { studentId: profile.id },
      include: {
        offer: {
          include: { company: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return json(applications);
  } catch {
    return fail("Erreur serveur", 500);
  }
}
