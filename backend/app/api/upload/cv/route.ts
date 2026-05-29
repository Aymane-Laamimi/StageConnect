import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { fail, json, requireRole, getStudentProfile } from "@/lib/api";
import { prisma } from "@/lib/prisma";

// Extensions et types MIME autorisés pour les CV.
const EXTENSIONS_AUTORISEES = ["pdf", "doc", "docx"] as const;
const MIME_AUTORISES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
const TAILLE_MAX = 5 * 1024 * 1024; // 5 Mo

export async function POST(req: Request) {
  try {
    // Authentification : seul un étudiant peut téléverser un CV.
    const { user, res } = await requireRole("STUDENT");
    if (res) return res;

    // Profil étudiant requis.
    const profile = await getStudentProfile(user.id);
    if (!profile) {
      return fail("Profil étudiant introuvable", 400);
    }

    // Lecture du fichier dans le corps multipart/form-data.
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return fail("Aucun fichier", 400);
    }

    // Validation de la taille.
    if (file.size > TAILLE_MAX) {
      return fail("Fichier trop volumineux, max 5 Mo", 413);
    }

    // Détermination de l'extension d'origine (en minuscules).
    const extension = (file.name.split(".").pop() ?? "").toLowerCase();

    // Validation du format : extension ET/OU type MIME.
    const extensionValide = (EXTENSIONS_AUTORISEES as readonly string[]).includes(
      extension
    );
    const mimeValide = MIME_AUTORISES.includes(file.type);
    if (!extensionValide && !mimeValide) {
      return fail("Format non supporté", 415);
    }

    // Génération d'un nom de fichier unique.
    const extensionFinale = extensionValide
      ? extension
      : file.type === "application/pdf"
        ? "pdf"
        : file.type === "application/msword"
          ? "doc"
          : "docx";
    const nomUnique = `${randomUUID()}.${extensionFinale}`;

    // Écriture du fichier sur le disque.
    const dir = path.join(process.cwd(), "public", "uploads", "cv");
    await mkdir(dir, { recursive: true });
    const bytes = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(dir, nomUnique), bytes);

    // Mise à jour du profil étudiant.
    // URL servie via la route API (fonctionne en dev ET en production).
    const cvUrl = `/api/uploads/cv/${nomUnique}`;
    await prisma.studentProfile.update({
      where: { id: profile.id },
      data: { cvUrl, cvFileName: file.name },
    });

    return json({ url: cvUrl, fileName: file.name });
  } catch {
    return fail("Erreur serveur", 500);
  }
}
