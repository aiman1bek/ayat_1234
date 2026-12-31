import type { Config, Context } from "@netlify/functions";
import {
  clearSessionCookie,
  getAuthenticatedAdmin,
  jsonNoStore,
  setSessionCookie,
  verifyAdminCredentials
} from "../../lib/auth.ts";

function isAuthEnvConfigured(): boolean {
  return Boolean(
    (Netlify.env.get("ADMIN_EMAIL") ?? "").trim() &&
    (Netlify.env.get("ADMIN_PASSWORD") ?? "").trim() &&
    (Netlify.env.get("ADMIN_SESSION_SECRET") ?? "").trim()
  );
}

export default async (req: Request, context: Context) => {
  if (!isAuthEnvConfigured()) {
    return jsonNoStore({ authenticated: false, configured: false }, 200);
  }

  if (req.method === "GET") {
    const admin = getAuthenticatedAdmin(context);
    if (!admin) {
      return jsonNoStore({ authenticated: false, configured: true });
    }
    return jsonNoStore({ authenticated: true, configured: true, email: admin.email });
  }

  if (req.method === "POST") {
    try {
      const body = (await req.json()) as { email?: string; password?: string };
      const email = String(body.email ?? "").trim();
      const password = String(body.password ?? "");

      const check = verifyAdminCredentials(email, password);
      if (!check.ok) {
        return jsonNoStore({ authenticated: false, error: "Invalid credentials" }, 401);
      }

      setSessionCookie(req, context, check.email);
      return jsonNoStore({ authenticated: true, email: check.email });
    } catch (error) {
      console.error("POST /api/auth failed:", error);
      return jsonNoStore({ error: "Login failed" }, 500);
    }
  }

  if (req.method === "DELETE") {
    clearSessionCookie(context);
    return jsonNoStore({ authenticated: false });
  }

  return jsonNoStore({ error: "Method not allowed" }, 405);
};

export const config: Config = {
  path: "/api/auth",
  method: ["GET", "POST", "DELETE"]
};
