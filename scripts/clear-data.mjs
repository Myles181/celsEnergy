// One-off: wipe accumulated test data. Keeps admin credentials, active admin
// sessions, and the solar config intact. Run: node --env-file=.env scripts/clear-data.mjs
import { neon, neonConfig } from "@neondatabase/serverless";
import ws from "ws";

neonConfig.webSocketConstructor = ws;

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}
const sql = neon(url.replace(/[&?]channel_binding=[^&]*/g, ""));

const tables = ["page_visits", "quote_events", "reviews", "otp_sessions"];

for (const t of tables) {
  try {
    const before = await sql`SELECT COUNT(*)::int AS c FROM ${sql.unsafe(t)}`;
    await sql`DELETE FROM ${sql.unsafe(t)}`;
    console.log(`cleared ${t}: removed ${before[0].c} rows`);
  } catch (e) {
    console.log(`skip ${t}: ${e.message}`);
  }
}

console.log("Done. Admin credentials, sessions, and solar config left untouched.");
