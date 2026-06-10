import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { CurrentUser } from "../../types";
import { api, ApiError } from "../../lib/api";
import { useAuth } from "../../context/AuthContext";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Input,
  Textarea,
  Alert,
} from "../../components/ui";

const profileSchema = z.object({
  companyName: z.string().trim().min(1, "Le nom de l'entreprise est requis."),
  sector: z.string().trim().optional(),
  website: z
    .string()
    .trim()
    .url("L'URL du site web est invalide.")
    .or(z.literal(""))
    .optional(),
  description: z
    .string()
    .trim()
    .max(4000, "La description est trop longue (4000 caractères max).")
    .optional(),
  city: z.string().trim().optional(),
});

type ProfileValues = z.infer<typeof profileSchema>;

export default function CompanyProfile() {
  const { user, refresh } = useAuth();
  const company = user?.company;

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      companyName: company?.companyName ?? "",
      sector: company?.sector ?? "",
      website: company?.website ?? "",
      description: company?.description ?? "",
      city: company?.city ?? "",
    },
  });

  // Réinitialise le formulaire dès que le profil entreprise est disponible / mis à jour.
  useEffect(() => {
    if (!company) return;
    reset({
      companyName: company.companyName ?? "",
      sector: company.sector ?? "",
      website: company.website ?? "",
      description: company.description ?? "",
      city: company.city ?? "",
    });
  }, [company, reset]);

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);
    setSuccess(false);

    const payload = {
      companyName: values.companyName.trim(),
      sector: values.sector?.trim() ? values.sector.trim() : null,
      website: values.website?.trim() ? values.website.trim() : null,
      description: values.description?.trim() ? values.description.trim() : null,
      city: values.city?.trim() ? values.city.trim() : null,
    };

    try {
      await api.put<CurrentUser>("/api/me", payload);
      await refresh();
      setSuccess(true);
    } catch (err: unknown) {
      setSubmitError(
        err instanceof ApiError
          ? err.message
          : "Impossible d'enregistrer votre profil."
      );
    }
  });

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header className="space-y-1">
        <h1 className="text-3xl font-bold text-foreground">
          Profil de l'entreprise
        </h1>
        <p className="text-muted-foreground">
          Ces informations sont visibles par les étudiants sur vos offres.
        </p>
      </header>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-foreground">
            Informations de l'entreprise
          </h2>
        </CardHeader>
        <CardBody>
          <form onSubmit={onSubmit} className="space-y-4">
            {success && (
              <Alert variant="success">
                Votre profil a bien été mis à jour.
              </Alert>
            )}
            {submitError && <Alert variant="error">{submitError}</Alert>}

            <Input
              label="Nom de l'entreprise"
              placeholder="Ex. Acme SAS"
              {...register("companyName")}
              error={errors.companyName?.message}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Secteur (optionnel)"
                placeholder="Ex. Technologie"
                {...register("sector")}
                error={errors.sector?.message}
              />
              <Input
                label="Ville (optionnel)"
                placeholder="Ex. Lyon"
                {...register("city")}
                error={errors.city?.message}
              />
            </div>

            <Input
              label="Site web (optionnel)"
              type="url"
              placeholder="https://exemple.com"
              {...register("website")}
              error={errors.website?.message}
            />

            <Textarea
              label="Description (optionnel)"
              rows={6}
              placeholder="Présentez votre entreprise, sa mission et sa culture…"
              {...register("description")}
              error={errors.description?.message}
            />

            <div className="pt-2">
              <Button type="submit" loading={isSubmitting}>
                Enregistrer
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
