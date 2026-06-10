import { useEffect, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Briefcase, Building2, Clock, MapPin, Wallet } from "lucide-react";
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
  ContainerScroll,
  FallingSymbolsBackground,
} from "../components/ui";
import { OfferStatusBadge } from "../components/StatusBadge";
import { offerTypeLabel } from "../components/statusLabels";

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
      <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground/70">
        {label}
      </span>
      <span className="text-sm text-foreground">{value}</span>
    </div>
  );
}

/** Contenu complet de l'offre affiché dans la carte animée au scroll. */
function OfferScrollPreview({
  offer,
  onApplied,
}: {
  offer: Offer;
  onApplied: () => void;
}) {
  const startDate = formatDate(offer.startDate);
  const skills = parseSkills(offer.skills);

  const details = [
    { icon: MapPin, label: "Lieu", value: offer.location },
    { icon: Briefcase, label: "Type", value: offerTypeLabel(offer.type as OfferType) },
    { icon: Building2, label: "Domaine", value: offer.domain },
    { icon: Clock, label: "Durée", value: offer.duration },
    ...(offer.remuneration
      ? [{ icon: Wallet, label: "Rémunération", value: offer.remuneration }]
      : []),
  ];

  return (
    <div className="flex h-full flex-col rounded-xl border border-foreground/10 bg-card p-5 md:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-foreground md:text-3xl">{offer.title}</h2>
          {offer.company?.companyName && (
            <p className="text-muted-foreground md:text-lg">
              {offer.company.companyName}
              {offer.company.city ? ` · ${offer.company.city}` : ""}
            </p>
          )}
        </div>
        <OfferStatusBadge status={offer.status} />
      </div>

      <div className="mb-8 grid gap-4 border-t border-foreground/10 pt-6 sm:grid-cols-2 lg:grid-cols-3">
        {details.map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted">
              <Icon className="h-4 w-4 text-muted-foreground" />
            </div>
            <InfoRow label={label} value={value} />
          </div>
        ))}
        {startDate && (
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted">
              <Clock className="h-4 w-4 text-muted-foreground" />
            </div>
            <InfoRow label="Date de début" value={startDate} />
          </div>
        )}
      </div>

      <section className="mb-8 border-t border-foreground/10 pt-6">
        <h3 className="mb-3 text-lg font-semibold text-foreground">
          Description du stage
        </h3>
        <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/80 md:text-base">
          {offer.description}
        </p>
      </section>

      {skills.length > 0 && (
        <section className="mb-8 border-t border-foreground/10 pt-6">
          <h3 className="mb-3 text-lg font-semibold text-foreground">
            Compétences recherchées
          </h3>
          <div className="flex flex-wrap gap-2">
            {skills.map((skill) => (
              <Badge key={skill} tone="indigo">
                {skill}
              </Badge>
            ))}
          </div>
        </section>
      )}

      {offer.company && (
        <section className="mb-8 border-t border-foreground/10 pt-6">
          <h3 className="mb-3 text-lg font-semibold text-foreground">
            À propos de l'entreprise
          </h3>
          <div className="space-y-2 text-sm text-foreground/80 md:text-base">
            <p className="font-medium text-foreground">{offer.company.companyName}</p>
            {offer.company.sector && <p>Secteur : {offer.company.sector}</p>}
            {offer.company.city && <p>Ville : {offer.company.city}</p>}
          </div>
        </section>
      )}

      <section className="border-t border-foreground/10 pt-6">
        <ApplicationSection offer={offer} onApplied={onApplied} embedded />
      </section>
    </div>
  );
}

/** Bloc candidature affiché selon l'état de connexion / le rôle. */
function ApplicationSection({
  offer,
  onApplied,
  embedded = false,
}: {
  offer: Offer;
  onApplied: () => void;
  embedded?: boolean;
}) {
  const { user } = useAuth();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ApplyValues>({ resolver: zodResolver(applySchema) });

  const wrap = (title: string, content: ReactNode) => {
    if (embedded) {
      return (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-foreground">{title}</h3>
          {content}
        </div>
      );
    }
    return (
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-foreground">{title}</h2>
        </CardHeader>
        <CardBody>{content}</CardBody>
      </Card>
    );
  };

  // Visiteur non connecté.
  if (!user) {
    return wrap(
      "Candidature",
      <div className="space-y-3">
        <Alert variant="info">Connectez-vous pour postuler à cette offre.</Alert>
        <Link to="/login">
          <Button>Connectez-vous pour postuler</Button>
        </Link>
      </div>
    );
  }

  // Entreprise : pas de candidature possible.
  if (user.role === "COMPANY") {
    return wrap(
      "Candidature",
      <Alert variant="info">
        Les comptes entreprise ne peuvent pas postuler aux offres.
      </Alert>
    );
  }

  // Étudiant ayant déjà postulé.
  if (offer.hasApplied) {
    return wrap(
      "Candidature",
      <div className="flex flex-col items-start gap-3">
        <Badge tone="green">Déjà postulé</Badge>
        <p className="text-sm text-muted-foreground">
          Vous avez déjà candidaté à cette offre. Retrouvez le suivi dans vos
          candidatures.
        </p>
        <Button disabled>Postuler</Button>
      </div>
    );
  }

  // Étudiant : succès après envoi.
  if (success) {
    return wrap(
      "Candidature",
      <Alert variant="success">
        Votre candidature a bien été envoyée. Vous pouvez suivre son état dans
        votre espace étudiant.
      </Alert>
    );
  }

  // Offre fermée : on informe l'étudiant.
  if (offer.status !== "OPEN") {
    return wrap(
      "Candidature",
      <Alert variant="warning">
        Cette offre est fermée et n'accepte plus de candidatures.
      </Alert>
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

  return wrap(
    "Postuler",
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
    <Link to="/offres" className="text-sm font-medium text-foreground hover:underline">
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

  return (
    <div className="relative w-full overflow-hidden">
      <div className="pointer-events-none absolute inset-0 z-0">
        <FallingSymbolsBackground
          className="h-full w-full min-h-full"
          outerVignette={false}
        />
      </div>
      <div className="relative z-10 mx-auto max-w-7xl px-6 pb-16 pt-24 md:px-12">
        <Link
          to="/offres"
          className="mb-8 inline-block text-sm font-medium text-white/80 transition-colors hover:text-white"
        >
          ← Retour aux offres
        </Link>

        <ContainerScroll
          titleComponent={
            <>
              <p className="mb-2 font-mono text-sm text-white/60">Offre de stage</p>
              <h1 className="font-display text-3xl font-semibold text-white md:text-5xl lg:text-6xl">
                {offer.title}
              </h1>
              {offer.company?.companyName && (
                <p className="mt-3 text-lg text-white/70 md:text-xl">
                  {offer.company.companyName}
                  {offer.company.city ? ` · ${offer.company.city}` : ""}
                </p>
              )}
            </>
          }
        >
          <OfferScrollPreview
            offer={offer}
            onApplied={() =>
              setOffer((prev) => (prev ? { ...prev, hasApplied: true } : prev))
            }
          />
        </ContainerScroll>
      </div>
    </div>
  );
}
