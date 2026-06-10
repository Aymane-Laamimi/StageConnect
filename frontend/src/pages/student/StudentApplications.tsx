import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { Application } from "../../types";
import { api, ApiError } from "../../lib/api";
import {
  Button,
  Card,
  CardHeader,
  Spinner,
  Alert,
  EmptyState,
} from "../../components/ui";
import { ApplicationStatusBadge } from "../../components/StatusBadge";

export default function StudentApplications() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Id de la candidature en cours de retrait (désactive le bouton concerné).
  const [removingId, setRemovingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.get<Application[]>("/api/student/applications");
      setApplications(data);
    } catch (err: unknown) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Impossible de charger vos candidatures.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const onWithdraw = async (app: Application) => {
    const confirmed = window.confirm(
      `Voulez-vous vraiment retirer votre candidature pour « ${
        app.offer?.title ?? "cette offre"
      } » ?`
    );
    if (!confirmed) return;

    setRemovingId(app.id);
    setError(null);
    try {
      await api.del(`/api/applications/${app.id}`);
      await load();
    } catch (err: unknown) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Impossible de retirer cette candidature.";
      setError(message);
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <h1 className="text-3xl font-bold text-foreground">Mes candidatures</h1>
        <p className="text-muted-foreground">
          Suivez l'état de vos candidatures et retirez celles que vous
          souhaitez annuler.
        </p>
      </header>

      {error && <Alert variant="error">{error}</Alert>}

      {loading ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : applications.length === 0 ? (
        <EmptyState
          title="Aucune candidature"
          description="Vous n'avez pas encore postulé à une offre de stage."
          action={
            <Link to="/offres">
              <Button>Voir les offres</Button>
            </Link>
          }
        />
      ) : (
        <Card>
          <CardHeader>
            <p className="text-sm font-medium text-muted-foreground">
              {applications.length} candidature
              {applications.length > 1 ? "s" : ""}
            </p>
          </CardHeader>
          <ul className="divide-y divide-foreground/10">
            {applications.map((app) => (
              <li
                key={app.id}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
              >
                <div className="min-w-0 space-y-1">
                  <Link
                    to={`/offres/${app.offerId}`}
                    className="block truncate font-medium text-foreground hover:text-foreground"
                  >
                    {app.offer?.title ?? "Offre supprimée"}
                  </Link>
                  <p className="truncate text-sm text-muted-foreground">
                    {app.offer?.company?.companyName ?? "Entreprise inconnue"}
                  </p>
                  <p className="text-xs text-muted-foreground/70">
                    Postulé le{" "}
                    {new Date(app.createdAt).toLocaleDateString("fr-FR")}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <ApplicationStatusBadge status={app.status} />
                  <Button
                    variant="danger"
                    size="sm"
                    loading={removingId === app.id}
                    disabled={removingId !== null}
                    onClick={() => void onWithdraw(app)}
                  >
                    Retirer
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
