import { Pool } from "pg";
import "dotenv/config";

async function patchDatabase() {
    console.log("Applying final schema patch for Brog Tools...");
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    try {
        // Drop old columns if they exist with wrong types to avoid conflicts, 
        // but since it's a new DB we can just ensure they are correct.
        
        // Screenshoots must be JSONB
        await pool.query(`ALTER TABLE apps DROP COLUMN IF EXISTS screenshots;`);
        await pool.query(`ALTER TABLE apps ADD COLUMN screenshots jsonb DEFAULT '[]'::jsonb NOT NULL;`);
        
        // File size should be integer as per schema.ts
        await pool.query(`ALTER TABLE apps DROP COLUMN IF EXISTS file_size;`);
        await pool.query(`ALTER TABLE apps ADD COLUMN file_size integer;`);
        
        // Ensure other columns exist
        await pool.query(`ALTER TABLE apps ADD COLUMN IF NOT EXISTS pwa_url text;`);
        await pool.query(`ALTER TABLE apps ADD COLUMN IF NOT EXISTS apk_url text;`);
        await pool.query(`ALTER TABLE apps ADD COLUMN IF NOT EXISTS version_name text;`);
        await pool.query(`ALTER TABLE apps ADD COLUMN IF NOT EXISTS version_code integer;`);
        
        console.log("Database schema successfully patched with JSONB and correct types!");
    } catch (e) {
        console.error("Error patching database:", e);
    } finally {
        await pool.end();
    }
}

patchDatabase();
