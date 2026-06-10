import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { Offer } from "../../types";
import { api, ApiError } from "../../lib/api";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Input,
  Textarea,
  Select,
  Spinner,
  Alert,
} from "../../components/ui";

const offerSchema = z.object({
  title: z.string().trim().min(3, "Le titre est trop court (3 caractères min)."),
  description: z
    .string()
    .trim()
    .min(10, "La description est trop courte (10 caractères min)."),
  location: z.string().trim().min(1, "Le lieu est requis."),
  domain: z.string().trim().min(1, "Le domaine est requis."),
  duration: z.string().trim().min(1, "La durée est requise."),
  type: z.enum(["REMOTE", "ONSITE", "HYBRID"]),
  remuneration: z.string().trim().optional(),
  skills: z.string().trim().optional(),
  status: z.enum(["OPEN", "CLOSED"]),
  startDate: z.string().optional(),
});

type OfferValues = z.infer<typeof offerSchema>;

/** Convertit une date ISO en valeur compatible <input type="date"> (yyyy-mm-dd). */
function toDateInput(value?: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

const DEFAULT_VALUES: OfferValues = {
  title: "",
  description: "",
  location: "",
  domain: "",
  duration: "",
  type: "ONSITE",
  remuneration: "",
  skills: "",
  status: "OPEN",
  startDate: "",
};

export default function OfferForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<OfferValues>({
    resolver: zodResolver(offerSchema),
    defaultValues: DEFAULT_VALUES,
  });

  // En mode édition : charge l'offre et préremplit le formulaire.
  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    setLoadError(null);

    api
      .get<Offer>(`/api/offers/${id}`)
      .then((offer) => {
        if (cancelled) return;
        reset({
          title: offer.title,
          description: offer.description,
          location: offer.location,
          domain: offer.domain,
          duration: offer.duration,
          type: offer.type,
          remuneration: offer.remuneration ?? "",
          skills: offer.skills ?? "",
          status: offer.status,
          startDate: toDateInput(offer.startDate),
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setLoadError(
          err instanceof ApiError
            ? err.message
            : "Impossible de charger l'offre."
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, reset]);

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);

    // Normalise les champs optionnels : chaîne vide -> null.
    const payload = {
      title: values.title,
      description: values.description,
      location: values.location,
      domain: values.domain,
      duration: values.duration,
      type: values.type,
      status: values.status,
      remuneration: values.remuneration?.trim() ? values.remuneration.trim() : null,
      skills: values.skills?.trim() ? values.skills.trim() : null,
      startDate: values.startDate?.trim() ? values.startDate : null,
    };

    try {
      if (id) {
        await api.put(`/api/offers/${id}`, payload);
      } else {
        await api.post("/api/offers", payload);
      }
      navigate("/company/offers");
    } catch (err: unknown) {
      setSubmitError(
        err instanceof ApiError
          ? err.message
          : "Impossible d'enregistrer l'offre."
      );
    }
  });

  const backLink = (
    <Link
      to="/company/offers"
      className="text-sm font-medium text-foreground hover:underline"
    >
      ← Retour à mes offres
    </Link>
  );

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="space-y-6">
        {backLink}
        <Alert variant="error">{loadError}</Alert>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {backLink}

      <header className="space-y-1">
        <h1 className="text-3xl font-bold text-foreground">
          {isEdit ? "Modifier l'offre" : "Nouvelle offre"}
        </h1>
        <p className="text-muted-foreground">
          {isEdit
            ? "Mettez à jour les informations de votre offre de stage."
            : "Renseignez les informations de votre offre de stage."}
        </p>
      </header>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-foreground">
            Détails de l'offre
          </h2>
        </CardHeader>
        <CardBody>
          <form onSubmit={onSubmit} className="space-y-4">
            {submitError && <Alert variant="error">{submitError}</Alert>}

            <Input
              label="Titre"
              placeholder="Ex. Stage développeur web"
              {...register("title")}
              error={errors.title?.message}
            />

            <Textarea
              label="Description"
              rows={6}
              placeholder="Décrivez les missions, le contexte et les attendus du stage…"
              {...register("description")}
              error={errors.description?.message}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Lieu"
                placeholder="Ex. Paris"
                {...register("location")}
                error={errors.location?.message}
              />
              <Input
                label="Domaine"
                placeholder="Ex. Informatique"
                {...register("domain")}
                error={errors.domain?.message}
              />
              <Input
                label="Durée"
                placeholder="Ex. 6 mois"
                {...register("duration")}
                error={errors.duration?.message}
              />
              <Select
                label="Type"
                {...register("type")}
                error={errors.type?.message}
              >
                <option value="ONSITE">Sur site</option>
                <option value="REMOTE">À distance</option>
                <option value="HYBRID">Hybride</option>
              </Select>
              <Input
                label="Rémunération (optionnel)"
                placeholder="Ex. 600 € / mois"
                {...register("remuneration")}
                error={errors.remuneration?.message}
              />
              <Select
                label="Statut"
                {...register("status")}
                error={errors.status?.message}
              >
                <option value="OPEN">Ouverte</option>
                <option value="CLOSED">Fermée</option>
              </Select>
              <Input
                label="Date de début (optionnel)"
                type="date"
                {...register("startDate")}
                error={errors.startDate?.message}
              />
            </div>

            <Textarea
              label="Compétences recherchées (optionnel)"
              rows={3}
              placeholder="Séparez les compétences par des virgules. Ex. React, TypeScript, SQL"
              {...register("skills")}
              error={errors.skills?.message}
            />

            <div className="flex flex-wrap gap-3 pt-2">
              <Button type="submit" loading={isSubmitting}>
                {isEdit ? "Enregistrer les modifications" : "Publier l'offre"}
              </Button>
              <Link to="/company/offers">
                <Button type="button" variant="outline">
                  Annuler
                </Button>
              </Link>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
