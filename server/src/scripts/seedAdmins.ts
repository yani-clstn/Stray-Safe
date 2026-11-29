import "dotenv/config";
import path from "node:path";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { Pool } from "pg";

dotenv.config({ path: path.resolve(process.cwd(), "server/.env") });
dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl:
    process.env.NODE_ENV === "production" || process.env.DATABASE_URL?.includes("neon.tech")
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
    const passwordHash = await bcrypt.hash(admin.password, 12);

    await pool.query(
      `INSERT INTO admins (name, email, password_hash, is_active)
       VALUES ($1, $2, $3, true)
       ON CONFLICT (email) DO NOTHING`,
      [admin.name, email, passwordHash],
    );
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