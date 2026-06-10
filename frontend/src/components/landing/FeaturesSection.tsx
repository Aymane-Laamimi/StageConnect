import { useEffect, useRef, useState } from "react";

const features = [
  {
    number: "01",
    title: "Recherche intelligente",
    description:
      "Filtrez les offres par domaine, lieu et type de stage. Trouvez rapidement l'opportunité qui correspond à votre profil.",
    visual: "search",
  },
  {
    number: "02",
    title: "Candidature en ligne",
    description:
      "Postulez en quelques clics avec votre CV et votre lettre de motivation. Plus besoin d'envoyer des emails dispersés.",
    visual: "apply",
  },
  {
    number: "03",
    title: "Suivi en temps réel",
    description:
      "Visualisez l'état de chaque candidature — en attente, examinée, acceptée ou refusée — depuis votre tableau de bord.",
    visual: "track",
  },
  {
    number: "04",
    title: "Espace entreprise",
    description:
      "Publiez vos offres, recevez les candidatures et gérez le recrutement de vos futurs stagiaires en toute simplicité.",
    visual: "company",
  },
];

function SearchVisual() {
  return (
    <svg viewBox="0 0 200 160" className="h-full w-full">
      <rect x="30" y="50" width="140" height="20" rx="4" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="150" cy="60" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
      <line x1="156" y1="66" x2="165" y2="75" stroke="currentColor" strokeWidth="2" />
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x="30"
          y={85 + i * 22}
          width="140"
          height="14"
          rx="2"
          fill="currentColor"
          opacity="0.15"
        >
          <animate attributeName="opacity" values="0.15;0.5;0.15" dur="2s" begin={`${i * 0.3}s`} repeatCount="indefinite" />
        </rect>
      ))}
    </svg>
  );
}

function ApplyVisual() {
  return (
    <svg viewBox="0 0 200 160" className="h-full w-full">
      <rect x="50" y="20" width="100" height="120" rx="4" fill="none" stroke="currentColor" strokeWidth="2" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x="60" y={35 + i * 16} width="80" height="8" rx="2" fill="currentColor" opacity="0.2">
          <animate attributeName="width" values="20;80;20" dur="2.5s" begin={`${i * 0.2}s`} repeatCount="indefinite" />
        </rect>
      ))}
      <circle cx="100" cy="130" r="12" fill="currentColor" opacity="0.3">
        <animate attributeName="opacity" values="0.3;0.8;0.3" dur="1.5s" repeatCount="indefinite" />
      </circle>
      <path d="M 94 130 L 98 134 L 106 126" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function TrackVisual() {
  return (
    <svg viewBox="0 0 200 160" className="h-full w-full">
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <circle cx="40" cy={50 + i * 35} r="8" fill="none" stroke="currentColor" strokeWidth="2">
            <animate attributeName="r" values="8;10;8" dur="2s" begin={`${i * 0.5}s`} repeatCount="indefinite" />
          </circle>
          <rect x="60" y={42 + i * 35} width="100" height="16" rx="2" fill="currentColor" opacity="0.15" />
        </g>
      ))}
      <line x1="40" y1="58" x2="40" y2="78" stroke="currentColor" strokeWidth="1" opacity="0.3" strokeDasharray="4 4">
        <animate attributeName="stroke-dashoffset" values="0;-8" dur="0.5s" repeatCount="indefinite" />
      </line>
    </svg>
  );
}

function CompanyVisual() {
  return (
    <svg viewBox="0 0 200 160" className="h-full w-full">
      <rect x="60" y="40" width="80" height="80" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
      <rect x="75" y="55" width="15" height="15" fill="currentColor" opacity="0.2" />
      <rect x="95" y="55" width="15" height="15" fill="currentColor" opacity="0.3" />
      <rect x="115" y="55" width="15" height="15" fill="currentColor" opacity="0.2" />
      <rect x="75" y="75" width="55" height="30" rx="2" fill="currentColor" opacity="0.15">
        <animate attributeName="opacity" values="0.15;0.4;0.15" dur="2s" repeatCount="indefinite" />
      </rect>
      <polygon points="60,40 100,15 140,40" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function AnimatedVisual({ type }: { type: string }) {
  switch (type) {
    case "search":
      return <SearchVisual />;
    case "apply":
      return <ApplyVisual />;
    case "track":
      return <TrackVisual />;
    case "company":
      return <CompanyVisual />;
    default:
      return <SearchVisual />;
  }
}

function FeatureCard({
  feature,
  index,
}: {
  feature: (typeof features)[0];
  index: number;
}) {
  const [isVisible, setIsVisible] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.2 }
    );
    if (cardRef.current) observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={cardRef}
      className={`group relative transition-all duration-700 ${
        isVisible ? "translate-y-0 opacity-100" : "translate-y-12 opacity-0"
      }`}
      style={{ transitionDelay: `${index * 100}ms` }}
    >
      <div className="flex flex-col gap-8 border-b border-foreground/10 py-12 lg:flex-row lg:gap-16 lg:py-20">
        <div className="shrink-0">
          <span className="font-mono text-sm text-muted-foreground">
            {feature.number}
          </span>
        </div>
        <div className="grid flex-1 items-center gap-8 lg:grid-cols-2">
          <div>
            <h3 className="mb-4 font-display text-3xl transition-transform duration-500 group-hover:translate-x-2 lg:text-4xl">
              {feature.title}
            </h3>
            <p className="text-lg leading-relaxed text-muted-foreground">
              {feature.description}
            </p>
          </div>
          <div className="flex justify-center lg:justify-end">
            <div className="h-40 w-48 text-foreground">
              <AnimatedVisual type={feature.visual} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function FeaturesSection() {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.1 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="features" ref={sectionRef} className="relative py-24 lg:py-32">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
        <div className="mb-16 lg:mb-24">
          <span className="mb-6 inline-flex items-center gap-3 font-mono text-sm text-muted-foreground">
            <span className="h-px w-8 bg-foreground/30" />
            Fonctionnalités
          </span>
          <h2
            className={`font-display text-4xl tracking-tight transition-all duration-700 lg:text-6xl ${
              isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
            }`}
          >
            Tout pour votre stage.
            <br />
            <span className="text-muted-foreground">Rien de superflu.</span>
          </h2>
        </div>
        <div>
          {features.map((feature, index) => (
            <FeatureCard key={feature.number} feature={feature} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
