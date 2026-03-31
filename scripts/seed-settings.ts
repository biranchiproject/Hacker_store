import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import { siteSettings } from "../shared/schema.js";
import { eq } from "drizzle-orm";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required");
}

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

const db = drizzle(pool);

async function seedSettings() {
  console.log("Seeding site settings...");
  
  const existing = await db.select().from(siteSettings).where(eq(siteSettings.id, 1));
  
  if (existing.length === 0) {
    await db.insert(siteSettings).values({
      id: 1,
      appName: "Brog Tools",
      appIcon: "Terminal",
      primaryColor: "#00ff9f",
      secondaryColor: "#00c3ff",
      accentColor: "#ff00ff",
      themePreset: "midnight",
      backgroundEffect: "none"
    });
    console.log("Default site settings initialized.");
  } else {
    console.log("Site settings already exist.");
  }
}

seedSettings()
  .catch(console.error)
  .finally(() => {
    pool.end();
    process.exit();
  });
