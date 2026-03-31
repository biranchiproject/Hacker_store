import { Pool } from 'pg';
import 'dotenv/config';

async function checkSchema() {
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    try {
        const res = await pool.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'apps'");
        console.log("Columns in 'apps' table:");
        res.rows.forEach(row => console.log(`- ${row.column_name}: ${row.data_type}`));
    } catch (e) {
        console.error("Error checking schema:", e);
    } finally {
        await pool.end();
    }
}

checkSchema();
