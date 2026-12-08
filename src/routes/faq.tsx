import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, HelpCircle, Calculator, MessageSquare, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { getFaqs } from "@/lib/admin-server";
import { Reveal } from "@/components/reveal";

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

function FaqPage() {
  const { data: faqs = [], isLoading } = useQuery({
    queryKey: ["faqs"],
    queryFn: () => getFaqs(),
  });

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
        <Reveal className="text-center">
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
        </Reveal>

        {isLoading ? (
          <div className="mt-10 flex items-center justify-center gap-2 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading questions…
          </div>
        ) : faqs.length === 0 ? (
          <p className="mt-10 text-center text-muted-foreground">
            No questions yet. Check back soon.
          </p>
        ) : (
          <Accordion type="single" collapsible className="mt-10 w-full">
            {faqs.map((item) => (
              <AccordionItem key={item.id} value={item.id}>
                <AccordionTrigger className="text-left text-base font-semibold text-foreground hover:text-brand-green">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        )}

        {/* CTA */}
        <Reveal className="mt-14 rounded-2xl border border-border/60 bg-brand-green-light/40 p-8 text-center">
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
        </Reveal>
      </main>
    </div>
  );
}
