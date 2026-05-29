import { json, fail, requireRole, getCompanyProfile } from "@/lib/api";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/company/offers — offres de l'entreprise courante.
 * Chaque offre est enrichie d'un `applicationCount` (nombre de candidatures).
 * Tri par date de création décroissante. Renvoie un tableau JSON directement.
 */
export async function GET() {
  try {
    const { user, res } = await requireRole("COMPANY");
    if (res) return res;

    const company = await getCompanyProfile(user.id);
    if (!company) {
      return fail("Profil entreprise introuvable", 400);
    }

    const offers = await prisma.offer.findMany({
      where: { companyId: company.id },
      include: {
        _count: { select: { applications: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    // On expose applicationCount et on retire l'objet _count interne.
    const result = offers.map(({ _count, ...offer }) => ({
      ...offer,
      applicationCount: _count.applications,
    }));

    return json(result);
  } catch {
    return fail("Erreur serveur", 500);
  }
}
