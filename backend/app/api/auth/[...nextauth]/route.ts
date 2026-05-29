import { handlers } from "@/lib/auth";

// Route catch-all gérée par Auth.js :
//   GET/POST /api/auth/csrf, /session, /signin, /signout,
//   /callback/credentials, etc.
export const { GET, POST } = handlers;
