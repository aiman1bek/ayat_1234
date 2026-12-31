import { createHmac, timingSafeEqual } from "node:crypto";
import type { Context } from "@netlify/functions";

export const SESSION_COOKIE_NAME = "ayat_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function getEnv(name: string): string {
  return (Netlify.env.get(name) ?? "").trim();
}

function getSessionSecret(): string {
  const secret = getEnv("ADMIN_SESSION_SECRET");
  if (!secret) {
    throw new Error("ADMIN_SESSION_SECRET environment variable is not configured.");
  }
  return secret;
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function verifyAdminCredentials(inputEmail: string, inputPassword: string): { ok: boolean; email: string } {
  const expectedEmail = getEnv("ADMIN_EMAIL").toLowerCase();
  const expectedPassword = getEnv("ADMIN_PASSWORD");

  if (!expectedEmail || !expectedPassword) {
    return { ok: false, email: "" };
  }

  const normalizedInput = inputEmail.trim().toLowerCase();
  const emailShortAlias = expectedEmail.split("@")[0];
  const emailMatches =
    safeEqual(normalizedInput, expectedEmail) ||
    (emailShortAlias.length > 0 && safeEqual(normalizedInput, emailShortAlias));

  const passwordMatches = safeEqual(inputPassword, expectedPassword);
  return {
    ok: emailMatches && passwordMatches,
    email: expectedEmail
  };
}

export function createSessionToken(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({ email, exp: Date.now() + SESSION_TTL_MS }),
    "utf8"
  ).toString("base64url");

  const sig = createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");

  return `${payload}.${sig}`;
}

export function getAuthenticatedAdmin(context: Context): { email: string } | null {
  try {
    const token = context.cookies.get(SESSION_COOKIE_NAME);
    if (!token || !token.includes(".")) return null;

    const [payload, sig] = token.split(".");
    if (!payload || !sig) return null;

    const expectedSig = createHmac("sha256", getSessionSecret())
      .update(payload)
      .digest("base64url");

    if (!safeEqual(sig, expectedSig)) return null;

    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      email?: string;
      exp?: number;
    };

    if (!data.email || !data.exp || Date.now() > data.exp) {
      return null;
    }

    return { email: data.email };
  } catch {
    return null;
  }
}

export function setSessionCookie(req: Request, context: Context, email: string): void {
  const isSecure = new URL(req.url).protocol === "https:";
  context.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: createSessionToken(email),
    httpOnly: true,
    sameSite: "Lax",
    secure: isSecure,
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000)
  });
}

export function clearSessionCookie(context: Context): void {
  context.cookies.delete({
    name: SESSION_COOKIE_NAME,
    path: "/"
  });
}

export function jsonNoStore(data: unknown, status = 200): Response {
  return Response.json(data, {
    status,
    headers: {
      "cache-control": "no-store"
    }
  });
}

export interface ProductRow {
  id: number;
  name_ar: string;
  name_en: string;
  name_de: string;
  desc_ar: string;
  desc_en: string;
  desc_de: string;
  price: string | number;
  category: string;
  image_url: string;
  available: boolean;
  created_at: string;
  updated_at: string;
}

export function mapProductRow(row: ProductRow) {
  return {
    id: String(row.id),
    name: {
      ar: row.name_ar,
      en: row.name_en,
      de: row.name_de
    },
    description: {
      ar: row.desc_ar,
      en: row.desc_en,
      de: row.desc_de
    },
    price: Number(row.price) || 0,
    category: row.category,
    imageUrl: row.image_url,
    available: Boolean(row.available),
    createdAt: row.created_at ? new Date(row.created_at).getTime() : Date.now()
  };
}
