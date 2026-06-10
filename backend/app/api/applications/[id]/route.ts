import type { NextRequest } from "next/server";
import { fail, json, readJson, requireRole, getCompanyProfile, getStudentProfile } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { applicationStatusSchema } from "@/lib/validation";

/**
 * PATCH /api/applications/:id (COMPANY propriétaire de l'offre)
 * Met à jour le statut d'une candidature.
 * 404 si absente, 403 si l'offre n'appartient pas à l'entreprise courante.
 * -> Application.
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user, res } = await requireRole("COMPANY");
    if (res) return res;

    const { id } = await params;

    const profile = await getCompanyProfile(user.id);
    if (!profile) return fail("Profil entreprise introuvable", 400);

    const { data: body, res: bodyRes } = await readJson(req);
    if (bodyRes) return bodyRes;

    const parsed = applicationStatusSchema.safeParse(body);
    if (!parsed.success)
      return fail("Données invalides", 422, parsed.error.issues);

    const application = await prisma.application.findUnique({
      where: { id },
      include: { offer: true },
    });
    if (!application) return fail("Candidature introuvable", 404);
    if (application.offer.companyId !== profile.id)
      return fail("Accès refusé", 403);

    const updated = await prisma.application.update({
      where: { id },
      data: { status: parsed.data.status },
    });

    return json(updated);
  } catch {
    return fail("Erreur serveur", 500);
  }
}

/**
 * DELETE /api/applications/:id (STUDENT propriétaire)
 * Retire sa candidature.
 * 404 si absente, 403 si la candidature n'appartient pas à l'étudiant courant.
 * -> { ok: true }.
 */
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user, res } = await requireRole("STUDENT");
    if (res) return res;

    const { id } = await params;

    const profile = await getStudentProfile(user.id);
    if (!profile) return fail("Profil étudiant introuvable", 400);

    const application = await prisma.application.findUnique({ where: { id } });
    if (!application) return fail("Candidature introuvable", 404);
    if (application.studentId !== profile.id) return fail("Accès refusé", 403);

    await prisma.application.delete({ where: { id } });

    return json({ ok: true });
  } catch {
    return fail("Erreur serveur", 500);
  }
}
