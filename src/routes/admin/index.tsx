import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  AreaChart, Area,
  BarChart, Bar,
  PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer,
} from "recharts";
import { Shield, LogOut, Settings, Save, Plus, Trash2, Eye, EyeOff, RefreshCw, Users, Clock, MessageSquare, MonitorSmartphone, Smartphone, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  adminLogin,
  adminVerifyOtp,
  validateSession,
  getAdminSolarConfig,
  updateSolarConfig,
  getActivityData,
  getAdminReviews,
  deleteReview,
  getFaqs,
  addFaq,
  deleteFaq,
  type ActivityData,
  type Review,
  type Faq,
} from "@/lib/admin-server";
import type { SolarConfig, HybridInverter, LithiumBattery } from "@/lib/solar-config";

export const Route = createFileRoute("/admin/")({
  component: AdminPage,
});

function formatDuration(secs: number): string {
  if (secs < 60) return `${secs}s`;
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return s > 0 ? `${m}m ${s}s` : `${m}m`;
}

function formatRelative(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

type Step = "login" | "otp" | "dashboard";
type TabId = "activity" | "reviews" | "faqs" | "formula" | "tiers" | "inverters" | "batteries";

function AdminPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>("login");
  const [token, setToken] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");
  const [activeTab, setActiveTab] = useState<TabId>("activity");
  const [config, setConfig] = useState<SolarConfig | null>(null);
  const [showPass, setShowPass] = useState(false);
  const [activity, setActivity] = useState<ActivityData | null>(null);
  const [activityLoading, setActivityLoading] = useState(false);
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [faqs, setFaqs] = useState<Faq[] | null>(null);
  const [faqsLoading, setFaqsLoading] = useState(false);
  const [newQuestion, setNewQuestion] = useState("");
  const [newAnswer, setNewAnswer] = useState("");
  const [addingFaq, setAddingFaq] = useState(false);
  const [deletingFaqId, setDeletingFaqId] = useState("");

  // Login form
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Check existing session on mount
  useEffect(() => {
    const saved = sessionStorage.getItem("cels_admin_token");
    if (!saved) return;
    validateSession({ data: { token: saved } }).then(({ valid }) => {
      if (valid) {
        setToken(saved);
        setStep("dashboard");
        loadConfig(saved);
        loadActivity(saved);
        loadReviews(saved);
        loadFaqs(saved);
      } else {
        sessionStorage.removeItem("cels_admin_token");
      }
    });
  }, []);

  async function loadConfig(t: string) {
    const cfg = await getAdminSolarConfig({ data: { token: t } });
    setConfig(cfg);
  }

  async function loadActivity(t: string) {
    setActivityLoading(true);
    try {
      const data = await getActivityData({ data: { token: t } });
      setActivity(data);
    } catch { /* ignore */ }
    finally { setActivityLoading(false); }
  }

  async function loadReviews(t: string) {
    setReviewsLoading(true);
    try {
      const data = await getAdminReviews({ data: { token: t } });
      setReviews(data);
    } catch { /* ignore */ }
    finally { setReviewsLoading(false); }
  }

  async function handleDeleteReview(id: string) {
    if (!window.confirm("Delete this review? It will be permanently removed from the site and the admin panel.")) return;
    setDeletingId(id);
    try {
      await deleteReview({ data: { token, id } });
      setReviews((prev) => (prev ? prev.filter((r) => r.id !== id) : prev));
    } catch { /* ignore */ }
    finally { setDeletingId(""); }
  }

  async function loadFaqs(t: string) {
    setFaqsLoading(true);
    try {
      const data = await getFaqs();
      setFaqs(data);
    } catch { /* ignore */ }
    finally { setFaqsLoading(false); }
  }

  async function handleAddFaq(e: React.FormEvent) {
    e.preventDefault();
    if (newQuestion.trim().length < 3 || newAnswer.trim().length < 3) return;
    setAddingFaq(true);
    try {
      await addFaq({ data: { token, question: newQuestion.trim(), answer: newAnswer.trim() } });
      setNewQuestion("");
      setNewAnswer("");
      await loadFaqs(token);
    } catch { /* ignore */ }
    finally { setAddingFaq(false); }
  }

  async function handleDeleteFaq(id: string) {
    if (!window.confirm("Delete this FAQ? It will be removed from the public FAQ page.")) return;
    setDeletingFaqId(id);
    try {
      await deleteFaq({ data: { token, id } });
      setFaqs((prev) => (prev ? prev.filter((f) => f.id !== id) : prev));
    } catch { /* ignore */ }
    finally { setDeletingFaqId(""); }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const { sessionId: sid } = await adminLogin({ data: { username, password } });
      setSessionId(sid);
      setStep("otp");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const { token: t } = await adminVerifyOtp({ data: { sessionId, otp } });
      sessionStorage.setItem("cels_admin_token", t);
      setToken(t);
      setStep("dashboard");
      loadConfig(t);
      loadActivity(t);
      loadReviews(t);
      loadFaqs(t);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "OTP verification failed");
    } finally {
      setSubmitting(false);
    }
  }

  function handleLogout() {
    sessionStorage.removeItem("cels_admin_token");
    setToken("");
    setStep("login");
    setUsername("");
    setPassword("");
    setOtp("");
  }

  async function handleSave() {
    if (!config) return;
    setSaving(true);
    setSaveMsg("");
    try {
      await updateSolarConfig({ data: { token, config } });
      setSaveMsg("Saved successfully");
      setTimeout(() => setSaveMsg(""), 3000);
    } catch (err: unknown) {
      setSaveMsg(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  // ── Login screen ──────────────────────────────────────────────────────────
  if (step === "login") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-green-light/30 px-4">
        <Card className="w-full max-w-sm shadow-xl">
          <CardHeader className="text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-brand-green/10">
              <Shield className="h-6 w-6 text-brand-green" />
            </div>
            <CardTitle className="text-xl">Admin Portal</CardTitle>
            <p className="text-sm text-muted-foreground">CELS Energy Limited</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPass ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <Button type="submit" className="w-full bg-brand-green text-white hover:bg-brand-green/90" disabled={submitting}>
                {submitting ? "Verifying…" : "Continue"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ── OTP screen ────────────────────────────────────────────────────────────
  if (step === "otp") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-green-light/30 px-4">
        <Card className="w-full max-w-sm shadow-xl">
          <CardHeader className="text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-brand-green/10">
              <Shield className="h-6 w-6 text-brand-green" />
            </div>
            <CardTitle className="text-xl">Check your email</CardTitle>
            <p className="text-sm text-muted-foreground">
              A 6-digit code was sent to the admin email. Enter it below.
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleOtp} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="otp">One-time code</Label>
                <Input
                  id="otp"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  inputMode="numeric"
                  placeholder="000000"
                  className="text-center text-xl tracking-widest"
                  required
                />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <Button type="submit" className="w-full bg-brand-green text-white hover:bg-brand-green/90" disabled={submitting}>
                {submitting ? "Verifying…" : "Verify"}
              </Button>
              <button type="button" onClick={() => setStep("login")} className="w-full text-sm text-muted-foreground hover:text-foreground">
                Back to login
              </button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ── Dashboard ─────────────────────────────────────────────────────────────
  if (!config) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading config…</p>
      </div>
    );
  }

  const tabs: { id: TabId; label: string }[] = [
    { id: "activity", label: "Activity" },
    { id: "reviews", label: "Reviews" },
    { id: "faqs", label: "FAQs" },
    { id: "formula", label: "Formula" },
    { id: "tiers", label: "Tiers" },
    { id: "inverters", label: "Inverters" },
    { id: "batteries", label: "Batteries" },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Shield className="h-5 w-5 text-brand-green" />
            <span className="font-semibold">CELS Admin</span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate({ to: "/admin/settings" })}
              className="gap-1.5"
            >
              <Settings className="h-4 w-4" />
              Settings
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-1.5 text-destructive hover:text-destructive">
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Solar Config</h1>
            <p className="text-sm text-muted-foreground">Changes affect all calculator recommendations immediately on save.</p>
          </div>
          <div className="flex items-center gap-3">
            {saveMsg && (
              <span className={cn("text-sm", saveMsg.includes("uccess") ? "text-brand-green" : "text-destructive")}>
                {saveMsg}
              </span>
            )}
            <Button onClick={handleSave} disabled={saving} className="bg-brand-green text-white hover:bg-brand-green/90 gap-1.5">
              <Save className="h-4 w-4" />
              {saving ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="relative mb-6">
          <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-xl border border-border/60 bg-muted/40 p-1">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={cn(
                  "shrink-0 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                  activeTab === t.id
                    ? "bg-white shadow-sm text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
          {/* edge-fade hints that there's more to scroll */}
          <div className="pointer-events-none absolute inset-y-1 left-1 w-6 rounded-l-lg bg-gradient-to-r from-muted to-transparent" />
          <div className="pointer-events-none absolute inset-y-1 right-1 w-6 rounded-r-lg bg-gradient-to-l from-muted to-transparent" />
        </div>

        {/* Activity tab */}
        {activeTab === "activity" && (
          <div className="space-y-6">
            {/* Stat cards */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                { label: "Total Visitors", value: activity?.totalVisitors ?? "—", icon: Users, color: "text-brand-green" },
                { label: "Today", value: activity?.todayVisitors ?? "—", icon: Users, color: "text-brand-blue" },
                { label: "Avg Time on Site", value: activity ? formatDuration(activity.avgDurationSeconds) : "—", icon: Clock, color: "text-brand-gold" },
                { label: "WhatsApp Sent", value: activity?.whatsappSent ?? "—", icon: MessageSquare, color: "text-brand-green" },
              ].map(({ label, value, icon: Icon, color }) => (
                <Card key={label} className="border-border/60">
                  <CardContent className="p-4">
                    <Icon className={cn("h-5 w-5 mb-2", color)} />
                    <p className="text-2xl font-bold">{String(value)}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Conversion funnel */}
            {activity && (
              <Card className="border-border/60">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Quote Funnel</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {[
                    { label: "Visitors", value: activity.totalVisitors, color: "bg-brand-green" },
                    { label: "Opened quote form", value: activity.formOpens, color: "bg-brand-gold" },
                    { label: "Sent WhatsApp message", value: activity.whatsappSent, color: "bg-brand-blue" },
                  ].map(({ label, value, color }) => {
                    const pct = activity.totalVisitors > 0 ? Math.round((value / activity.totalVisitors) * 100) : 0;
                    return (
                      <div key={label}>
                        <div className="mb-1 flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">{label}</span>
                          <span className="font-semibold">{value} <span className="text-xs font-normal text-muted-foreground">({pct}%)</span></span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-muted">
                          <div className={cn("h-2 rounded-full transition-all", color)} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            )}

            {/* Charts row */}
            {activity && (
              <div className="grid gap-4 lg:grid-cols-2">
                {/* Visitor trend */}
                <Card className="border-border/60">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Visitors — last 14 days</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {activity.visitsByDay.length === 0 ? (
                      <p className="py-8 text-center text-sm text-muted-foreground">No data yet</p>
                    ) : (
                      <ResponsiveContainer width="100%" height={200}>
                        <AreaChart data={activity.visitsByDay} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                          <defs>
                            <linearGradient id="visitorGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#16a34a" stopOpacity={0.25} />
                              <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                          <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                          <YAxis allowDecimals={false} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                          <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                          <Area type="monotone" dataKey="visitors" stroke="#16a34a" strokeWidth={2} fill="url(#visitorGrad)" dot={{ r: 3, fill: "#16a34a" }} />
                        </AreaChart>
                      </ResponsiveContainer>
                    )}
                  </CardContent>
                </Card>

                {/* Funnel events by day */}
                <Card className="border-border/60">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Quote funnel — last 14 days</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {activity.eventsByDay.length === 0 ? (
                      <p className="py-8 text-center text-sm text-muted-foreground">No data yet</p>
                    ) : (
                      <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={activity.eventsByDay} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                          <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                          <YAxis allowDecimals={false} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                          <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                          <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                          <Bar dataKey="formOpens" name="Form opens" fill="#d97706" radius={[3, 3, 0, 0]} />
                          <Bar dataKey="whatsappSent" name="WhatsApp sent" fill="#16a34a" radius={[3, 3, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </CardContent>
                </Card>

                {/* Device breakdown */}
                <Card className="border-border/60">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Device breakdown</CardTitle>
                  </CardHeader>
                  <CardContent className="flex items-center justify-center">
                    {activity.deviceBreakdown.length === 0 ? (
                      <p className="py-8 text-center text-sm text-muted-foreground">No data yet</p>
                    ) : (
                      <ResponsiveContainer width="100%" height={200}>
                        <PieChart>
                          <Pie
                            data={activity.deviceBreakdown}
                            dataKey="count"
                            nameKey="device"
                            cx="50%"
                            cy="50%"
                            outerRadius={80}
                            label={({ device, percent }) => `${device} ${Math.round((percent as number) * 100)}%`}
                            labelLine={false}
                          >
                            {activity.deviceBreakdown.map((_entry, i) => (
                              <Cell key={i} fill={["#16a34a", "#2563eb", "#d97706"][i % 3]} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                        </PieChart>
                      </ResponsiveContainer>
                    )}
                  </CardContent>
                </Card>

                {/* Time on site distribution */}
                <Card className="border-border/60">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Time on site</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {activity.durationBuckets.every((b) => b.count === 0) ? (
                      <p className="py-8 text-center text-sm text-muted-foreground">No data yet</p>
                    ) : (
                      <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={activity.durationBuckets} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                          <XAxis dataKey="label" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                          <YAxis allowDecimals={false} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                          <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                          <Bar dataKey="count" name="Visitors" fill="#2563eb" radius={[3, 3, 0, 0]}>
                            {activity.durationBuckets.map((_entry, i) => (
                              <Cell key={i} fill={["#2563eb", "#16a34a", "#d97706", "#7c3aed"][i % 4]} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}

            <div className="grid gap-4 lg:grid-cols-2">
              {/* Recent visitors */}
              <Card className="border-border/60">
                <CardHeader className="flex flex-row items-center justify-between pb-3">
                  <CardTitle className="text-base">Recent Visitors</CardTitle>
                  <button onClick={() => loadActivity(token)} className="text-muted-foreground hover:text-foreground">
                    <RefreshCw className={cn("h-4 w-4", activityLoading && "animate-spin")} />
                  </button>
                </CardHeader>
                <CardContent>
                  {!activity || activity.recentVisits.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No visits recorded yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {activity.recentVisits.map((v, i) => (
                        <div key={i} className="flex items-center justify-between rounded-lg border border-border/40 px-3 py-2 text-sm">
                          <div className="flex items-center gap-2">
                            {v.device === "mobile"
                              ? <Smartphone className="h-3.5 w-3.5 text-muted-foreground" />
                              : <MonitorSmartphone className="h-3.5 w-3.5 text-muted-foreground" />}
                            <span className="capitalize text-muted-foreground">{v.device}</span>
                          </div>
                          <span className="text-xs text-muted-foreground">{formatDuration(v.durationSeconds)}</span>
                          <span className="text-xs text-muted-foreground">{formatRelative(v.arrivedAt)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Recent quote events */}
              <Card className="border-border/60">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Recent Quote Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  {!activity || activity.recentQuoteEvents.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No quote activity yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {activity.recentQuoteEvents.map((q, i) => (
                        <div key={i} className="flex items-center justify-between rounded-lg border border-border/40 px-3 py-2 text-sm">
                          <div className="flex items-center gap-2">
                            <span className={cn("inline-flex h-2 w-2 rounded-full", q.eventType === "whatsapp_sent" ? "bg-brand-green" : "bg-brand-gold")} />
                            <span className="font-medium">{q.eventType === "whatsapp_sent" ? "WhatsApp sent" : "Form opened"}</span>
                          </div>
                          <span className="max-w-[120px] truncate text-xs text-muted-foreground">{q.packageSelected}</span>
                          <span className="text-xs text-muted-foreground">{formatRelative(q.createdAt)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

          </div>
        )}

        {/* Reviews tab */}
        {activeTab === "reviews" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">Customer Reviews</h2>
                <p className="text-sm text-muted-foreground">
                  Submitted by customers on the public reviews page. Deleting removes a review
                  from the site permanently.
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => loadReviews(token)}
                className="gap-1.5"
                disabled={reviewsLoading}
              >
                <RefreshCw className={cn("h-4 w-4", reviewsLoading && "animate-spin")} />
                Refresh
              </Button>
            </div>

            {reviewsLoading && reviews === null ? (
              <p className="text-sm text-muted-foreground">Loading reviews…</p>
            ) : !reviews || reviews.length === 0 ? (
              <Card className="border-border/60">
                <CardContent className="py-10 text-center text-sm text-muted-foreground">
                  No reviews yet.
                </CardContent>
              </Card>
            ) : (
              reviews.map((review) => (
                <Card key={review.id} className="border-border/60">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-foreground">{review.name}</span>
                          {review.role && (
                            <span className="text-xs text-muted-foreground">· {review.role}</span>
                          )}
                        </div>
                        <div className="mt-1 flex items-center gap-1">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={cn(
                                "h-3.5 w-3.5",
                                i < review.rating ? "fill-brand-gold text-brand-gold" : "text-muted-foreground/30"
                              )}
                            />
                          ))}
                          <span className="ml-2 text-xs text-muted-foreground">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="mt-3 text-sm text-foreground">{review.text}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteReview(review.id)}
                        disabled={deletingId === review.id}
                        className="shrink-0 gap-1.5 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                        {deletingId === review.id ? "Deleting…" : "Delete"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}

        {/* FAQs tab */}
        {activeTab === "faqs" && (
          <div className="space-y-6">
            {/* Add new FAQ */}
            <Card className="border-border/60">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Add a question</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddFaq} className="space-y-4">
                  <div>
                    <Label htmlFor="faq-q">Question</Label>
                    <Input
                      id="faq-q"
                      value={newQuestion}
                      onChange={(e) => setNewQuestion(e.target.value)}
                      placeholder="e.g. Do you offer financing?"
                      className="mt-1.5"
                      maxLength={300}
                    />
                  </div>
                  <div>
                    <Label htmlFor="faq-a">Answer</Label>
                    <textarea
                      id="faq-a"
                      value={newAnswer}
                      onChange={(e) => setNewAnswer(e.target.value)}
                      placeholder="Write the answer customers will see…"
                      rows={4}
                      maxLength={3000}
                      className="mt-1.5 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={addingFaq || newQuestion.trim().length < 3 || newAnswer.trim().length < 3}
                    className="bg-brand-green text-white hover:bg-brand-green/90 gap-1.5"
                  >
                    <Plus className="h-4 w-4" />
                    {addingFaq ? "Adding…" : "Add question"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Existing FAQs */}
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">
                {faqs && faqs.length > 0 ? `${faqs.length} question${faqs.length > 1 ? "s" : ""}` : "Questions"}
              </h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => loadFaqs(token)}
                className="gap-1.5"
                disabled={faqsLoading}
              >
                <RefreshCw className={cn("h-4 w-4", faqsLoading && "animate-spin")} />
                Refresh
              </Button>
            </div>

            {faqsLoading && faqs === null ? (
              <p className="text-sm text-muted-foreground">Loading questions…</p>
            ) : !faqs || faqs.length === 0 ? (
              <Card className="border-border/60">
                <CardContent className="py-10 text-center text-sm text-muted-foreground">
                  No questions yet. Add one above.
                </CardContent>
              </Card>
            ) : (
              faqs.map((faq) => (
                <Card key={faq.id} className="border-border/60">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground">{faq.question}</p>
                        <p className="mt-2 text-sm text-muted-foreground">{faq.answer}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteFaq(faq.id)}
                        disabled={deletingFaqId === faq.id}
                        className="shrink-0 gap-1.5 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                        {deletingFaqId === faq.id ? "Deleting…" : "Delete"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}

        {/* Formula tab */}
        {activeTab === "formula" && (
          <div className="grid gap-5 sm:grid-cols-2">
            {[
              { key: "lossFactor", label: "Loss Factor", hint: "System losses (wiring, heat). Default: 1.3", min: 1.0, max: 1.8, step: 0.05 },
              { key: "inverterDerating", label: "Inverter Derating", hint: "Safe operating capacity. Default: 0.8 (80%)", min: 0.5, max: 1.0, step: 0.05 },
              { key: "inverterHeadroom", label: "Inverter Headroom", hint: "Safety buffer on top. Default: 1.25 (25%)", min: 1.0, max: 2.0, step: 0.05 },
              { key: "batteryDod", label: "Battery DoD", hint: "Usable battery depth. Default: 0.85 (85%)", min: 0.5, max: 1.0, step: 0.05 },
              { key: "panelEfficiency", label: "Panel Efficiency", hint: "Dust/shade losses. Default: 0.85 (85%)", min: 0.5, max: 1.0, step: 0.05 },
              { key: "peakSunHours", label: "Peak Sun Hours", hint: "Daily solar hours (Nigeria avg: 5)", min: 2, max: 8, step: 0.5 },
              { key: "defaultPanelWatts", label: "Default Panel Watts", hint: "Panel wattage used in calculations", min: 100, max: 800, step: 10 },
            ].map(({ key, label, hint, min, max, step }) => (
              <Card key={key} className="border-border/60">
                <CardContent className="p-4">
                  <Label className="text-sm font-semibold">{label}</Label>
                  <p className="mb-3 mt-0.5 text-xs text-muted-foreground">{hint}</p>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={min}
                      max={max}
                      step={step}
                      value={config[key as keyof SolarConfig] as number}
                      onChange={(e) =>
                        setConfig((c) => c && ({ ...c, [key]: parseFloat(e.target.value) }))
                      }
                      className="flex-1 accent-brand-green"
                    />
                    <Input
                      type="number"
                      min={min}
                      max={max}
                      step={step}
                      value={config[key as keyof SolarConfig] as number}
                      onChange={(e) =>
                        setConfig((c) => c && ({ ...c, [key]: parseFloat(e.target.value) }))
                      }
                      className="w-20 text-center text-sm"
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
            <Card className="border-border/60">
              <CardContent className="p-4">
                <Label className="text-sm font-semibold">Minimum Inverter Index</Label>
                <p className="mb-3 mt-0.5 text-xs text-muted-foreground">Never recommend below this inverter (0 = no minimum)</p>
                <select
                  value={config.minInverterIndex}
                  onChange={(e) => setConfig((c) => c && ({ ...c, minInverterIndex: parseInt(e.target.value) }))}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  {config.hybridInverters.map((inv, i) => (
                    <option key={i} value={i}>{i}: {inv.model}</option>
                  ))}
                </select>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Tiers tab */}
        {activeTab === "tiers" && (
          <div className="grid gap-5 md:grid-cols-3">
            {(["economy", "standard", "premium"] as const).map((tier) => (
              <Card key={tier} className="border-border/60">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base capitalize">{tier}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {[
                    { key: "batteryMult", label: "Battery Multiplier", hint: "× base battery kWh", step: 0.1 },
                    { key: "extraPanels", label: "Extra Panels", hint: "Panels added above base count", step: 1 },
                    { key: "invSteps", label: "Inverter Steps Up", hint: "Steps above minimum inverter", step: 1 },
                  ].map(({ key, label, hint, step }) => (
                    <div key={key}>
                      <Label className="text-sm">{label}</Label>
                      <p className="mb-1 text-xs text-muted-foreground">{hint}</p>
                      <Input
                        type="number"
                        step={step}
                        min={0}
                        value={config.tiers[tier][key as keyof typeof config.tiers.economy]}
                        onChange={(e) =>
                          setConfig((c) =>
                            c && ({
                              ...c,
                              tiers: {
                                ...c.tiers,
                                [tier]: {
                                  ...c.tiers[tier],
                                  [key]: parseFloat(e.target.value),
                                },
                              },
                            })
                          )
                        }
                        className="text-sm"
                      />
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Inverters tab */}
        {activeTab === "inverters" && (
          <div className="space-y-3">
            <div className="hidden grid-cols-[1fr_80px_80px_100px_44px] gap-2 px-2 text-xs font-semibold text-muted-foreground sm:grid">
              <span>Model name</span><span>kVA</span><span>Voltage</span><span>Max Watts</span><span />
            </div>
            {config.hybridInverters.map((inv, i) => (
              <div key={i} className="grid grid-cols-1 gap-2 rounded-lg border border-border/60 p-3 sm:grid-cols-[1fr_80px_80px_100px_44px] sm:items-center sm:p-2">
                <Input
                  value={inv.model}
                  onChange={(e) => {
                    const updated = [...config.hybridInverters];
                    updated[i] = { ...inv, model: e.target.value };
                    setConfig((c) => c && ({ ...c, hybridInverters: updated }));
                  }}
                  className="text-sm"
                  placeholder="Model name"
                />
                <Input type="number" step={0.1} min={0} value={inv.kva}
                  onChange={(e) => {
                    const updated = [...config.hybridInverters];
                    updated[i] = { ...inv, kva: parseFloat(e.target.value) };
                    setConfig((c) => c && ({ ...c, hybridInverters: updated }));
                  }} className="text-sm" placeholder="kVA" />
                <select value={inv.voltage}
                  onChange={(e) => {
                    const updated = [...config.hybridInverters];
                    updated[i] = { ...inv, voltage: parseInt(e.target.value) };
                    setConfig((c) => c && ({ ...c, hybridInverters: updated }));
                  }}
                  className="rounded-md border border-input bg-background px-2 py-2 text-sm">
                  <option value={12}>12V</option>
                  <option value={24}>24V</option>
                  <option value={48}>48V</option>
                </select>
                <Input type="number" step={100} min={0} value={inv.maxWatts}
                  onChange={(e) => {
                    const updated = [...config.hybridInverters];
                    updated[i] = { ...inv, maxWatts: parseInt(e.target.value) };
                    setConfig((c) => c && ({ ...c, hybridInverters: updated }));
                  }} className="text-sm" placeholder="Max W" />
                <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive"
                  onClick={() => setConfig((c) => c && ({ ...c, hybridInverters: c.hybridInverters.filter((_, idx) => idx !== i) }))}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button variant="outline" size="sm" className="gap-1.5"
              onClick={() => setConfig((c) => c && ({ ...c, hybridInverters: [...c.hybridInverters, { model: "", kva: 0, voltage: 48, maxWatts: 0 } as HybridInverter] }))}>
              <Plus className="h-4 w-4" /> Add inverter
            </Button>
          </div>
        )}

        {/* Batteries tab */}
        {activeTab === "batteries" && (
          <div className="space-y-3">
            <div className="hidden grid-cols-[1fr_80px_80px_44px] gap-2 px-2 text-xs font-semibold text-muted-foreground sm:grid">
              <span>Model name</span><span>kWh</span><span>Voltage</span><span />
            </div>
            {config.lithiumBatteries.map((bat, i) => (
              <div key={i} className="grid grid-cols-1 gap-2 rounded-lg border border-border/60 p-3 sm:grid-cols-[1fr_80px_80px_44px] sm:items-center sm:p-2">
                <Input value={bat.model}
                  onChange={(e) => {
                    const updated = [...config.lithiumBatteries];
                    updated[i] = { ...bat, model: e.target.value };
                    setConfig((c) => c && ({ ...c, lithiumBatteries: updated }));
                  }} className="text-sm" placeholder="Model name" />
                <Input type="number" step={0.1} min={0} value={bat.kwh}
                  onChange={(e) => {
                    const updated = [...config.lithiumBatteries];
                    updated[i] = { ...bat, kwh: parseFloat(e.target.value) };
                    setConfig((c) => c && ({ ...c, lithiumBatteries: updated }));
                  }} className="text-sm" placeholder="kWh" />
                <select value={bat.voltage}
                  onChange={(e) => {
                    const updated = [...config.lithiumBatteries];
                    updated[i] = { ...bat, voltage: parseInt(e.target.value) };
                    setConfig((c) => c && ({ ...c, lithiumBatteries: updated }));
                  }}
                  className="rounded-md border border-input bg-background px-2 py-2 text-sm">
                  <option value={12}>12V</option>
                  <option value={24}>24V</option>
                  <option value={48}>48V</option>
                </select>
                <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive"
                  onClick={() => setConfig((c) => c && ({ ...c, lithiumBatteries: c.lithiumBatteries.filter((_, idx) => idx !== i) }))}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button variant="outline" size="sm" className="gap-1.5"
              onClick={() => setConfig((c) => c && ({ ...c, lithiumBatteries: [...c.lithiumBatteries, { model: "", kwh: 0, voltage: 48 } as LithiumBattery] }))}>
              <Plus className="h-4 w-4" /> Add battery
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
