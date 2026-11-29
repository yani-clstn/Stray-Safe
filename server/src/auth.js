"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.isAllowedEmail = isAllowedEmail;
exports.isAuthorizedAdmin = isAuthorizedAdmin;
exports.createSessionCookie = createSessionCookie;
exports.requireAdmin = requireAdmin;
exports.getSession = getSession;
exports.setSession = setSession;
exports.clearSession = clearSession;
const node_crypto_1 = __importDefault(require("node:crypto"));
const SESSION_COOKIE = "stray_safe_session";
const DEFAULT_SESSION_TTL_SECONDS = 8 * 60 * 60; // 8 hours
function getSessionSecret() {
    const secret = process.env.BETTER_AUTH_SECRET?.trim();
    if (secret) {
        return secret;
    }
    if (process.env.NODE_ENV === "production") {
        throw new Error("BETTER_AUTH_SECRET must be set in production.");
    }
    return "development-only-secret";
}
function getSessionTtlSeconds() {
    const parsed = Number(process.env.SESSION_TTL_SECONDS);
    if (Number.isFinite(parsed) && parsed > 0) {
        return Math.floor(parsed);
    }
    return DEFAULT_SESSION_TTL_SECONDS;
}
function allowedDomain() {
    return (process.env.ALLOWED_EMAIL_DOMAIN ?? "cvsu.edu.ph").trim().toLowerCase();
}
function configuredAdminEmails() {
    return new Set((process.env.ADMIN_EMAILS ?? "")
        .split(",")
        .map((value) => value.trim().toLowerCase())
        .filter(Boolean));
}
function isAllowedEmail(email) {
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
function isAuthorizedAdmin(email, hasActiveDbAdmin) {
    return hasActiveDbAdmin && isAllowedEmail(email);
}
function signature(value) {
    return node_crypto_1.default
        .createHmac("sha256", getSessionSecret())
        .update(value)
        .digest("base64url");
}
function createSessionCookie(email) {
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
function sessionFromRequest(req) {
    const raw = req.headers.cookie
        ?.split(";")
        .map((part) => part.trim())
        .find((part) => part.startsWith(`${SESSION_COOKIE}=`))
        ?.slice(SESSION_COOKIE.length + 1);
    if (!raw)
        return null;
    const [value, providedSignature] = raw.split(".");
    if (!value || !providedSignature)
        return null;
    const expectedSignature = signature(value);
    const sigBuf = Buffer.from(providedSignature, "utf8");
    const expBuf = Buffer.from(expectedSignature, "utf8");
    if (sigBuf.length !== expBuf.length || !node_crypto_1.default.timingSafeEqual(sigBuf, expBuf)) {
        return null;
    }
    try {
        const parsed = JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
        if (typeof parsed.email !== "string" ||
            !parsed.email.trim() ||
            parsed.emailVerified !== true ||
            typeof parsed.iat !== "number" ||
            typeof parsed.exp !== "number") {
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
    }
    catch {
        return null;
    }
}
function requireAdmin(req, res, next) {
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
function getSession(req) {
    return sessionFromRequest(req);
}
function setSession(res, email) {
    const isProd = process.env.NODE_ENV === "production";
    const sameSite = isProd ? "None" : "Lax";
    const secure = isProd ? "; Secure" : "";
    const maxAge = getSessionTtlSeconds();
    res.setHeader("Set-Cookie", `${SESSION_COOKIE}=${createSessionCookie(email)}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=${sameSite}${secure}`);
}
function clearSession(res) {
    const isProd = process.env.NODE_ENV === "production";
    const sameSite = isProd ? "None" : "Lax";
    const secure = isProd ? "; Secure" : "";
    res.setHeader("Set-Cookie", `${SESSION_COOKIE}=; Path=/; Max-Age=0; HttpOnly; SameSite=${sameSite}${secure}`);
}
