import { fail, getCompanyProfile, json, requireRole } from "@/lib/api";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/company/stats (COMPANY)
 * Statistiques de l'entreprise courante.
 * { offers, openOffers, applications, pending, accepted, rejected }
 */
export async function GET() {
  try {
    const { user, res } = await requireRole("COMPANY");
    if (res) return res;

    const profile = await getCompanyProfile(user.id);
    if (!profile) return fail("Profil entreprise introuvable", 404);

    const companyId = profile.id;

    const [offers, openOffers, applications, pending, accepted, rejected] =
      await Promise.all([
        prisma.offer.count({ where: { companyId } }),
        prisma.offer.count({ where: { companyId, status: "OPEN" } }),
        prisma.application.count({ where: { offer: { companyId } } }),
        prisma.application.count({
          where: { offer: { companyId }, status: "PENDING" },
        }),
        prisma.application.count({
          where: { offer: { companyId }, status: "ACCEPTED" },
        }),
        prisma.application.count({
          where: { offer: { companyId }, status: "REJECTED" },
        }),
      ]);

    return json({
      offers,
      openOffers,
      applications,
      pending,
      accepted,
      rejected,
    });
  } catch {
    return fail("Erreur serveur", 500);
  }
}
