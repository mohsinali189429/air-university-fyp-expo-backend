import "dotenv/config";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);

async function fix() {
  try {
    console.log("Applying database schema fixes...");
    
    // Add missing columns
    await sql`ALTER TABLE projects ADD COLUMN IF NOT EXISTS submitted_by INTEGER;`;
    await sql`ALTER TABLE projects ADD COLUMN IF NOT EXISTS last_updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();`;
    
    // Set NOT NULL for last_updated_at
    await sql`ALTER TABLE projects ALTER COLUMN last_updated_at SET NOT NULL;`;
    
    // Remove old columns
    await sql`ALTER TABLE projects DROP COLUMN IF EXISTS votes;`;
    
    console.log("Database schema updated successfully!");
  } catch (err) {
    console.error("Fix failed:", err);
  }
}

fix();
