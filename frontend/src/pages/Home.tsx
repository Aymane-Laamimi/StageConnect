import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Button, Card, CardBody } from "../components/ui";

const FEATURES = [
  {
    icon: "🔎",
    title: "Recherchez des stages",
    text: "Parcourez et filtrez des offres de stage par domaine, lieu et type.",
  },
  {
    icon: "📝",
    title: "Postulez en ligne",
    text: "Candidatez en un clic avec votre CV et une lettre de motivation.",
  },
  {
    icon: "📊",
    title: "Suivez vos candidatures",
    text: "Visualisez l'état de chaque candidature en temps réel.",
  },
  {
    icon: "🏢",
    title: "Espace entreprise",
    text: "Publiez vos offres et gérez les candidatures reçues.",
  },
];

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="space-y-16">
      <section className="grid items-center gap-8 py-8 md:grid-cols-2">
        <div className="space-y-6">
          <h1 className="text-4xl font-bold leading-tight text-slate-900 md:text-5xl">
            Trouvez le stage qui lance votre carrière.
          </h1>
          <p className="text-lg text-slate-600">
            StageConnect met en relation les étudiants et les entreprises :
            recherchez des offres, postulez en ligne et suivez vos candidatures
            depuis un tableau de bord unique.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/offres">
              <Button size="lg">Voir les offres</Button>
            </Link>
            {!user && (
              <Link to="/register">
                <Button size="lg" variant="outline">
                  Créer un compte
                </Button>
              </Link>
            )}
            {user && (
              <Link to="/dashboard">
                <Button size="lg" variant="outline">
                  Mon tableau de bord
                </Button>
              </Link>
            )}
          </div>
        </div>
        <div className="hidden justify-center md:flex">
          <div className="flex h-64 w-64 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-500 to-violet-600 text-8xl shadow-xl">
            🎓
          </div>
        </div>
      </section>

      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((f) => (
          <Card key={f.title}>
            <CardBody className="space-y-2">
              <div className="text-3xl">{f.icon}</div>
              <h3 className="font-semibold text-slate-900">{f.title}</h3>
              <p className="text-sm text-slate-600">{f.text}</p>
            </CardBody>
          </Card>
        ))}
      </section>
    </div>
  );
}
