// Pilote le flux Auth.js (NextAuth) depuis un SPA séparé.
// On utilise les endpoints HTTP exposés par le backend :
//   GET  /api/auth/csrf
//   POST /api/auth/callback/credentials
//   POST /api/auth/signout
// Le header X-Auth-Return-Redirect:1 force des réponses JSON ({ url }).

import { API_URL } from "./api";

async function getCsrfToken(): Promise<string> {
  const res = await fetch(`${API_URL}/api/auth/csrf`, {
    credentials: "include",
  });
  const data = (await res.json()) as { csrfToken?: string };
  if (!data.csrfToken) throw new Error("Impossible d'obtenir le jeton CSRF");
  return data.csrfToken;
}

export async function signInWithCredentials(
  email: string,
  password: string
): Promise<void> {
  const csrfToken = await getCsrfToken();
  const res = await fetch(`${API_URL}/api/auth/callback/credentials`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "X-Auth-Return-Redirect": "1",
    },
    body: new URLSearchParams({ csrfToken, email, password }),
  });

  const data = (await res.json().catch(() => ({}))) as { url?: string };
  const url = data.url ?? "";

  // Échec d'authentification -> Auth.js renvoie une URL contenant ?error=
  if (!res.ok || /[?&]error=/.test(url)) {
    throw new Error("Email ou mot de passe incorrect");
  }
}

export async function signOutSession(): Promise<void> {
  const csrfToken = await getCsrfToken();
  await fetch(`${API_URL}/api/auth/signout`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "X-Auth-Return-Redirect": "1",
    },
    body: new URLSearchParams({ csrfToken }),
  });
}
