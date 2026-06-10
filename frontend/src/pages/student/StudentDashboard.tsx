import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  Clock3,
  FileText,
  XCircle,
  type LucideIcon,
} from "lucide-react";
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
  const total = stats?.total ?? 0;
  const accepted = stats?.accepted ?? 0;
  const successRate = total > 0 ? Math.round((accepted / total) * 100) : 0;

  return (
    <div className="relative space-y-8 overflow-hidden">
      <div className="pointer-events-none absolute -right-32 top-4 h-72 w-72 rounded-full bg-emerald-200/35 blur-3xl" />
      <div className="pointer-events-none absolute -left-32 top-64 h-72 w-72 rounded-full bg-sky-200/35 blur-3xl" />

      <header className="relative overflow-hidden rounded-[2rem] border border-white/60 bg-neutral-950 px-6 py-7 text-white shadow-[0_28px_90px_rgba(15,23,42,0.28)] md:px-8 md:py-9">
        <div className="absolute inset-0 opacity-45 [background-image:radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.28),transparent_28%),linear-gradient(135deg,rgba(16,185,129,0.28),transparent_45%),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(0deg,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:auto,auto,42px_42px,42px_42px]" />
        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.2em] text-white/70">
              Espace etudiant
            </span>
            <div className="space-y-3">
              <h1 className="font-display text-5xl leading-none tracking-tight md:text-6xl">
                Tableau de bord
              </h1>
              <p className="max-w-2xl text-base leading-7 text-white/70">
                Suivez vos candidatures, reperez les reponses importantes et
                gardez le cap vers votre prochain stage.
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-4 sm:flex-row lg:items-end">
            <div className="rounded-2xl border border-white/15 bg-white/10 px-5 py-4 backdrop-blur">
              <p className="text-xs uppercase tracking-[0.18em] text-white/50">
                Taux accepte
              </p>
              <p className="mt-2 font-display text-4xl leading-none">
                {successRate}%
              </p>
            </div>
            <Link to="/offres">
              <Button className="h-12 px-6">
                Parcourir les offres
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total"
          value={stats?.total ?? 0}
          hint="Candidatures envoyees"
          icon={FileText}
          className="bg-[linear-gradient(135deg,rgba(255,255,255,0.86),rgba(236,253,245,0.82))]"
        />
        <StatCard
          label="En attente"
          value={stats?.pending ?? 0}
          hint="Dossiers a suivre"
          icon={Clock3}
          className="bg-[linear-gradient(135deg,rgba(255,255,255,0.86),rgba(254,249,195,0.82))]"
        />
        <StatCard
          label="Acceptees"
          value={stats?.accepted ?? 0}
          hint="Reponses positives"
          icon={CheckCircle2}
          className="bg-[linear-gradient(135deg,rgba(255,255,255,0.86),rgba(209,250,229,0.82))]"
        />
        <StatCard
          label="Refusees"
          value={stats?.rejected ?? 0}
          hint="Pistes a relancer"
          icon={XCircle}
          className="bg-[linear-gradient(135deg,rgba(255,255,255,0.86),rgba(254,226,226,0.82))]"
        />
      </section>

      <section className="relative rounded-[2rem] border border-white/60 bg-white/75 p-5 shadow-[0_24px_80px_rgba(15,23,42,0.10)] backdrop-blur-xl md:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-neutral-500">
              Activite recente
            </p>
            <h2 className="mt-1 font-display text-3xl text-neutral-950">
              Dernieres candidatures
            </h2>
          </div>
          <Link to="/student/applications">
            <Button variant="outline" size="sm">
              Voir toutes mes candidatures
            </Button>
          </Link>
        </div>

        {recent.length === 0 ? (
          <EmptyState
            title="Aucune candidature pour le moment"
            description="Parcourez les offres de stage et postulez a celles qui vous interessent."
            action={
              <Link to="/offres">
                <Button>Voir les offres</Button>
              </Link>
            }
          />
        ) : (
          <Card className="overflow-hidden border-neutral-950/10 bg-white/80 shadow-none">
            <CardHeader className="bg-neutral-950 px-5 py-4 text-white">
              <p className="text-sm font-medium text-white/70">
                {recent.length} candidature{recent.length > 1 ? "s" : ""} recente
                {recent.length > 1 ? "s" : ""}
              </p>
            </CardHeader>
            <ul className="divide-y divide-neutral-950/10">
              {recent.map((app) => (
                <li
                  key={app.id}
                  className="group flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition hover:bg-neutral-950/[0.03]"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-neutral-950 text-white shadow-lg shadow-neutral-950/15">
                      <BriefcaseBusiness className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <Link
                        to={`/offres/${app.offerId}`}
                        className="block truncate text-base font-semibold text-neutral-950 transition group-hover:translate-x-0.5"
                      >
                        {app.offer?.title ?? "Offre supprimee"}
                      </Link>
                      <p className="truncate text-sm text-neutral-500">
                        {app.offer?.company?.companyName ?? "Entreprise inconnue"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-neutral-500">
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
