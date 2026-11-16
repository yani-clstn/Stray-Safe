"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.isAllowedEmail = isAllowedEmail;
exports.createSessionCookie = createSessionCookie;
exports.requireAdmin = requireAdmin;
exports.getSession = getSession;
exports.setSession = setSession;
const node_crypto_1 = __importDefault(require("node:crypto"));
const SESSION_COOKIE = "stray_safe_session";
function allowedDomain() {
    return (process.env.ALLOWED_EMAIL_DOMAIN ?? "cvsu.edu.ph").toLowerCase();
}
function isAllowedEmail(email) {
    const normalized = email.trim().toLowerCase();
    return normalized.endsWith(`@${allowedDomain()}`) &&
        (process.env.ADMIN_EMAILS ?? "")
            .split(",")
            .map((value) => value.trim().toLowerCase())
            .includes(normalized);
}
function signature(value) {
    return node_crypto_1.default
        .createHmac("sha256", process.env.BETTER_AUTH_SECRET ?? "development-only-secret")
        .update(value)
        .digest("base64url");
}
function createSessionCookie(email) {
    const value = Buffer.from(JSON.stringify({ email, emailVerified: true })).toString("base64url");
    return `${value}.${signature(value)}`;
}
function sessionFromRequest(req) {
    const raw = req.headers.cookie?.split(";").map((part) => part.trim())
        .find((part) => part.startsWith(`${SESSION_COOKIE}=`))?.slice(SESSION_COOKIE.length + 1);
    if (!raw)
        return null;
    const [value, providedSignature] = raw.split(".");
    const expectedSignature = value ? signature(value) : "";
    if (!value || !providedSignature ||
        providedSignature.length !== expectedSignature.length ||
        !node_crypto_1.default.timingSafeEqual(Buffer.from(providedSignature), Buffer.from(expectedSignature)))
        return null;
    try {
        const parsed = JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
        return parsed.email && parsed.emailVerified ? { email: parsed.email.toLowerCase() } : null;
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
    const sameSite = process.env.NODE_ENV === "production" ? "None" : "Lax";
    const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
    res.setHeader("Set-Cookie", `${SESSION_COOKIE}=${createSessionCookie(email)}; Path=/; Max-Age=28800; HttpOnly; SameSite=${sameSite}${secure}`);
}
