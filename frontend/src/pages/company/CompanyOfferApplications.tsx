import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { Application, ApplicationStatus } from "../../types";
import { api, ApiError, API_URL } from "../../lib/api";
import {
  Card,
  CardBody,
  CardHeader,
  Select,
  Spinner,
  Alert,
  EmptyState,
} from "../../components/ui";
import { ApplicationStatusBadge } from "../../components/StatusBadge";

const STATUS_OPTIONS: { value: ApplicationStatus; label: string }[] = [
  { value: "PENDING", label: "En attente" },
  { value: "REVIEWED", label: "Examinée" },
  { value: "ACCEPTED", label: "Acceptée" },
  { value: "REJECTED", label: "Refusée" },
];

/** Met en forme une date ISO en date locale française. */
function formatDate(value?: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function CompanyOfferApplications() {
  const { id } = useParams();

  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    api
      .get<Application[]>(`/api/company/applications?offerId=${id}`)
      .then((data) => {
        if (!cancelled) setApplications(data);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(
          err instanceof ApiError
            ? err.message
            : "Impossible de charger les candidatures."
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const onStatusChange = async (
    application: Application,
    status: ApplicationStatus
  ) => {
    setActionError(null);
    setUpdatingId(application.id);
    try {
      const updated = await api.patch<Application>(
        `/api/applications/${application.id}`,
        { status }
      );
      setApplications((prev) =>
        prev.map((a) =>
          a.id === application.id ? { ...a, status: updated.status } : a
        )
      );
    } catch (err: unknown) {
      setActionError(
        err instanceof ApiError
          ? err.message
          : "Impossible de mettre à jour le statut."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const backLink = (
    <Link
      to="/company/offers"
      className="text-sm font-medium text-foreground hover:underline"
    >
      ← Retour à mes offres
    </Link>
  );

  return (
    <div className="space-y-6">
      {backLink}

      <header className="space-y-1">
        <h1 className="text-3xl font-bold text-foreground">
          Candidatures reçues
        </h1>
        <p className="text-muted-foreground">
          Consultez et mettez à jour le statut des candidatures pour cette
          offre.
        </p>
      </header>

      {actionError && <Alert variant="error">{actionError}</Alert>}

      {loading ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : error ? (
        <Alert variant="error">{error}</Alert>
      ) : applications.length === 0 ? (
        <EmptyState
          title="Aucune candidature pour le moment"
          description="Vous n'avez pas encore reçu de candidature pour cette offre."
        />
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const fullName =
              `${app.student?.firstName ?? ""} ${app.student?.lastName ?? ""}`.trim() ||
              "Candidat inconnu";
            return (
              <Card key={app.id}>
                <CardHeader className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <p className="font-semibold text-foreground">{fullName}</p>
                    {app.student?.email && (
                      <a
                        href={`mailto:${app.student.email}`}
                        className="block truncate text-sm text-foreground hover:underline"
                      >
                        {app.student.email}
                      </a>
                    )}
                    <p className="text-xs text-muted-foreground/70">
                      Candidaté le {formatDate(app.createdAt)}
                    </p>
                  </div>
                  <ApplicationStatusBadge status={app.status} />
                </CardHeader>
                <CardBody className="space-y-4">
                  <div className="space-y-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground/70">
                      Lettre de motivation
                    </p>
                    {app.coverLetter ? (
                      <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/80">
                        {app.coverLetter}
                      </p>
                    ) : (
                      <p className="text-sm italic text-muted-foreground/70">
                        Aucune lettre de motivation fournie.
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground/70">
                        CV
                      </p>
                      {app.cvUrl ? (
                        <a
                          href={`${API_URL}${app.cvUrl}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm font-medium text-foreground hover:underline"
                        >
                          📄 {app.cvFileName ?? "Télécharger le CV"}
                        </a>
                      ) : (
                        <p className="text-sm italic text-muted-foreground/70">
                          Aucun CV fourni.
                        </p>
                      )}
                    </div>

                    <div className="w-48">
                      <Select
                        label="Statut de la candidature"
                        value={app.status}
                        disabled={updatingId === app.id}
                        onChange={(e) =>
                          onStatusChange(
                            app,
                            e.target.value as ApplicationStatus
                          )
                        }
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
