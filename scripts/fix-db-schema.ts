import { Pool } from "pg";
import "dotenv/config";

async function fixSchema() {
    console.log("Starting surgical database schema update...");
    const pool = new Pool({ 
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false } // Common requirement for cloud DBs
    });

    try {
        // 1. Rename app_icon to app_photo if it exists
        try {
            await pool.query(`ALTER TABLE site_settings RENAME COLUMN app_icon TO app_photo;`);
            console.log("✅ Renamed app_icon to app_photo");
        } catch (e: any) {
            console.log("ℹ️ Skipping rename: app_icon column might not exist or app_photo already exists");
        }

        // 2. Add new columns to site_settings
        await pool.query(`
            ALTER TABLE site_settings 
            ADD COLUMN IF NOT EXISTS background_effect text NOT NULL DEFAULT 'none',
            ADD COLUMN IF NOT EXISTS background_image text,
            ADD COLUMN IF NOT EXISTS total_visits integer NOT NULL DEFAULT 0,
            ADD COLUMN IF NOT EXISTS fake_visits_offset integer NOT NULL DEFAULT 5000,
            ADD COLUMN IF NOT EXISTS fake_downloads_offset integer NOT NULL DEFAULT 1200;
        `);
        console.log("✅ Added analytics and branding columns to site_settings");

        // 3. Add downloads to apps
        await pool.query(`
            ALTER TABLE apps ADD COLUMN IF NOT EXISTS downloads integer NOT NULL DEFAULT 0;
        `);
        console.log("✅ Added downloads column to apps");

        console.log("🚀 Schema update complete. Please restart the server.");
    } catch (e: any) {
        console.error("❌ Schema update FAILED:", e.message);
    } finally {
        await pool.end();
    }
}

fixSchema();
