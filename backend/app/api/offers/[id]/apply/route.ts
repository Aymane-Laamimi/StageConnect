import type { NextRequest } from "next/server";
import { fail, json, readJson, requireRole, getStudentProfile } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { applicationCreateSchema } from "@/lib/validation";

/**
 * POST /api/offers/:id/apply (STUDENT)
 * Postule à une offre. L'offre doit exister (404) et être OPEN (409).
 * Si coverLetter/cvUrl/cvFileName ne sont pas fournis, on reprend le CV du profil.
 * 409 si l'étudiant a déjà postulé. -> 201 Application.
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user, res } = await requireRole("STUDENT");
    if (res) return res;

    const { id } = await params;

    const offer = await prisma.offer.findUnique({ where: { id } });
    if (!offer) return fail("Offre introuvable", 404);
    if (offer.status !== "OPEN") return fail("Offre fermée", 409);

    const profile = await getStudentProfile(user.id);
    if (!profile) return fail("Profil étudiant introuvable", 400);

    const { data: body, res: bodyRes } = await readJson(req);
    if (bodyRes) return bodyRes;

    const parsed = applicationCreateSchema.safeParse(body);
    if (!parsed.success)
      return fail("Données invalides", 422, parsed.error.issues);
    const data = parsed.data;

    // Réutilise le CV du profil étudiant si non fourni dans la candidature.
    const cvUrl = data.cvUrl ?? profile.cvUrl;
    const cvFileName = data.cvFileName ?? profile.cvFileName;

    const existing = await prisma.application.findUnique({
      where: { offerId_studentId: { offerId: offer.id, studentId: profile.id } },
    });
    if (existing) return fail("Vous avez déjà postulé", 409);

    const application = await prisma.application.create({
      data: {
        offerId: offer.id,
        studentId: profile.id,
        status: "PENDING",
        coverLetter: data.coverLetter ?? null,
        cvUrl: cvUrl ?? null,
        cvFileName: cvFileName ?? null,
      },
    });

    return json(application, 201);
  } catch {
    return fail("Erreur serveur", 500);
  }
}
