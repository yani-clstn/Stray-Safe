import crypto from "node:crypto";
import type { Request, Response, NextFunction } from "express";

const SESSION_COOKIE = "stray_safe_session";
const DEFAULT_SESSION_TTL_SECONDS = 8 * 60 * 60; // 8 hours

export type AdminSession = {
  email: string;
  iat: number;
  exp: number;
};

function getSessionSecret(): string {
  const secret = process.env.BETTER_AUTH_SECRET?.trim();
  if (secret) {
    return secret;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("BETTER_AUTH_SECRET must be set in production.");
  }

  return "development-only-secret";
}

function getSessionTtlSeconds(): number {
  const parsed = Number(process.env.SESSION_TTL_SECONDS);
  if (Number.isFinite(parsed) && parsed > 0) {
    return Math.floor(parsed);
  }
  return DEFAULT_SESSION_TTL_SECONDS;
}

function allowedDomain(): string {
  return (process.env.ALLOWED_EMAIL_DOMAIN ?? "cvsu.edu.ph").trim().toLowerCase();
}

function configuredAdminEmails(): Set<string> {
  return new Set(
    (process.env.ADMIN_EMAILS ?? "")
      .split(",")
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean),
  );
}

export function isAllowedEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !normalized.endsWith(`@${allowedDomain()}`)) {
    return false;
  }

  const allowlist = configuredAdminEmails();
  if (allowlist.size === 0) {
    return true;
  }

  return allowlist.has(normalized);
}

export function isAuthorizedAdmin(email: string, hasActiveDbAdmin: boolean): boolean {
  return hasActiveDbAdmin && isAllowedEmail(email);
}

function signature(value: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(value)
    .digest("base64url");
}

export function createSessionCookie(email: string): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const ttlSec = getSessionTtlSeconds();
  const payload = {
    email: email.trim().toLowerCase(),
    emailVerified: true,
    iat: nowSec,
    exp: nowSec + ttlSec,
  };

  const value = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  return `${value}.${signature(value)}`;
}

function sessionFromRequest(req: Request): AdminSession | null {
  const raw = req.headers.cookie
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE}=`))
    ?.slice(SESSION_COOKIE.length + 1);

  if (!raw) return null;

  const [value, providedSignature] = raw.split(".");
  if (!value || !providedSignature) return null;

  const expectedSignature = signature(value);
  const sigBuf = Buffer.from(providedSignature, "utf8");
  const expBuf = Buffer.from(expectedSignature, "utf8");
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(value, "base64url").toString("utf8")) as {
      email?: unknown;
      emailVerified?: unknown;
      iat?: unknown;
      exp?: unknown;
    };

    if (
      typeof parsed.email !== "string" ||
      !parsed.email.trim() ||
      parsed.emailVerified !== true ||
      typeof parsed.iat !== "number" ||
      typeof parsed.exp !== "number"
    ) {
      return null;
    }

    const nowSec = Math.floor(Date.now() / 1000);
    if (parsed.exp <= nowSec) {
      return null;
    }

    return {
      email: parsed.email.trim().toLowerCase(),
      iat: parsed.iat,
      exp: parsed.exp,
    };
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
  const isProd = process.env.NODE_ENV === "production";
  const sameSite = isProd ? "None" : "Lax";
  const secure = isProd ? "; Secure" : "";
  const maxAge = getSessionTtlSeconds();

  res.setHeader(
    "Set-Cookie",
    `${SESSION_COOKIE}=${createSessionCookie(email)}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=${sameSite}${secure}`,
  );
}

export function clearSession(res: Response): void {
  const isProd = process.env.NODE_ENV === "production";
  const sameSite = isProd ? "None" : "Lax";
  const secure = isProd ? "; Secure" : "";

  res.setHeader(
    "Set-Cookie",
    `${SESSION_COOKIE}=; Path=/; Max-Age=0; HttpOnly; SameSite=${sameSite}${secure}`,
  );
}