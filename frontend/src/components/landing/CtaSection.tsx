import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../ui";

export function CtaSection() {
  const { user } = useAuth();
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);
  const [mousePosition, setMousePosition] = useState({ x: 50, y: 50 });

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.2 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePosition({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  return (
    <section ref={sectionRef} className="relative overflow-hidden py-24 lg:py-32">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
        <div
          className={`relative border border-foreground transition-all duration-1000 ${
            isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
          }`}
          onMouseMove={handleMouseMove}
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-10 transition-opacity duration-300"
            style={{
              background: `radial-gradient(600px circle at ${mousePosition.x}% ${mousePosition.y}%, rgba(0,0,0,0.15), transparent 40%)`,
            }}
          />

          <div className="relative z-10 px-8 py-16 lg:px-16 lg:py-24">
            <div className="flex flex-col items-center justify-between gap-12 lg:flex-row">
              <div className="flex-1">
                <h2 className="mb-8 font-display text-4xl leading-[0.95] tracking-tight lg:text-7xl">
                  Prêt à trouver
                  <br />
                  votre stage ?
                </h2>
                <p className="mb-12 max-w-xl text-xl leading-relaxed text-muted-foreground">
                  Rejoignez des milliers d&apos;étudiants et d&apos;entreprises
                  qui utilisent StageConnect pour simplifier la recherche de
                  stage.
                </p>
                <div className="flex flex-col items-start gap-4 sm:flex-row">
                  {!user ? (
                    <>
                      <Link to="/register">
                        <Button size="lg" className="group">
                          Créer un compte gratuit
                          <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </Button>
                      </Link>
                      <Link to="/offres">
                        <Button size="lg" variant="outline">
                          Parcourir les offres
                        </Button>
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link to="/dashboard">
                        <Button size="lg" className="group">
                          Mon tableau de bord
                          <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </Button>
                      </Link>
                      <Link to="/offres">
                        <Button size="lg" variant="outline">
                          Voir les offres
                        </Button>
                      </Link>
                    </>
                  )}
                </div>
                <p className="mt-8 font-mono text-sm text-muted-foreground">
                  Gratuit pour les étudiants
                </p>
              </div>

              <div className="hidden lg:flex lg:w-80 lg:flex-col lg:gap-6">
                {[
                  { label: "Étudiants inscrits", value: "3 000+" },
                  { label: "Offres actives", value: "500+" },
                  { label: "Entreprises", value: "200+" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="border border-foreground/10 px-6 py-4"
                  >
                    <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                      {stat.label}
                    </p>
                    <p className="mt-1 font-display text-3xl">{stat.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="absolute right-0 top-0 h-32 w-32 border-b border-l border-foreground/10" />
          <div className="absolute bottom-0 left-0 h-32 w-32 border-r border-t border-foreground/10" />
        </div>
      </div>
    </section>
  );
}
