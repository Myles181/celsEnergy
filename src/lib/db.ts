"use server";

import { neon, neonConfig } from "@neondatabase/serverless";
import ws from "ws";
import bcrypt from "bcryptjs";
import { DEFAULT_SOLAR_CONFIG } from "./solar-config";

// Required for Node.js environments (local dev). No-op in edge runtimes.
neonConfig.webSocketConstructor = ws;

function getDb() {
  const url = process.env["DATABASE_URL"];
  if (!url) throw new Error("DATABASE_URL is not set");
  // Strip channel_binding param — not supported by the WebSocket driver
  const cleanUrl = url.replace(/[&?]channel_binding=[^&]*/g, "");
  return neon(cleanUrl);
}

export async function initDb() {
  const sql = getDb();

  await sql`
    CREATE TABLE IF NOT EXISTS admin_credentials (
      id INTEGER PRIMARY KEY DEFAULT 1,
      username TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS otp_sessions (
      id TEXT PRIMARY KEY,
      otp TEXT NOT NULL,
      purpose TEXT NOT NULL,
      expires_at TIMESTAMPTZ NOT NULL,
      used BOOLEAN DEFAULT FALSE
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS admin_sessions (
      token TEXT PRIMARY KEY,
      expires_at TIMESTAMPTZ NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS solar_config (
      id INTEGER PRIMARY KEY DEFAULT 1,
      config JSONB NOT NULL,
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  // Seed admin credentials if not present
  const creds = await sql`SELECT id FROM admin_credentials WHERE id = 1`;
  if (creds.length === 0) {
    const username = process.env["ADMIN_USERNAME"] ?? "celsAdmin";
    const password = process.env["ADMIN_PASSWORD"] ?? "celsPassword";
    const hash = await bcrypt.hash(password, 12);
    await sql`
      INSERT INTO admin_credentials (id, username, password_hash)
      VALUES (1, ${username}, ${hash})
    `;
  }

  // Seed solar config if not present
  const cfg = await sql`SELECT id FROM solar_config WHERE id = 1`;
  if (cfg.length === 0) {
    await sql`
      INSERT INTO solar_config (id, config)
      VALUES (1, ${JSON.stringify(DEFAULT_SOLAR_CONFIG)})
    `;
  }

  await sql`
    CREATE TABLE IF NOT EXISTS page_visits (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      device TEXT NOT NULL DEFAULT 'unknown',
      referrer TEXT,
      arrived_at TIMESTAMPTZ DEFAULT NOW(),
      duration_seconds INTEGER DEFAULT 0
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS quote_events (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      event_type TEXT NOT NULL,
      package_selected TEXT,
      has_calc_data BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  // Customer reviews. Deletes are soft: status flips to 'deleted' and such rows
  // are never returned to the public site or the admin UI — only visible to
  // someone querying the database directly.
  await sql`
    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      role TEXT,
      rating INTEGER NOT NULL,
      text TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'published',
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  // FAQs — managed by admin (add/remove). sort_order controls display order.
  await sql`
    CREATE TABLE IF NOT EXISTS faqs (
      id TEXT PRIMARY KEY,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  // Seed the FAQ list once so the public page isn't empty on first run.
  const faqCount = await sql`SELECT COUNT(*)::int AS c FROM faqs`;
  if (Number((faqCount[0] as Record<string, unknown>)?.['c'] ?? 0) === 0) {
    for (let i = 0; i < DEFAULT_FAQS.length; i++) {
      const f = DEFAULT_FAQS[i]!;
      await sql`
        INSERT INTO faqs (id, question, answer, sort_order)
        VALUES (${crypto.randomUUID()}, ${f.question}, ${f.answer}, ${i})
      `;
    }
  }
}

const DEFAULT_FAQS: { question: string; answer: string }[] = [
  {
    question: "What areas do you cover?",
    answer:
      "We install and service solar systems for homes and businesses across Nigeria, with our core team based in and around Owerri and Lagos. If you're outside these areas, reach out on WhatsApp and we'll confirm coverage for your location.",
  },
  {
    question: "How do I know what size system I need?",
    answer:
      "Use our free Solar Calculator on the homepage. Add your appliances and it instantly estimates your peak power load and recommends a suitable package. Unlike basic inverters that overload and shut down, we size a properly matched hybrid system for your real day-and-night load.",
  },
  {
    question: "How much does a solar system cost?",
    answer:
      "It depends on your energy needs. Our packages start at ₦1,850,000 for the 3.5 kVA Home Starter (apartments & small homes), ₦2,950,000 for the 5 kVA Family Backup (medium homes), and custom pricing for the 10 kVA Commercial Kit (offices, shops & estates). Run the calculator for a tailored estimate, then request a full quote.",
  },
  {
    question: "Will the system still work during a power outage?",
    answer:
      "Yes. Our hybrid systems include battery storage, so your essential appliances keep running during grid outages and through the night. We size the battery bank to the backup hours you need.",
  },
  {
    question: "Do your systems work at night?",
    answer:
      "They do. During the day the panels power your home and charge the batteries; at night your home runs off the stored energy. This is why correct battery sizing matters, and it's built into every recommendation we make.",
  },
  {
    question: "How long does installation take?",
    answer:
      "A typical residential installation is completed within 1–3 days once the equipment is on site, depending on system size and roof type. Commercial installations are scheduled after an on-site assessment.",
  },
  {
    question: "What warranty do you offer?",
    answer:
      "Installation is covered by a 1-year warranty on the Home Starter, 2 years on the Family Backup, and a 3-year maintenance plan on the Commercial Kit. Panels, inverters, and batteries also carry their own manufacturer warranties.",
  },
  {
    question: "Do you offer maintenance and support after installation?",
    answer:
      "Yes. We're your long-term power partner, not just installers. We offer scheduled maintenance, system checks, and responsive support. Commercial packages include a dedicated maintenance plan.",
  },
  {
    question: "Can I start small and expand my system later?",
    answer:
      "Absolutely. We design systems that can be scaled as your needs grow — adding more panels, battery capacity, or a larger inverter down the line. Tell us your plans and we'll size the initial setup with future expansion in mind.",
  },
  {
    question: "Will solar completely replace my generator and grid bill?",
    answer:
      "A properly sized system can dramatically cut or eliminate generator fuel costs and reduce your grid dependence. How fully it replaces them depends on the size you choose and your usage — we'll be honest about what each package realistically covers.",
  },
  {
    question: "How do I get a quote?",
    answer:
      "Run the calculator to get your recommended package, then submit the quote form — it sends your full estimate and load details straight to our team on WhatsApp, ready for a fast response. You can also message us directly anytime.",
  },
];

export { getDb };
