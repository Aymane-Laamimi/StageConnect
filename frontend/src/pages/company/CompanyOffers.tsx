import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { Offer, OfferType } from "../../types";
import { api, ApiError } from "../../lib/api";
import {
  Button,
  Card,
  CardBody,
  Spinner,
  Alert,
  EmptyState,
} from "../../components/ui";
import { OfferStatusBadge } from "../../components/StatusBadge";
import { offerTypeLabel } from "../../components/statusLabels";

export default function CompanyOffers() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const load = () => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    api
      .get<Offer[]>("/api/company/offers")
      .then((data) => {
        if (!cancelled) setOffers(data);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message =
          err instanceof ApiError
            ? err.message
            : "Impossible de charger vos offres.";
        setError(message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  };

  useEffect(load, []);

  const onDelete = async (offer: Offer) => {
    const confirmed = window.confirm(
      `Voulez-vous vraiment supprimer l'offre « ${offer.title} » ? Cette action est irréversible.`
    );
    if (!confirmed) return;

    setActionError(null);
    setDeletingId(offer.id);
    try {
      await api.del(`/api/offers/${offer.id}`);
      load();
    } catch (err: unknown) {
      setActionError(
        err instanceof ApiError
          ? err.message
          : "Impossible de supprimer l'offre."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-foreground">Mes offres</h1>
          <p className="text-muted-foreground">
            Gérez vos offres de stage et leurs candidatures.
          </p>
        </div>
        <Link to="/company/offers/new">
          <Button>Nouvelle offre</Button>
        </Link>
      </header>

      {actionError && <Alert variant="error">{actionError}</Alert>}

      {loading ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : error ? (
        <Alert variant="error">{error}</Alert>
      ) : offers.length === 0 ? (
        <EmptyState
          title="Aucune offre publiée"
          description="Publiez votre première offre de stage pour commencer à recevoir des candidatures."
          action={
            <Link to="/company/offers/new">
              <Button>Nouvelle offre</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {offers.map((offer) => {
            const count = offer.applicationCount ?? 0;
            return (
              <Card key={offer.id}>
                <CardBody className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-lg font-semibold text-foreground">
                        {offer.title}
                      </h2>
                      <OfferStatusBadge status={offer.status} />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {offerTypeLabel(offer.type as OfferType)} · 📍{" "}
                      {offer.location} · ⏳ {offer.duration}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {count} candidature{count > 1 ? "s" : ""} reçue
                      {count > 1 ? "s" : ""}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link to={`/company/offers/${offer.id}/edit`}>
                      <Button variant="outline" size="sm">
                        Modifier
                      </Button>
                    </Link>
                    <Link to={`/company/offers/${offer.id}/applications`}>
                      <Button variant="secondary" size="sm">
                        Candidatures ({count})
                      </Button>
                    </Link>
                    <Button
                      variant="danger"
                      size="sm"
                      loading={deletingId === offer.id}
                      onClick={() => onDelete(offer)}
                    >
                      Supprimer
                    </Button>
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
