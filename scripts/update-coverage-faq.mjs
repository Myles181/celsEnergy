// One-off: set the "What areas do you cover?" FAQ answer to the approved copy.
// Run: node --env-file=.env scripts/update-coverage-faq.mjs
import { neon, neonConfig } from "@neondatabase/serverless";
import ws from "ws";

neonConfig.webSocketConstructor = ws;

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}
const sql = neon(url.replace(/[&?]channel_binding=[^&]*/g, ""));

const answer =
  "We install and service solar systems for homes and businesses across Nigeria, with our office and core team based in Owerri, Imo State. If you're outside this area, reach out on WhatsApp and we'll confirm coverage for your location.";

const res = await sql`
  UPDATE faqs SET answer = ${answer}
  WHERE question = 'What areas do you cover?'
  RETURNING id
`;
console.log(`Updated ${res.length} FAQ row(s).`);
