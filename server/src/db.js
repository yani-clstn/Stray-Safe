"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.pool = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
const node_path_1 = __importDefault(require("node:path"));
const serverless_1 = require("@neondatabase/serverless");
dotenv_1.default.config({ path: node_path_1.default.resolve(__dirname, "../.env") });
function cleanDatabaseUrl(raw) {
    if (!raw)
        return raw;
    try {
        const parsed = new URL(raw.trim());
        parsed.searchParams.delete("channel_binding");
        return parsed.toString();
    }
    catch {
        return raw.trim();
    }
}
// Neon's driver connects over a WebSocket on port 443 and handles TLS itself,
// so the old pg-only options (ssl, keepAlive) are intentionally gone.
exports.pool = new serverless_1.Pool({
    connectionString: cleanDatabaseUrl(process.env.DATABASE_URL),
    connectionTimeoutMillis: 15000,
    idleTimeoutMillis: 30000,
    max: 5,
});
exports.pool.on("error", (err) => {
    console.error("[PG Pool Error]", err);
});
