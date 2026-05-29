import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { CompanyStats, Offer, OfferType } from "../../types";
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
import { OfferStatusBadge, offerTypeLabel } from "../../components/StatusBadge";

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

export default function CompanyDashboard() {
  const [stats, setStats] = useState<CompanyStats | null>(null);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    Promise.all([
      api.get<CompanyStats>("/api/company/stats"),
      api.get<Offer[]>("/api/company/offers"),
    ])
      .then(([statsData, offersData]) => {
        if (cancelled) return;
        setStats(statsData);
        setOffers(offersData);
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

  const recent = offers.slice(0, 5);

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-slate-900">
            Tableau de bord entreprise
          </h1>
          <p className="text-slate-600">
            Vue d'ensemble de vos offres et de vos candidatures.
          </p>
        </div>
        <Link to="/company/offers/new">
          <Button>Publier une offre</Button>
        </Link>
      </header>

      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          label="Offres"
          value={stats?.offers ?? 0}
          accent="text-slate-900"
        />
        <StatCard
          label="Offres ouvertes"
          value={stats?.openOffers ?? 0}
          accent="text-indigo-600"
        />
        <StatCard
          label="Candidatures"
          value={stats?.applications ?? 0}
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
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-slate-900">
            Dernières offres
          </h2>
          <Link to="/company/offers">
            <Button variant="outline" size="sm">
              Voir toutes mes offres
            </Button>
          </Link>
        </div>

        {recent.length === 0 ? (
          <EmptyState
            title="Aucune offre publiée pour le moment"
            description="Publiez votre première offre de stage pour commencer à recevoir des candidatures."
            action={
              <Link to="/company/offers/new">
                <Button>Publier une offre</Button>
              </Link>
            }
          />
        ) : (
          <Card>
            <CardHeader>
              <p className="text-sm font-medium text-slate-600">
                {recent.length} offre{recent.length > 1 ? "s" : ""} récente
                {recent.length > 1 ? "s" : ""}
              </p>
            </CardHeader>
            <ul className="divide-y divide-slate-100">
              {recent.map((offer) => (
                <li
                  key={offer.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                >
                  <div className="min-w-0 space-y-1">
                    <Link
                      to={`/company/offers/${offer.id}/edit`}
                      className="block truncate font-medium text-slate-900 hover:text-indigo-600"
                    >
                      {offer.title}
                    </Link>
                    <p className="truncate text-sm text-slate-500">
                      {offerTypeLabel(offer.type as OfferType)} ·{" "}
                      {offer.applicationCount ?? 0} candidature
                      {(offer.applicationCount ?? 0) > 1 ? "s" : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <Link
                      to={`/company/offers/${offer.id}/applications`}
                      className="text-sm font-medium text-indigo-600 hover:underline"
                    >
                      Candidatures
                    </Link>
                    <OfferStatusBadge status={offer.status} />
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
