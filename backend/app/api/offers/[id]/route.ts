import type { NextRequest } from "next/server";
import { json, fail, readJson, requireAuth, requireRole, getStudentProfile, getCompanyProfile } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { offerUpdateSchema } from "@/lib/validation";

/**
 * GET /api/offers/:id — détail public d'une offre.
 * Inclut l'entreprise. Si l'utilisateur connecté est un étudiant, ajoute `hasApplied`.
 * 404 si l'offre n'existe pas.
 */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const offer = await prisma.offer.findUnique({
      where: { id },
      include: {
        company: {
          select: { id: true, companyName: true, sector: true, city: true },
        },
      },
    });

    if (!offer) {
      return fail("Offre introuvable", 404);
    }

    // hasApplied pour un étudiant connecté.
    const authResult = await requireAuth();
    if (!authResult.res && authResult.user.role === "STUDENT") {
      const profile = await getStudentProfile(authResult.user.id);
      let hasApplied = false;
      if (profile) {
        const application = await prisma.application.findUnique({
          where: { offerId_studentId: { offerId: offer.id, studentId: profile.id } },
          select: { id: true },
        });
        hasApplied = Boolean(application);
      }
      return json({ ...offer, hasApplied });
    }

    return json(offer);
  } catch {
    return fail("Erreur serveur", 500);
  }
}

/**
 * PUT /api/offers/:id — mise à jour d'une offre (entreprise propriétaire).
 * 404 si l'offre n'existe pas, 403 si l'entreprise n'en est pas propriétaire.
 */
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user, res } = await requireRole("COMPANY");
    if (res) return res;

    const { id } = await params;

    const { data: body, res: bodyRes } = await readJson(req);
    if (bodyRes) return bodyRes;

    const parsed = offerUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return fail("Données invalides", 422, parsed.error.issues);
    }

    const existing = await prisma.offer.findUnique({ where: { id } });
    if (!existing) {
      return fail("Offre introuvable", 404);
    }

    const company = await getCompanyProfile(user.id);
    if (!company || existing.companyId !== company.id) {
      return fail("Accès refusé : vous n'êtes pas propriétaire de cette offre", 403);
    }

    const offer = await prisma.offer.update({
      where: { id },
      data: parsed.data,
    });

    return json(offer);
  } catch {
    return fail("Erreur serveur", 500);
  }
}

/**
 * DELETE /api/offers/:id — suppression d'une offre (entreprise propriétaire).
 * 404 si l'offre n'existe pas, 403 si l'entreprise n'en est pas propriétaire.
 */
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user, res } = await requireRole("COMPANY");
    if (res) return res;

    const { id } = await params;

    const existing = await prisma.offer.findUnique({ where: { id } });
    if (!existing) {
      return fail("Offre introuvable", 404);
    }

    const company = await getCompanyProfile(user.id);
    if (!company || existing.companyId !== company.id) {
      return fail("Accès refusé : vous n'êtes pas propriétaire de cette offre", 403);
    }

    await prisma.offer.delete({ where: { id } });

    return json({ ok: true });
  } catch {
    return fail("Erreur serveur", 500);
  }
}
