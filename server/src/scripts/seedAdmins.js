"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const node_path_1 = __importDefault(require("node:path"));
const dotenv_1 = __importDefault(require("dotenv"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const pg_1 = require("pg");
dotenv_1.default.config({ path: node_path_1.default.resolve(process.cwd(), "server/.env") });
dotenv_1.default.config();
const pool = new pg_1.Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === "production" || process.env.DATABASE_URL?.includes("neon.tech")
        ? { rejectUnauthorized: false }
        : false,
});
// Replace with your actual administrator emails and initial passwords (or pass via env vars)
const TEAM_ADMINS = [
    {
        name: "Administrator 1",
        email: "administrator1@cvsu.edu.ph",
        password: process.env.SEED_ADMIN_1_PASSWORD || "ChangeMeNow123!",
    },
    {
        name: "Administrator 2",
        email: "administrator2@cvsu.edu.ph",
        password: process.env.SEED_ADMIN_2_PASSWORD || "ChangeMeNow123!",
    },
];
async function run() {
    for (const admin of TEAM_ADMINS) {
        const email = admin.email.trim().toLowerCase();
        const passwordHash = await bcryptjs_1.default.hash(admin.password, 12);
        await pool.query(`INSERT INTO admins (name, email, password_hash, is_active)
       VALUES ($1, $2, $3, true)
       ON CONFLICT (email) DO NOTHING`, [admin.name, email, passwordHash]);
        console.log(`Seeded (or already exists): ${email}`);
    }
}
run()
    .then(async () => {
    await pool.end();
    process.exit(0);
})
    .catch(async (err) => {
    console.error("Seed failed:", err);
    await pool.end();
    process.exit(1);
});
