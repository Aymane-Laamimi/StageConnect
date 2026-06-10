import type { NextRequest } from "next/server";
import { json, fail, readJson, requireAuth, requireRole, getStudentProfile, getCompanyProfile } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { offerCreateSchema } from "@/lib/validation";

/**
 * GET /api/offers — liste publique des offres.
 *
 * Query :
 *  - q : recherche sur titre / description / domaine (contains, insensible à la casse en ASCII)
 *  - domain : filtre exact sur le domaine
 *  - type : filtre sur le type ("REMOTE" | "ONSITE" | "HYBRID")
 *  - location : filtre (contains) sur le lieu
 *
 * Par défaut, seules les offres "OPEN" sont renvoyées.
 * Si l'utilisateur connecté est un étudiant, chaque offre reçoit `hasApplied`.
 * Renvoie un tableau JSON directement.
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim();
    const domain = searchParams.get("domain")?.trim();
    const type = searchParams.get("type")?.trim();
    const location = searchParams.get("location")?.trim();

    // Construction du filtre Prisma.
    const where: {
      status: string;
      domain?: { contains: string };
      type?: string;
      location?: { contains: string };
      OR?: Array<
        | { title: { contains: string } }
        | { description: { contains: string } }
        | { domain: { contains: string } }
      >;
    } = { status: "OPEN" };

    if (q) {
      where.OR = [
        { title: { contains: q } },
        { description: { contains: q } },
        { domain: { contains: q } },
      ];
    }
    if (domain) where.domain = { contains: domain };
    if (type) where.type = type;
    if (location) where.location = { contains: location };

    const offers = await prisma.offer.findMany({
      where,
      include: {
        company: {
          select: { id: true, companyName: true, sector: true, city: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Si l'utilisateur connecté est un étudiant, on calcule hasApplied
    // en UNE seule requête groupée (pas de N+1).
    const authResult = await requireAuth();
    if (!authResult.res && authResult.user.role === "STUDENT") {
      const profile = await getStudentProfile(authResult.user.id);
      if (profile && offers.length > 0) {
        const applications = await prisma.application.findMany({
          where: {
            studentId: profile.id,
            offerId: { in: offers.map((o) => o.id) },
          },
          select: { offerId: true },
        });
        const appliedIds = new Set(applications.map((a) => a.offerId));
        return json(
          offers.map((o) => ({ ...o, hasApplied: appliedIds.has(o.id) }))
        );
      }
      // Étudiant connecté sans profil ou aucune offre : hasApplied = false partout.
      return json(offers.map((o) => ({ ...o, hasApplied: false })));
    }

    return json(offers);
  } catch {
    return fail("Erreur serveur", 500);
  }
}

/**
 * POST /api/offers — création d'une offre (réservé aux entreprises).
 * Le companyId est celui du profil entreprise courant.
 */
export async function POST(req: NextRequest) {
  try {
    const { user, res } = await requireRole("COMPANY");
    if (res) return res;

    const { data: body, res: bodyRes } = await readJson(req);
    if (bodyRes) return bodyRes;

    const parsed = offerCreateSchema.safeParse(body);
    if (!parsed.success) {
      return fail("Données invalides", 422, parsed.error.issues);
    }

    const company = await getCompanyProfile(user.id);
    if (!company) {
      return fail("Profil entreprise introuvable", 400);
    }

    const offer = await prisma.offer.create({
      data: { ...parsed.data, companyId: company.id },
    });

    return json(offer, 201);
  } catch {
    return fail("Erreur serveur", 500);
  }
}
