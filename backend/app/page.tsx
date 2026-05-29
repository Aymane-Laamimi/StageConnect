export default function Home() {
  return (
    <main style={{ maxWidth: 680, margin: "0 auto", padding: "4rem 1.5rem" }}>
      <h1 style={{ fontSize: "1.8rem" }}>🎓 Stages API</h1>
      <p style={{ color: "#94a3b8", lineHeight: 1.6 }}>
        Backend Next.js de la plateforme de gestion des stages. Cette
        application expose une API consommée par le frontend React (Vite).
      </p>
      <p style={{ color: "#94a3b8" }}>
        Vérification de santé :{" "}
        <a href="/api/health" style={{ color: "#38bdf8" }}>
          /api/health
        </a>
      </p>
    </main>
  );
}
