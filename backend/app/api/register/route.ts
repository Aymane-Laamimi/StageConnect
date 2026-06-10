import bcrypt from "bcryptjs";
import { fail, json, readJson } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validation";

/**
 * POST /api/register (public)
 * Inscription d'un nouvel utilisateur (étudiant ou entreprise) avec son profil.
 */
export async function POST(req: Request) {
  try {
    const { data: body, res } = await readJson(req);
    if (res) return res;

    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return fail("Données invalides", 422, parsed.error.issues);
    }
    const data = parsed.data;

    // Vérifie l'unicité de l'email.
    const existing = await prisma.user.findUnique({
      where: { email: data.email },
    });
    if (existing) {
      return fail("Email déjà utilisé", 409);
    }

    const passwordHash = await bcrypt.hash(data.password, 10);

    if (data.role === "STUDENT") {
      await prisma.user.create({
        data: {
          email: data.email,
          passwordHash,
          role: "STUDENT",
          student: {
            create: {
              firstName: data.firstName!,
              lastName: data.lastName!,
            },
          },
        },
      });
    } else {
      await prisma.user.create({
        data: {
          email: data.email,
          passwordHash,
          role: "COMPANY",
          company: {
            create: {
              companyName: data.companyName!,
            },
          },
        },
      });
    }

    return json({ ok: true }, 201);
  } catch {
    return fail("Erreur serveur", 500);
  }
}
