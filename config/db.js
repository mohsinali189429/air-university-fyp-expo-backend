import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "../models/schema.js";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set. Check your .env file.");
}

const sql = neon(process.env.DATABASE_URL);
export const db = drizzle(sql, { schema });

export async function connectDB() {
  try {
    await sql`SELECT 1`;
    console.log("✅  PostgreSQL connected via Neon");
  } catch (err) {
    console.error("❌  Database connection failed:", err.message);
    process.exit(1);
  }
}