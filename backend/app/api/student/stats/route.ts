import { fail, getStudentProfile, json, requireRole } from "@/lib/api";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/student/stats (STUDENT)
 * Statistiques des candidatures de l'étudiant courant.
 * { total, pending, reviewed, accepted, rejected }
 */
export async function GET() {
  try {
    const { user, res } = await requireRole("STUDENT");
    if (res) return res;

    const profile = await getStudentProfile(user.id);
    if (!profile) return fail("Profil étudiant introuvable", 404);

    const studentId = profile.id;

    const [total, pending, reviewed, accepted, rejected] = await Promise.all([
      prisma.application.count({ where: { studentId } }),
      prisma.application.count({ where: { studentId, status: "PENDING" } }),
      prisma.application.count({ where: { studentId, status: "REVIEWED" } }),
      prisma.application.count({ where: { studentId, status: "ACCEPTED" } }),
      prisma.application.count({ where: { studentId, status: "REJECTED" } }),
    ]);

    return json({ total, pending, reviewed, accepted, rejected });
  } catch {
    return fail("Erreur serveur", 500);
  }
}
