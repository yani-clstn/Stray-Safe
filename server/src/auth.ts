import crypto from "node:crypto";
import type { Request, Response, NextFunction } from "express";


const SESSION_COOKIE = "stray_safe_session";

export type AdminSession = { email: string };

function allowedDomain(): string {
  return (process.env.ALLOWED_EMAIL_DOMAIN ?? "cvsu.edu.ph").toLowerCase();
}

export function isAllowedEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  return normalized.endsWith(`@${allowedDomain()}`) &&
    (process.env.ADMIN_EMAILS ?? "")
      .split(",")
      .map((value) => value.trim().toLowerCase())
      .includes(normalized);
}

function signature(value: string): string {
  return crypto
    .createHmac("sha256", process.env.BETTER_AUTH_SECRET ?? "development-only-secret")
    .update(value)
    .digest("base64url");
}

export function createSessionCookie(email: string): string {
  const value = Buffer.from(JSON.stringify({ email, emailVerified: true })).toString("base64url");
  return `${value}.${signature(value)}`;
}

function sessionFromRequest(req: Request): AdminSession | null {
  const raw = req.headers.cookie?.split(";").map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE}=`))?.slice(SESSION_COOKIE.length + 1);
  if (!raw) return null;
  const [value, providedSignature] = raw.split(".");
  const expectedSignature = value ? signature(value) : "";
  if (!value || !providedSignature ||
    providedSignature.length !== expectedSignature.length ||
    !crypto.timingSafeEqual(Buffer.from(providedSignature), Buffer.from(expectedSignature))) return null;
  try {
    const parsed = JSON.parse(Buffer.from(value, "base64url").toString("utf8")) as {
      email?: string;
      emailVerified?: boolean;
    };
    return parsed.email && parsed.emailVerified ? { email: parsed.email.toLowerCase() } : null;
  } catch {
    return null;
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const session = sessionFromRequest(req);
  if (!session) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  if (!isAllowedEmail(session.email)) {
    res.status(403).json({ error: "Your account is not authorized for admin access" });
    return;
  }
  res.locals.admin = session;
  next();
}

export function getSession(req: Request): AdminSession | null {
  return sessionFromRequest(req);
}

export function setSession(res: Response, email: string): void {
  const sameSite = process.env.NODE_ENV === "production" ? "None" : "Lax";
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  res.setHeader(
    "Set-Cookie",
    `${SESSION_COOKIE}=${createSessionCookie(email)}; Path=/; Max-Age=28800; HttpOnly; SameSite=${sameSite}${secure}`,
  );
}
