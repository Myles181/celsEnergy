import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, HelpCircle, Calculator, MessageSquare } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";

import logoImage from "@/assets/cels-logo.jpg";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "Frequently Asked Questions | CELS Energy Limited" },
      {
        name: "description",
        content:
          "Answers to common questions about CELS Energy solar installation, system sizing, pricing, batteries, warranty, and maintenance for homes and businesses in Nigeria.",
      },
    ],
  }),
  component: FaqPage,
});

const FAQS: { q: string; a: string }[] = [
  {
    q: "What areas do you cover?",
    a: "We install and service solar systems for homes and businesses across Nigeria, with our core team based in and around Owerri and Lagos. If you're outside these areas, reach out on WhatsApp and we'll confirm coverage for your location.",
  },
  {
    q: "How do I know what size system I need?",
    a: "Use our free Solar Calculator on the homepage. Add your appliances and it instantly estimates your peak power load and recommends a suitable package. Unlike basic inverters that overload and shut down, we size a properly matched hybrid system for your real day-and-night load.",
  },
  {
    q: "How much does a solar system cost?",
    a: "It depends on your energy needs. Our packages start at ₦1,850,000 for the 3.5 kVA Home Starter (apartments & small homes), ₦2,950,000 for the 5 kVA Family Backup (medium homes), and custom pricing for the 10 kVA Commercial Kit (offices, shops & estates). Run the calculator for a tailored estimate, then request a full quote.",
  },
  {
    q: "Will the system still work during a power outage?",
    a: "Yes. Our hybrid systems include battery storage, so your essential appliances keep running during grid outages and through the night. We size the battery bank to the backup hours you need.",
  },
  {
    q: "Do your systems work at night?",
    a: "They do. During the day the panels power your home and charge the batteries; at night your home runs off the stored energy. This is why correct battery sizing matters, and it's built into every recommendation we make.",
  },
  {
    q: "How long does installation take?",
    a: "A typical residential installation is completed within 1–3 days once the equipment is on site, depending on system size and roof type. Commercial installations are scheduled after an on-site assessment.",
  },
  {
    q: "What warranty do you offer?",
    a: "Installation is covered by a 1-year warranty on the Home Starter, 2 years on the Family Backup, and a 3-year maintenance plan on the Commercial Kit. Panels, inverters, and batteries also carry their own manufacturer warranties.",
  },
  {
    q: "Do you offer maintenance and support after installation?",
    a: "Yes. We're your long-term power partner, not just installers. We offer scheduled maintenance, system checks, and responsive support. Commercial packages include a dedicated maintenance plan.",
  },
  {
    q: "Can I start small and expand my system later?",
    a: "Absolutely. We design systems that can be scaled as your needs grow — adding more panels, battery capacity, or a larger inverter down the line. Tell us your plans and we'll size the initial setup with future expansion in mind.",
  },
  {
    q: "Will solar completely replace my generator and grid bill?",
    a: "A properly sized system can dramatically cut or eliminate generator fuel costs and reduce your grid dependence. How fully it replaces them depends on the size you choose and your usage — we'll be honest about what each package realistically covers.",
  },
  {
    q: "How do I get a quote?",
    a: "Run the calculator to get your recommended package, then submit the quote form — it sends your full estimate and load details straight to our team on WhatsApp, ready for a fast response. You can also message us directly anytime.",
  },
];

function FaqPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <img src={logoImage} alt="CELS Energy" className="h-9 w-9 rounded-lg object-cover" />
            <span className="font-semibold text-foreground">CELS Energy</span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-brand-green"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to site
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-green-light px-3.5 py-1 text-xs font-semibold uppercase tracking-wide text-brand-green">
            <HelpCircle className="h-3.5 w-3.5" />
            Help Center
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Frequently asked questions
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Everything you need to know about going solar with CELS Energy. Can't find your answer? Reach out and we'll help.
          </p>
        </div>

        <Accordion type="single" collapsible className="mt-10 w-full">
          {FAQS.map((item, i) => (
            <AccordionItem key={i} value={`item-${i}`}>
              <AccordionTrigger className="text-left text-base font-semibold text-foreground hover:text-brand-green">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        {/* CTA */}
        <div className="mt-14 rounded-2xl border border-border/60 bg-brand-green-light/40 p-8 text-center">
          <h2 className="text-xl font-bold text-foreground">Still have questions?</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Size your system in minutes or send us a message — we're happy to help you plan the right setup.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild className="bg-brand-green text-white hover:bg-brand-green/90">
              <Link to="/" hash="calculator">
                <Calculator className="mr-2 h-4 w-4" />
                Try the solar calculator
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/" hash="quote">
                <MessageSquare className="mr-2 h-4 w-4" />
                Request a quote
              </Link>
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
