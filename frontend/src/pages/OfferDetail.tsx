import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { Offer, OfferType } from "../types";
import { api, ApiError } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Badge,
  Textarea,
  Spinner,
  Alert,
  EmptyState,
} from "../components/ui";
import { OfferStatusBadge, offerTypeLabel } from "../components/StatusBadge";

const applySchema = z.object({
  coverLetter: z
    .string()
    .trim()
    .max(4000, "La lettre de motivation est trop longue (4000 caractères max).")
    .optional(),
});
type ApplyValues = z.infer<typeof applySchema>;

/** Met en forme une date ISO en date locale française. */
function formatDate(value?: string | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** Découpe une chaîne de compétences (séparées par virgules) en tableau. */
function parseSkills(skills?: string | null): string[] {
  if (!skills) return [];
  return skills
    .split(/[,;\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col">
      <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
        {label}
      </span>
      <span className="text-sm text-slate-800">{value}</span>
    </div>
  );
}

/** Bloc candidature affiché selon l'état de connexion / le rôle. */
function ApplicationSection({
  offer,
  onApplied,
}: {
  offer: Offer;
  onApplied: () => void;
}) {
  const { user } = useAuth();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ApplyValues>({ resolver: zodResolver(applySchema) });

  // Visiteur non connecté.
  if (!user) {
    return (
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-slate-900">Candidature</h2>
        </CardHeader>
        <CardBody className="space-y-3">
          <Alert variant="info">
            Connectez-vous pour postuler à cette offre.
          </Alert>
          <Link to="/login">
            <Button>Connectez-vous pour postuler</Button>
          </Link>
        </CardBody>
      </Card>
    );
  }

  // Entreprise : pas de candidature possible.
  if (user.role === "COMPANY") {
    return (
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-slate-900">Candidature</h2>
        </CardHeader>
        <CardBody>
          <Alert variant="info">
            Les comptes entreprise ne peuvent pas postuler aux offres.
          </Alert>
        </CardBody>
      </Card>
    );
  }

  // Étudiant ayant déjà postulé.
  if (offer.hasApplied) {
    return (
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-slate-900">Candidature</h2>
        </CardHeader>
        <CardBody className="flex flex-col items-start gap-3">
          <Badge tone="green">Déjà postulé</Badge>
          <p className="text-sm text-slate-600">
            Vous avez déjà candidaté à cette offre. Retrouvez le suivi dans vos
            candidatures.
          </p>
          <Button disabled>Postuler</Button>
        </CardBody>
      </Card>
    );
  }

  // Étudiant : succès après envoi.
  if (success) {
    return (
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-slate-900">Candidature</h2>
        </CardHeader>
        <CardBody>
          <Alert variant="success">
            Votre candidature a bien été envoyée. Vous pouvez suivre son état
            dans votre espace étudiant.
          </Alert>
        </CardBody>
      </Card>
    );
  }

  // Offre fermée : on informe l'étudiant.
  if (offer.status !== "OPEN") {
    return (
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-slate-900">Candidature</h2>
        </CardHeader>
        <CardBody>
          <Alert variant="warning">
            Cette offre est fermée et n'accepte plus de candidatures.
          </Alert>
        </CardBody>
      </Card>
    );
  }

  // Étudiant : formulaire de candidature.
  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);
    try {
      await api.post(`/api/offers/${offer.id}/apply`, {
        coverLetter: values.coverLetter?.trim() || null,
      });
      setSuccess(true);
      onApplied();
    } catch (err: unknown) {
      setSubmitError(
        err instanceof ApiError
          ? err.message
          : "Impossible d'envoyer votre candidature."
      );
    }
  });

  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold text-slate-900">Postuler</h2>
      </CardHeader>
      <CardBody>
        <form onSubmit={onSubmit} className="space-y-4">
          {submitError && <Alert variant="error">{submitError}</Alert>}
          <Textarea
            label="Lettre de motivation (optionnelle)"
            rows={6}
            placeholder="Présentez votre motivation pour ce stage…"
            {...register("coverLetter")}
            error={errors.coverLetter?.message}
          />
          <Button type="submit" loading={isSubmitting}>
            Postuler
          </Button>
        </form>
      </CardBody>
    </Card>
  );
}

export default function OfferDetail() {
  const { id } = useParams();

  const [offer, setOffer] = useState<Offer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    setNotFound(false);

    api
      .get<Offer>(`/api/offers/${id}`)
      .then((data) => {
        if (!cancelled) setOffer(data);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 404) {
          setNotFound(true);
        } else {
          setError(
            err instanceof ApiError
              ? err.message
              : "Impossible de charger l'offre."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const backLink = (
    <Link to="/offres" className="text-sm font-medium text-indigo-600 hover:underline">
      ← Retour aux offres
    </Link>
  );

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="space-y-6">
        {backLink}
        <EmptyState
          title="Offre introuvable"
          description="Cette offre n'existe pas ou a été supprimée."
          action={
            <Link to="/offres">
              <Button variant="outline">Voir toutes les offres</Button>
            </Link>
          }
        />
      </div>
    );
  }

  if (error || !offer) {
    return (
      <div className="space-y-6">
        {backLink}
        <Alert variant="error">{error ?? "Une erreur est survenue."}</Alert>
      </div>
    );
  }

  const skills = parseSkills(offer.skills);
  const startDate = formatDate(offer.startDate);

  return (
    <div className="space-y-6">
      {backLink}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardBody className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <h1 className="text-2xl font-bold text-slate-900">
                    {offer.title}
                  </h1>
                  {offer.company?.companyName && (
                    <p className="text-slate-600">
                      {offer.company.companyName}
                      {offer.company.city ? ` · ${offer.company.city}` : ""}
                    </p>
                  )}
                </div>
                <OfferStatusBadge status={offer.status} />
              </div>

              <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
                <InfoRow label="Lieu" value={offer.location} />
                <InfoRow
                  label="Type"
                  value={offerTypeLabel(offer.type as OfferType)}
                />
                <InfoRow label="Domaine" value={offer.domain} />
                <InfoRow label="Durée" value={offer.duration} />
                {offer.remuneration && (
                  <InfoRow label="Rémunération" value={offer.remuneration} />
                )}
                {startDate && (
                  <InfoRow label="Date de début" value={startDate} />
                )}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold text-slate-900">
                Description du stage
              </h2>
            </CardHeader>
            <CardBody>
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {offer.description}
              </p>
            </CardBody>
          </Card>

          {skills.length > 0 && (
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold text-slate-900">
                  Compétences recherchées
                </h2>
              </CardHeader>
              <CardBody>
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <Badge key={skill} tone="indigo">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </CardBody>
            </Card>
          )}

          {offer.company && (
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold text-slate-900">
                  À propos de l'entreprise
                </h2>
              </CardHeader>
              <CardBody className="space-y-2 text-sm text-slate-700">
                <p className="font-medium text-slate-800">
                  {offer.company.companyName}
                </p>
                {offer.company.sector && <p>Secteur : {offer.company.sector}</p>}
                {offer.company.city && <p>Ville : {offer.company.city}</p>}
              </CardBody>
            </Card>
          )}
        </div>

        <div className="lg:col-span-1">
          <ApplicationSection
            offer={offer}
            onApplied={() => setOffer((prev) => (prev ? { ...prev, hasApplied: true } : prev))}
          />
        </div>
      </div>
    </div>
  );
}
