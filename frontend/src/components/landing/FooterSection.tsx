import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

const footerLinks = {
  Plateforme: [
    { name: "Offres de stage", href: "/offres" },
    { name: "Fonctionnalités", href: "/#features" },
    { name: "Comment ça marche", href: "/#how-it-works" },
  ],
  Étudiants: [
    { name: "Créer un compte", href: "/register" },
    { name: "Connexion", href: "/login" },
    { name: "Tableau de bord", href: "/dashboard" },
  ],
  Entreprises: [
    { name: "Publier une offre", href: "/register" },
    { name: "Espace entreprise", href: "/company/dashboard" },
    { name: "Mes offres", href: "/company/offers" },
  ],
};

export function FooterSection() {
  return (
    <footer className="relative border-t border-foreground/10">
      <div className="relative z-10 mx-auto max-w-[1400px] px-6 lg:px-12">
        <div className="py-16 lg:py-24">
          <div className="grid grid-cols-2 gap-12 md:grid-cols-5 lg:gap-8">
            <div className="col-span-2">
              <Link to="/" className="mb-6 inline-flex items-center gap-2">
                <span className="font-display text-2xl">StageConnect</span>
                <span className="mt-1 font-mono text-xs text-muted-foreground">
                  MA
                </span>
              </Link>
              <p className="mb-8 max-w-xs leading-relaxed text-muted-foreground">
                La plateforme qui connecte étudiants et entreprises pour
                simplifier la recherche et la gestion des stages au Maroc.
              </p>
            </div>

            {Object.entries(footerLinks).map(([title, links]) => (
              <div key={title}>
                <h3 className="mb-6 text-sm font-medium">{title}</h3>
                <ul className="space-y-4">
                  {links.map((link) => (
                    <li key={link.name}>
                      <Link
                        to={link.href}
                        className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {link.name}
                        <ArrowUpRight className="h-3 w-3 opacity-0 transition-all group-hover:opacity-100" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-foreground/10 py-8 md:flex-row">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} StageConnect. Tous droits réservés.
          </p>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              Plateforme opérationnelle
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
