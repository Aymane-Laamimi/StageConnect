import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { Application, StudentStats } from "../../types";
import { api, ApiError } from "../../lib/api";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Spinner,
  Alert,
  EmptyState,
} from "../../components/ui";
import { ApplicationStatusBadge } from "../../components/StatusBadge";

/** Carte de statistique : une étiquette, une valeur et une couleur d'accent. */
function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent: string;
}) {
  return (
    <Card>
      <CardBody className="space-y-1">
        <p className="text-sm text-slate-500">{label}</p>
        <p className={`text-3xl font-bold ${accent}`}>{value}</p>
      </CardBody>
    </Card>
  );
}

export default function StudentDashboard() {
  const [stats, setStats] = useState<StudentStats | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    Promise.all([
      api.get<StudentStats>("/api/student/stats"),
      api.get<Application[]>("/api/student/applications"),
    ])
      .then(([statsData, applicationsData]) => {
        if (cancelled) return;
        setStats(statsData);
        setApplications(applicationsData);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message =
          err instanceof ApiError
            ? err.message
            : "Impossible de charger votre tableau de bord.";
        setError(message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error) {
    return <Alert variant="error">{error}</Alert>;
  }

  const recent = applications.slice(0, 5);

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-slate-900">
            Tableau de bord
          </h1>
          <p className="text-slate-600">
            Vue d'ensemble de vos candidatures.
          </p>
        </div>
        <Link to="/offres">
          <Button>Parcourir les offres</Button>
        </Link>
      </header>

      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total"
          value={stats?.total ?? 0}
          accent="text-slate-900"
        />
        <StatCard
          label="En attente"
          value={stats?.pending ?? 0}
          accent="text-yellow-600"
        />
        <StatCard
          label="Acceptées"
          value={stats?.accepted ?? 0}
          accent="text-green-600"
        />
        <StatCard
          label="Refusées"
          value={stats?.rejected ?? 0}
          accent="text-red-600"
        />
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-slate-900">
            Dernières candidatures
          </h2>
          <Link to="/student/applications">
            <Button variant="outline" size="sm">
              Voir toutes mes candidatures
            </Button>
          </Link>
        </div>

        {recent.length === 0 ? (
          <EmptyState
            title="Aucune candidature pour le moment"
            description="Parcourez les offres de stage et postulez à celles qui vous intéressent."
            action={
              <Link to="/offres">
                <Button>Voir les offres</Button>
              </Link>
            }
          />
        ) : (
          <Card>
            <CardHeader>
              <p className="text-sm font-medium text-slate-600">
                {recent.length} candidature{recent.length > 1 ? "s" : ""}{" "}
                récente{recent.length > 1 ? "s" : ""}
              </p>
            </CardHeader>
            <ul className="divide-y divide-slate-100">
              {recent.map((app) => (
                <li
                  key={app.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                >
                  <div className="min-w-0 space-y-1">
                    <Link
                      to={`/offres/${app.offerId}`}
                      className="block truncate font-medium text-slate-900 hover:text-indigo-600"
                    >
                      {app.offer?.title ?? "Offre supprimée"}
                    </Link>
                    <p className="truncate text-sm text-slate-500">
                      {app.offer?.company?.companyName ?? "Entreprise inconnue"}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-slate-400">
                      {new Date(app.createdAt).toLocaleDateString("fr-FR")}
                    </span>
                    <ApplicationStatusBadge status={app.status} />
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </section>
    </div>
  );
}
