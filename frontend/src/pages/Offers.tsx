import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import type { Offer, OfferType } from "../types";
import { api, ApiError } from "../lib/api";
import {
  Button,
  Card,
  CardBody,
  Input,
  Select,
  Spinner,
  Alert,
  EmptyState,
  GlowCard,
} from "../components/ui";
import { PageHeader } from "../components/PageHeader";
import { OfferStatusBadge } from "../components/StatusBadge";
import { offerTypeLabel } from "../components/statusLabels";

function buildQuery(params: {
  q: string;
  domain: string;
  type: string;
  location: string;
}): string {
  const search = new URLSearchParams();
  if (params.q.trim()) search.set("q", params.q.trim());
  if (params.domain.trim()) search.set("domain", params.domain.trim());
  if (params.type) search.set("type", params.type);
  if (params.location.trim()) search.set("location", params.location.trim());
  const str = search.toString();
  return str ? `?${str}` : "";
}

function excerpt(text: string, max = 160): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max).trimEnd()}…`;
}

export default function Offers() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [q, setQ] = useState(() => searchParams.get("q") ?? "");
  const [domain, setDomain] = useState(() => searchParams.get("domain") ?? "");
  const [type, setType] = useState(() => searchParams.get("type") ?? "");
  const [location, setLocation] = useState(
    () => searchParams.get("location") ?? ""
  );

  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const query = searchParams.toString();
    api
      .get<Offer[]>(`/api/offers${query ? `?${query}` : ""}`)
      .then((data) => {
        if (!cancelled) setOffers(data);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message =
          err instanceof ApiError
            ? err.message
            : "Impossible de charger les offres.";
        setError(message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  const onReset = () => {
    setQ("");
    setDomain("");
    setType("");
    setLocation("");
    setSearchParams({});
  };

  const glassCardClass =
    "border-white/45 bg-white/35 shadow-[0_18px_60px_rgba(15,23,42,0.12)] backdrop-blur-2xl";

  return (
    <div className="space-y-10">
      <PageHeader
        title="Offres de stage"
        description="Parcourez les offres ouvertes et filtrez par domaine, type ou lieu."
      />

      <Card className={glassCardClass}>
        <CardBody>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSearchParams(buildQuery({ q, domain, type, location }));
            }}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <Input
              label="Recherche"
              placeholder="Mot-clé, intitulé…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <Input
              label="Domaine"
              placeholder="Ex. Informatique"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
            />
            <Select
              label="Type"
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              <option value="">Tous les types</option>
              <option value="REMOTE">À distance</option>
              <option value="ONSITE">Sur site</option>
              <option value="HYBRID">Hybride</option>
            </Select>
            <Input
              label="Lieu"
              placeholder="Ex. Casablanca"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
            <div className="flex items-end gap-3 sm:col-span-2 lg:col-span-4">
              <Button type="submit">Rechercher</Button>
              <Button type="button" variant="outline" onClick={onReset}>
                Réinitialiser
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>

      {loading ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : error ? (
        <Alert variant="error">{error}</Alert>
      ) : offers.length === 0 ? (
        <EmptyState
          title="Aucune offre trouvée"
          description="Essayez de modifier ou de réinitialiser vos filtres de recherche."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {offers.map((offer) => (
            <GlowCard
              key={offer.id}
              className="flex h-full flex-col hover-lift"
              glowColor="blue"
            >
              <CardBody className="flex flex-1 flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-sans text-xl font-semibold leading-snug text-neutral-950">
                    {offer.title}
                  </h2>
                  <OfferStatusBadge status={offer.status} />
                </div>

                <div className="space-y-1.5 text-sm leading-relaxed text-neutral-600">
                  {offer.company?.companyName && (
                    <p className="font-semibold text-neutral-900">
                      {offer.company.companyName}
                    </p>
                  )}
                  <p>{offer.location}</p>
                  <p>
                    {offerTypeLabel(offer.type as OfferType)} · {offer.duration}
                  </p>
                </div>

                <p className="flex-1 text-[0.95rem] leading-6 text-neutral-700">
                  {excerpt(offer.description)}
                </p>

                <div className="pt-2">
                  <Link to={`/offres/${offer.id}`}>
                    <Button variant="outline" size="sm">
                      Voir le détail
                    </Button>
                  </Link>
                </div>
              </CardBody>
            </GlowCard>
          ))}
        </div>
      )}
    </div>
  );
}
