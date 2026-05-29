import type { NextRequest } from "next/server";
import { fail, json, requireRole, getCompanyProfile } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { APPLICATION_STATUSES } from "@/lib/validation";

/**
 * GET /api/company/applications (COMPANY)
 * Candidatures vers les offres de l'entreprise courante.
 * Query: offerId? (filtre par offre), status? (filtre par statut).
 * Inclut offer { id, title } et student (+ email aplati depuis student.user.email).
 * Tri createdAt desc. -> Application[].
 */
export async function GET(req: NextRequest) {
  try {
    const { user, res } = await requireRole("COMPANY");
    if (res) return res;

    const profile = await getCompanyProfile(user.id);
    if (!profile) return fail("Profil entreprise introuvable", 400);

    const { searchParams } = new URL(req.url);
    const offerId = searchParams.get("offerId")?.trim() || undefined;
    const statusParam = searchParams.get("status")?.trim() || undefined;

    const where: {
      offer: { companyId: string };
      offerId?: string;
      status?: string;
    } = {
      offer: { companyId: profile.id },
    };
    if (offerId) where.offerId = offerId;
    if (
      statusParam &&
      (APPLICATION_STATUSES as readonly string[]).includes(statusParam)
    ) {
      where.status = statusParam;
    }

    const applications = await prisma.application.findMany({
      where,
      include: {
        offer: { select: { id: true, title: true } },
        student: {
          include: { user: { select: { email: true } } },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Aplatit student.user.email -> student.email (le frontend attend student.email).
    const result = applications.map((app) => {
      const { user: studentUser, ...studentRest } = app.student;
      return {
        ...app,
        student: { ...studentRest, email: studentUser.email },
      };
    });

    return json(result);
  } catch {
    return fail("Erreur serveur", 500);
  }
}
