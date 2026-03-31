import { Pool } from 'pg';
import 'dotenv/config';

async function verifyAndPatch() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  try {
    console.log("Checking columns in 'apps'...");
    const res = await pool.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'apps'");
    const columns = res.rows.map(r => r.column_name);
    console.log("Current columns:", columns.join(", "));

    const colPatches = [
        { name: "screenshots", type: "jsonb DEFAULT '[]'::jsonb NOT NULL" },
        { name: "file_size", type: "integer" },
        { name: "pwa_url", type: "text" },
        { name: "status", type: "text DEFAULT 'pending' NOT NULL" },
        { name: "developer_id", type: "text" },
        { name: "apk_url", type: "text" },
        { name: "version_name", type: "text" },
        { name: "version_code", type: "integer" }
    ];

    for (const col of colPatches) {
        if (!columns.includes(col.name)) {
            console.log(`Adding ${col.name} column...`);
            await pool.query(`ALTER TABLE apps ADD COLUMN ${col.name} ${col.type};`);
        }
    }

    // Also check users table for roles
    const userRes = await pool.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'users'");
    const userCols = userRes.rows.map(r => r.column_name);
    if (!userCols.includes("role")) {
        console.log("Adding role column to users...");
        await pool.query("ALTER TABLE users ADD COLUMN role text DEFAULT 'user' NOT NULL;");
    }

    console.log("Schema verified and patched successfully.");
  } catch (err: any) {
    console.error("Patching error:", err.message);
  } finally {
    await pool.end();
  }
}

verifyAndPatch();
