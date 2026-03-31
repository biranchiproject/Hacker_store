import { Pool } from 'pg';
import 'dotenv/config';
import { spawn } from 'child_process';

const connectionString = process.env.DATABASE_URL;

async function finalize() {
  console.log("Starting final project initialization...");
  
  if (!connectionString) {
    console.error("DATABASE_URL is missing!");
    process.exit(1);
  }

  const pool = new Pool({ connectionString });
  
  try {
    console.log("Fixing database columns...");
    // Force recreate columns to ensure correct type and existence
    await pool.query(`
      ALTER TABLE apps ADD COLUMN IF NOT EXISTS screenshots jsonb DEFAULT '[]'::jsonb;
      ALTER TABLE apps ADD COLUMN IF NOT EXISTS file_size integer;
      ALTER TABLE apps ADD COLUMN IF NOT EXISTS pwa_url text;
      ALTER TABLE apps ADD COLUMN IF NOT EXISTS apk_url text;
    `);
    console.log("Database schema ready.");
    await pool.end();

    console.log("Starting development server...");
    const dev = spawn('npm', ['run', 'dev'], { stdio: 'inherit', shell: true });
    
    dev.on('error', (err) => {
      console.error("Failed to start server:", err);
    });
    
  } catch (err: any) {
    console.error("Initialization failed:", err.message);
    await pool.end();
    process.exit(1);
  }
}

finalize();
