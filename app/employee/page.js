"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Navbar from "@/components/Navbar";

const dims = [
  ["output_quality", "Output quality"],
  ["attendance", "Attendance"],
  ["teamwork", "Teamwork"],
];
const avg = (r) => (r.output_quality + r.attendance + r.teamwork) / 3;
const toDate = (m) => {
  const [y, mo] = m.split("-");
  return new Date(Number(y), Number(mo) - 1, 1);
};
const monthName = (m) => toDate(m).toLocaleString("en-US", { month: "long", year: "numeric" });
const monthShort = (m) => toDate(m).toLocaleString("en-US", { month: "short" });
const tone = (n) =>
  n >= 4
    ? { bar: "bg-emerald-500", chip: "bg-emerald-50 text-emerald-700" }
    : n >= 3
    ? { bar: "bg-amber-400", chip: "bg-amber-50 text-amber-700" }
    : { bar: "bg-rose-500", chip: "bg-rose-50 text-rose-700" };

export default function Employee() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    const u = JSON.parse(localStorage.getItem("user") || "null");
    if (!u || u.role !== "employee") {
      router.push("/");
      return;
    }
    setUser(u);
    supabase
      .from("reviews")
      .select("*")
      .eq("employee_id", u.id)
      .order("month", { ascending: false })
      .then(({ data }) => {
        setReviews(data || []);
        setLoading(false);
      });
  }, [router]);

  async function summarise() {
    setAiLoading(true);
    setSummary("");
    try {
      const last3 = reviews
        .slice(0, 3)
        .reverse()
        .map((r) => ({
          month: r.month,
          output_quality: r.output_quality,
          attendance: r.attendance,
          teamwork: r.teamwork,
          comment: r.comment,
        }));
      const r = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "summary", payload: last3 }),
      });
      const data = await r.json();
      if (data.error) throw new Error(data.error);
      setSummary(String(data.result).replace(/\*\*/g, ""));
    } catch (e) {
      setSummary("The summary could not be created right now. Please try again in a minute.");
    }
    setAiLoading(false);
  }

  if (!user) return null;

  const latest = reviews[0];
  const previous = reviews[1];
  const chron = [...reviews].reverse().slice(-6);

  return (
    <div className="min-h-screen">
      <Navbar user={user} subtitle="My performance" />

      <main className="mx-auto max-w-5xl px-5 py-8">
        <h1 className="text-2xl font-extrabold">Hi {user.name}</h1>
        <p className="mt-1 text-sm text-slate-500">
          {latest
            ? `Your latest review is for ${monthName(latest.month)}.`
            : "Your manager has not written a review for you yet."}
        </p>

        {loading && <p className="mt-6 text-sm text-slate-500">Loading your reviews...</p>}

        {!loading && reviews.length === 0 && (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            No reviews yet. Scores and feedback will show up here after your manager submits one.
          </div>
        )}

        {latest && (
          <>
            {/* Latest scores */}
            <section className="mt-6 grid gap-4 sm:grid-cols-3">
              {dims.map(([key, label]) => {
                const diff = previous ? latest[key] - previous[key] : null;
                const t = tone(latest[key]);
                return (
                  <div key={key} className="rounded-2xl border border-slate-200 bg-white p-5">
                    <p className="text-sm text-slate-500">{label}</p>
                    <p className="mt-1 text-4xl font-extrabold">
                      {latest[key]}
                      <span className="text-lg font-semibold text-slate-400"> / 5</span>
                    </p>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div className={`h-full rounded-full ${t.bar}`} style={{ width: `${(latest[key] / 5) * 100}%` }} />
                    </div>
                    <p
                      className={`mt-3 text-xs font-semibold ${
                        diff > 0 ? "text-emerald-700" : diff < 0 ? "text-rose-700" : "text-slate-500"
                      }`}
                    >
                      {diff === null
                        ? "First review"
                        : diff > 0
                        ? `Up ${diff} since last month`
                        : diff < 0
                        ? `Down ${Math.abs(diff)} since last month`
                        : "Same as last month"}
                    </p>
                  </div>
                );
              })}
            </section>

            {/* Trend + AI summary */}
            <section className="mt-6 grid gap-4 lg:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <h2 className="font-bold">Average score by month</h2>
                <div className="mt-5 flex h-28 items-end gap-2">
                  {chron.map((r) => (
                    <div key={r.id} className="flex flex-1 flex-col items-center justify-end gap-1">
                      <span className="text-xs font-semibold">{avg(r).toFixed(1)}</span>
                      <div
                        className="w-full rounded-t-md bg-[#4F5BD5]"
                        style={{ height: `${(avg(r) / 5) * 64}px` }}
                      />
                      <span className="text-[11px] text-slate-500">{monthShort(r.month)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-white p-5 lg:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-bold">Your last 3 months in plain English</h2>
                    <p className="text-sm text-slate-500">Written by AI from your scores and your manager's feedback.</p>
                  </div>
                  <button
                    onClick={summarise}
                    disabled={aiLoading}
                    className="rounded-lg bg-[#4F5BD5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#3F4BC4] disabled:opacity-50"
                  >
                    {aiLoading ? "Writing..." : summary ? "Write it again" : "Summarise my progress"}
                  </button>
                </div>
                {summary && (
                  <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-slate-800">{summary}</p>
                )}
              </div>
            </section>

            {/* Timeline */}
            <section className="mt-8">
              <h2 className="text-lg font-bold">Your timeline</h2>
              <div className="mt-4 ml-3 space-y-5 border-l-2 border-indigo-200">
                {reviews.map((r) => (
                  <div key={r.id} className="relative pl-6">
                    <span className="absolute -left-[9px] top-5 h-4 w-4 rounded-full border-4 border-[#F4F6FB] bg-[#4F5BD5]" />
                    <div className="rounded-2xl border border-slate-200 bg-white p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-bold">{monthName(r.month)}</p>
                        <p className="text-sm text-slate-500">
                          Average <span className="font-bold text-slate-900">{avg(r).toFixed(1)}</span> / 5
                        </p>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {dims.map(([key, label]) => (
                          <span key={key} className={`rounded-md px-2.5 py-1 text-xs font-semibold ${tone(r[key]).chip}`}>
                            {label} {r[key]}/5
                          </span>
                        ))}
                      </div>
                      <p className="mt-4 text-sm leading-relaxed text-slate-700">{r.comment}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}