import { NextResponse, type NextRequest } from "next/server";

// Next.js 16 : le convention "middleware" est renommée "proxy".
// CORS pour le SPA React (origine différente du backend Next.js).
// Les cookies de session Auth.js exigent une origine explicite + credentials.
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN ?? "http://localhost:5173";

const corsOptions: Record<string, string> = {
  "Access-Control-Allow-Credentials": "true",
  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, X-Auth-Return-Redirect",
};

export function proxy(request: NextRequest) {
  const origin = request.headers.get("origin") ?? "";
  const isAllowedOrigin = origin === FRONTEND_ORIGIN;

  // Requête préflight
  if (request.method === "OPTIONS") {
    return new NextResponse(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": FRONTEND_ORIGIN,
        Vary: "Origin",
        ...corsOptions,
      },
    });
  }

  // Requêtes normales
  const response = NextResponse.next();
  response.headers.set(
    "Access-Control-Allow-Origin",
    isAllowedOrigin ? origin : FRONTEND_ORIGIN
  );
  response.headers.set("Vary", "Origin");
  for (const [key, value] of Object.entries(corsOptions)) {
    response.headers.set(key, value);
  }
  return response;
}

export const config = {
  matcher: "/api/:path*",
};
