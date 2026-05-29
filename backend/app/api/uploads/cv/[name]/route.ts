import { readFile } from "fs/promises";
import path from "path";
import { fail } from "@/lib/api";

// Sert les CV téléversés depuis public/uploads/cv/.
// On passe par une route API (et non le dossier public statique) pour que
// les fichiers écrits à l'exécution soient servis aussi bien en dev qu'en prod.

const CONTENT_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ name: string }> }
) {
  try {
    const { name } = await params;

    // Sécurité : empêcher toute traversée de répertoire.
    if (!/^[a-zA-Z0-9._-]+$/.test(name)) {
      return fail("Nom de fichier invalide", 400);
    }
    const safeName = path.basename(name);

    const filePath = path.join(process.cwd(), "public", "uploads", "cv", safeName);
    let data: Buffer;
    try {
      data = await readFile(filePath);
    } catch {
      return fail("Fichier introuvable", 404);
    }

    const ext = safeName.split(".").pop()?.toLowerCase() ?? "";
    const contentType = CONTENT_TYPES[ext] ?? "application/octet-stream";

    return new Response(new Uint8Array(data), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `inline; filename="${safeName}"`,
        "Cache-Control": "private, max-age=0, must-revalidate",
      },
    });
  } catch {
    return fail("Erreur serveur", 500);
  }
}
