import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Star, ArrowLeft, Quote, CheckCircle2, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { submitReview, getPublicReviews } from "@/lib/admin-server";
import { Reveal } from "@/components/reveal";

import logoImage from "@/assets/cels-logo.jpg";

export const Route = createFileRoute("/reviews")({
  head: () => ({
    meta: [
      { title: "Customer Reviews | CELS Energy Limited" },
      {
        name: "description",
        content:
          "Read reviews from CELS Energy customers and share your own experience with our solar installations.",
      },
    ],
  }),
  component: ReviewsPage,
});

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr${hrs > 1 ? "s" : ""} ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days} day${days > 1 ? "s" : ""} ago`;
  return new Date(iso).toLocaleDateString();
}

function ReviewsPage() {
  const reviewsQuery = useQuery({
    queryKey: ["public-reviews"],
    queryFn: () => getPublicReviews(),
  });

  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (rating < 1) {
      setError("Please select a star rating.");
      return;
    }
    if (name.trim().length < 2) {
      setError("Please enter your name.");
      return;
    }
    if (text.trim().length < 10) {
      setError("Please write at least a sentence about your experience.");
      return;
    }
    setSubmitting(true);
    try {
      await submitReview({
        data: { name: name.trim(), role: role.trim(), rating, text: text.trim() },
      });
      setDone(true);
      setName("");
      setRole("");
      setRating(0);
      setText("");
      reviewsQuery.refetch();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not submit your review. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const reviews = reviewsQuery.data ?? [];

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

      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-semibold uppercase tracking-wide text-brand-green">
            Customer Reviews
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            What our customers say
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Real experiences from homes and businesses powered by CELS Energy — and a place to share yours.
          </p>
        </Reveal>

        {/* Submission form */}
        <Reveal className="mx-auto mt-12 max-w-2xl">
          <Card className="border-border/60 bg-white">
            <CardContent className="p-6 sm:p-8">
              {done ? (
                <div className="flex flex-col items-center py-6 text-center">
                  <CheckCircle2 className="h-12 w-12 text-brand-green" />
                  <h2 className="mt-4 text-xl font-semibold text-foreground">Thank you!</h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Your review is now live and visible to everyone on this page.
                  </p>
                  <Button
                    className="mt-6 bg-brand-green text-white hover:bg-brand-green/90"
                    onClick={() => setDone(false)}
                  >
                    Write another review
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <h2 className="text-lg font-semibold text-foreground">Leave a review</h2>

                  {/* Star rating */}
                  <div>
                    <Label className="mb-2 block">Your rating</Label>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => {
                        const value = i + 1;
                        const active = (hoverRating || rating) >= value;
                        return (
                          <button
                            key={value}
                            type="button"
                            onClick={() => setRating(value)}
                            onMouseEnter={() => setHoverRating(value)}
                            onMouseLeave={() => setHoverRating(0)}
                            aria-label={`${value} star${value > 1 ? "s" : ""}`}
                            className="p-1 transition-transform hover:scale-110"
                          >
                            <Star
                              className={cn(
                                "h-7 w-7 transition-colors",
                                active ? "fill-brand-gold text-brand-gold" : "text-muted-foreground/40"
                              )}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="rev-name">Your name</Label>
                      <Input
                        id="rev-name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Chinedu Obi"
                        className="mt-1.5"
                        maxLength={80}
                      />
                    </div>
                    <div>
                      <Label htmlFor="rev-role">
                        Role / location <span className="text-muted-foreground">(optional)</span>
                      </Label>
                      <Input
                        id="rev-role"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        placeholder="e.g. Homeowner, Lekki"
                        className="mt-1.5"
                        maxLength={80}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="rev-text">Your review</Label>
                    <Textarea
                      id="rev-text"
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      placeholder="Tell others about your experience with CELS Energy…"
                      className="mt-1.5 min-h-[120px]"
                      maxLength={1000}
                    />
                  </div>

                  {error && <p className="text-sm text-destructive">{error}</p>}

                  <Button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-brand-green text-white hover:bg-brand-green/90"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Submitting…
                      </>
                    ) : (
                      "Submit review"
                    )}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </Reveal>

        {/* Reviews list */}
        <div className="mx-auto mt-16 max-w-3xl">
          <h2 className="text-xl font-bold text-foreground">
            {reviews.length > 0 ? `${reviews.length} review${reviews.length > 1 ? "s" : ""}` : "Reviews"}
          </h2>

          {reviewsQuery.isLoading ? (
            <div className="mt-6 flex items-center gap-2 text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading reviews…
            </div>
          ) : reviews.length === 0 ? (
            <p className="mt-6 text-muted-foreground">
              No reviews yet — be the first to share your experience!
            </p>
          ) : (
            <div className="mt-6 space-y-4">
              {reviews.map((review, i) => (
                <Reveal key={review.id} delay={Math.min(i, 6) * 80}>
                <Card className="border-border/60 bg-white">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-green text-sm font-semibold text-white">
                          {review.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">{review.name}</p>
                          {review.role && (
                            <p className="text-xs text-muted-foreground">{review.role}</p>
                          )}
                        </div>
                      </div>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {timeAgo(review.createdAt)}
                      </span>
                    </div>
                    <div className="mt-4 flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={cn(
                            "h-4 w-4",
                            i < review.rating
                              ? "fill-brand-gold text-brand-gold"
                              : "text-muted-foreground/30"
                          )}
                        />
                      ))}
                    </div>
                    <div className="mt-3 flex gap-2">
                      <Quote className="h-4 w-4 shrink-0 text-brand-gold" />
                      <p className="text-foreground">{review.text}</p>
                    </div>
                  </CardContent>
                </Card>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
