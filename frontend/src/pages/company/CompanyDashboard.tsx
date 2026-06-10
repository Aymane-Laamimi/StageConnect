import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  ClipboardList,
  Eye,
  Layers3,
  Plus,
  Send,
  type LucideIcon,
} from "lucide-react";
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
import { OfferStatusBadge } from "../../components/StatusBadge";
import { offerTypeLabel } from "../../components/statusLabels";
import { cn } from "../../lib/cn";

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  className,
}: {
  label: string;
  value: number;
  hint: string;
  icon: LucideIcon;
  className: string;
}) {
  return (
    <Card
      className={cn(
        "group overflow-hidden border-white/55 bg-white/70 shadow-[0_18px_50px_rgba(15,23,42,0.08)] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_70px_rgba(15,23,42,0.14)]",
        className
      )}
    >
      <CardBody className="relative min-h-36">
        <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-white/40 blur-2xl transition duration-300 group-hover:scale-125" />
        <div className="relative flex h-full flex-col justify-between gap-6">
          <div className="flex items-center justify-between">
            <span className="rounded-full border border-white/60 bg-white/55 px-3 py-1 text-xs font-medium text-neutral-700">
              {label}
            </span>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-950 text-white shadow-lg">
              <Icon className="h-4 w-4" />
            </span>
          </div>
          <div>
            <p className="font-display text-5xl leading-none text-neutral-950">
              {value}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600">
              {hint}
            </p>
          </div>
        </div>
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
  const applications = stats?.applications ?? 0;
  const openOffers = stats?.openOffers ?? 0;

  return (
    <div className="relative space-y-8 overflow-hidden">
      <div className="pointer-events-none absolute -right-28 top-8 h-72 w-72 rounded-full bg-cyan-200/35 blur-3xl" />
      <div className="pointer-events-none absolute -left-28 top-72 h-72 w-72 rounded-full bg-amber-200/35 blur-3xl" />

      <header className="relative overflow-hidden rounded-[2rem] border border-white/60 bg-neutral-950 px-6 py-7 text-white shadow-[0_28px_90px_rgba(15,23,42,0.28)] md:px-8 md:py-9">
        <div className="absolute inset-0 opacity-45 [background-image:radial-gradient(circle_at_75%_25%,rgba(255,255,255,0.28),transparent_28%),linear-gradient(135deg,rgba(14,165,233,0.24),transparent_42%),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(0deg,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:auto,auto,42px_42px,42px_42px]" />
        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.2em] text-white/70">
              Espace entreprise
            </span>
            <div className="space-y-3">
              <h1 className="font-display text-5xl leading-none tracking-tight md:text-6xl">
                Tableau de bord entreprise
              </h1>
              <p className="max-w-2xl text-base leading-7 text-white/70">
                Pilotez vos offres, lisez le signal des candidatures et avancez
                plus vite sur vos recrutements.
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-4 sm:flex-row lg:items-end">
            <div className="rounded-2xl border border-white/15 bg-white/10 px-5 py-4 backdrop-blur">
              <p className="text-xs uppercase tracking-[0.18em] text-white/50">
                Pipeline actif
              </p>
              <p className="mt-2 font-display text-4xl leading-none">
                {applications}
              </p>
            </div>
            <Link to="/company/offers/new">
              <Button className="h-12 px-6">
                <Plus className="h-4 w-4" />
                Publier une offre
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          label="Offres"
          value={stats?.offers ?? 0}
          hint="Offres publiees"
          icon={Layers3}
          className="bg-[linear-gradient(135deg,rgba(255,255,255,0.86),rgba(224,242,254,0.82))]"
        />
        <StatCard
          label="Ouvertes"
          value={openOffers}
          hint="Stages visibles"
          icon={Eye}
          className="bg-[linear-gradient(135deg,rgba(255,255,255,0.86),rgba(219,234,254,0.82))]"
        />
        <StatCard
          label="Candidatures"
          value={applications}
          hint="Dossiers recus"
          icon={ClipboardList}
          className="bg-[linear-gradient(135deg,rgba(255,255,255,0.86),rgba(237,233,254,0.82))]"
        />
        <StatCard
          label="En attente"
          value={stats?.pending ?? 0}
          hint="A examiner"
          icon={Send}
          className="bg-[linear-gradient(135deg,rgba(255,255,255,0.86),rgba(254,249,195,0.82))]"
        />
        <StatCard
          label="Acceptees"
          value={stats?.accepted ?? 0}
          hint="Talents retenus"
          icon={CheckCircle2}
          className="bg-[linear-gradient(135deg,rgba(255,255,255,0.86),rgba(209,250,229,0.82))]"
        />
      </section>

      <section className="relative rounded-[2rem] border border-white/60 bg-white/75 p-5 shadow-[0_24px_80px_rgba(15,23,42,0.10)] backdrop-blur-xl md:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-neutral-500">
              Portefeuille recent
            </p>
            <h2 className="mt-1 font-display text-3xl text-neutral-950">
              Dernieres offres
            </h2>
          </div>
          <Link to="/company/offers">
            <Button variant="outline" size="sm">
              Voir toutes mes offres
            </Button>
          </Link>
        </div>

        {recent.length === 0 ? (
          <EmptyState
            title="Aucune offre publiee pour le moment"
            description="Publiez votre premiere offre de stage pour commencer a recevoir des candidatures."
            action={
              <Link to="/company/offers/new">
                <Button>Publier une offre</Button>
              </Link>
            }
          />
        ) : (
          <Card className="overflow-hidden border-neutral-950/10 bg-white/80 shadow-none">
            <CardHeader className="bg-neutral-950 px-5 py-4 text-white">
              <p className="text-sm font-medium text-white/70">
                {recent.length} offre{recent.length > 1 ? "s" : ""} recente
                {recent.length > 1 ? "s" : ""}
              </p>
            </CardHeader>
            <ul className="divide-y divide-neutral-950/10">
              {recent.map((offer) => (
                <li
                  key={offer.id}
                  className="group flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition hover:bg-neutral-950/[0.03]"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-neutral-950 text-white shadow-lg shadow-neutral-950/15">
                      <BriefcaseBusiness className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <Link
                        to={`/company/offers/${offer.id}/edit`}
                        className="block truncate text-base font-semibold text-neutral-950 transition group-hover:translate-x-0.5"
                      >
                        {offer.title}
                      </Link>
                      <p className="truncate text-sm text-neutral-500">
                        {offerTypeLabel(offer.type as OfferType)} -{" "}
                        {offer.applicationCount ?? 0} candidature
                        {(offer.applicationCount ?? 0) > 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Link
                      to={`/company/offers/${offer.id}/applications`}
                      className="text-sm font-semibold text-neutral-950 transition hover:opacity-70"
                    >
                      Candidatures
                    </Link>
                    <OfferStatusBadge status={offer.status} />
                    <ArrowRight className="h-4 w-4 text-neutral-400 transition group-hover:translate-x-1 group-hover:text-neutral-950" />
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
