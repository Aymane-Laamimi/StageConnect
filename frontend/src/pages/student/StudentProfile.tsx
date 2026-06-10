import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "../../context/AuthContext";
import { api, ApiError, API_URL } from "../../lib/api";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Input,
  Textarea,
  Spinner,
  Alert,
} from "../../components/ui";

// Miroir de studentProfileSchema côté backend.
const profileSchema = z.object({
  firstName: z.string().trim().min(1, "Prénom requis"),
  lastName: z.string().trim().min(1, "Nom requis"),
  phone: z.string().trim().max(30, "Numéro trop long").optional(),
  school: z.string().trim().max(200, "Texte trop long").optional(),
  fieldOfStudy: z.string().trim().max(200, "Texte trop long").optional(),
  bio: z.string().trim().max(2000, "Maximum 2000 caractères").optional(),
});

type ProfileValues = z.infer<typeof profileSchema>;

const ACCEPTED_CV_TYPES = ".pdf,.doc,.docx";
const MAX_CV_SIZE = 5 * 1024 * 1024; // 5 Mo

export default function StudentProfile() {
  const { user, loading: authLoading, refresh } = useAuth();
  const student = user?.student ?? null;

  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [cvUploading, setCvUploading] = useState(false);
  const [cvError, setCvError] = useState<string | null>(null);
  const [cvSuccess, setCvSuccess] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      phone: "",
      school: "",
      fieldOfStudy: "",
      bio: "",
    },
  });

  // Préremplit le formulaire dès que le profil étudiant est disponible.
  useEffect(() => {
    if (student) {
      reset({
        firstName: student.firstName ?? "",
        lastName: student.lastName ?? "",
        phone: student.phone ?? "",
        school: student.school ?? "",
        fieldOfStudy: student.fieldOfStudy ?? "",
        bio: student.bio ?? "",
      });
    }
  }, [student, reset]);

  const onSubmit = handleSubmit(async (values) => {
    setProfileError(null);
    setProfileSuccess(null);
    try {
      await api.put("/api/me", values);
      await refresh();
      setProfileSuccess("Votre profil a été mis à jour.");
    } catch (err: unknown) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Impossible de mettre à jour le profil.";
      setProfileError(message);
    }
  });

  const onCvChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCvError(null);
    setCvSuccess(null);

    if (file.size > MAX_CV_SIZE) {
      setCvError("Le fichier dépasse la taille maximale de 5 Mo.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setCvUploading(true);
    try {
      await api.post("/api/upload/cv", formData);
      await refresh();
      setCvSuccess("Votre CV a été téléversé avec succès.");
    } catch (err: unknown) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Impossible de téléverser le CV.";
      setCvError(message);
    } finally {
      setCvUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  if (authLoading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!student) {
    return (
      <Alert variant="error">
        Profil étudiant introuvable. Veuillez vous reconnecter.
      </Alert>
    );
  }

  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <h1 className="text-3xl font-bold text-foreground">Mon profil</h1>
        <p className="text-muted-foreground">
          Mettez à jour vos informations personnelles et votre CV.
        </p>
      </header>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-foreground">
            Informations
          </h2>
        </CardHeader>
        <CardBody>
          <form onSubmit={onSubmit} className="space-y-4">
            {profileError && <Alert variant="error">{profileError}</Alert>}
            {profileSuccess && (
              <Alert variant="success">{profileSuccess}</Alert>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Prénom"
                {...register("firstName")}
                error={errors.firstName?.message}
              />
              <Input
                label="Nom"
                {...register("lastName")}
                error={errors.lastName?.message}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Téléphone"
                placeholder="Ex. 06 12 34 56 78"
                {...register("phone")}
                error={errors.phone?.message}
              />
              <Input
                label="École / Université"
                placeholder="Ex. Université de Lyon"
                {...register("school")}
                error={errors.school?.message}
              />
            </div>

            <Input
              label="Domaine d'études"
              placeholder="Ex. Informatique"
              {...register("fieldOfStudy")}
              error={errors.fieldOfStudy?.message}
            />

            <Textarea
              label="Présentation"
              rows={5}
              placeholder="Quelques mots sur votre parcours et vos objectifs…"
              {...register("bio")}
              error={errors.bio?.message}
            />

            <div className="pt-2">
              <Button type="submit" loading={isSubmitting}>
                Enregistrer les modifications
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-foreground">
            Curriculum vitae
          </h2>
        </CardHeader>
        <CardBody className="space-y-4">
          {cvError && <Alert variant="error">{cvError}</Alert>}
          {cvSuccess && <Alert variant="success">{cvSuccess}</Alert>}

          {student.cvUrl ? (
            <p className="text-sm text-muted-foreground">
              CV actuel :{" "}
              <a
                href={`${API_URL}${student.cvUrl}`}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-foreground hover:underline"
              >
                {student.cvFileName ?? "Voir le CV"}
              </a>
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">
              Aucun CV téléversé pour le moment.
            </p>
          )}

          <div className="flex flex-col gap-2">
            <label
              htmlFor="cv-file"
              className="text-sm font-medium text-foreground/80"
            >
              {student.cvUrl ? "Remplacer le CV" : "Téléverser un CV"} (PDF,
              DOC, DOCX — 5 Mo max.)
            </label>
            <input
              id="cv-file"
              ref={fileInputRef}
              type="file"
              accept={ACCEPTED_CV_TYPES}
              disabled={cvUploading}
              onChange={(e) => void onCvChange(e)}
              className="block w-full text-sm text-muted-foreground file:mr-4 file:rounded-lg file:border-0 file:bg-foreground file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-foreground/90 disabled:opacity-50"
            />
            {cvUploading && (
              <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                <Spinner size="sm" /> Téléversement en cours…
              </span>
            )}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
