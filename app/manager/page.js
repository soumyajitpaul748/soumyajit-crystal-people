"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { users } from "@/lib/users";
import Navbar from "@/components/Navbar";

const employees = users.filter((u) => u.role === "employee");
const dims = [
  ["output_quality", "Output quality", "Accuracy, completeness and delivery of work"],
  ["attendance", "Attendance", "Punctuality and reliability"],
  ["teamwork", "Teamwork", "Collaboration and communication"],
];
const labels = ["Poor", "Below par", "Meets expectations", "Strong", "Outstanding"];
const avg = (r) => (r.output_quality + r.attendance + r.teamwork) / 3;
const chip = (n) =>
  n >= 4 ? "bg-emerald-50 text-emerald-700" : n >= 3 ? "bg-amber-50 text-amber-700" : "bg-rose-50 text-rose-700";

function ScorePicker({ label, hint, value, onChange }) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <p className="text-sm font-semibold">{label}</p>
        <p className="text-xs font-medium text-[#4F5BD5]">{value} / 5, {labels[value - 1]}</p>
      </div>
      <p className="mb-2 text-xs text-slate-500">{hint}</p>
      <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label={label}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            onClick={() => onChange(n)}
            className={`h-10 rounded-lg border text-sm font-semibold transition ${
              value === n
                ? "border-[#4F5BD5] bg-[#4F5BD5] text-white"
                : "border-slate-200 bg-white text-slate-600 hover:border-[#4F5BD5]"
            }`}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Manager() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [employeeId, setEmployeeId] = useState(employees[0].id);
  const [month, setMonth] = useState("2026-12");
  const [scores, setScores] = useState({ output_quality: 3, attendance: 3, teamwork: 3 });
  const [comment, setComment] = useState("");
  const [ai, setAi] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState(null);
  const [monthReviews, setMonthReviews] = useState([]);

  useEffect(() => {
    const u = JSON.parse(localStorage.getItem("user") || "null");
    if (!u || u.role !== "manager") router.push("/");
    else setUser(u);
  }, [router]);

  async function loadMonth() {
    const { data } = await supabase
      .from("reviews")
      .select("*")
      .eq("month", month)
      .order("created_at", { ascending: false });
    setMonthReviews(data || []);
  }

  useEffect(() => {
    if (user) loadMonth();
  }, [user, month]);

  async function checkWithAI() {
    if (!comment.trim()) return setNote({ type: "err", text: "Write a comment first, then run the AI check." });
    setNote(null);
    setAiLoading(true);
    setAi(null);
    try {
      const r = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "check", payload: { scores, comment } }),
      });
      const data = await r.json();
      if (data.error) throw new Error(data.error);
      setAi(data.result);
    } catch (e) {
      setNote({ type: "err", text: "AI check is unavailable right now. You can still save the review." });
    }
    setAiLoading(false);
  }

  async function submit() {
    setNote(null);
    if (!comment.trim()) return setNote({ type: "err", text: "Write a comment before saving." });
    const emp = employees.find((e) => e.id === employeeId);
    setSaving(true);
    const { error } = await supabase.from("reviews").insert({
      employee_id: emp.id,
      employee_name: emp.name,
      month,
      ...scores,
      comment,
    });
    setSaving(false);
    if (error) {
      setNote({
        type: "err",
        text: error.code === "23505" ? `${emp.name} already has a review for this month.` : error.message,
      });
    } else {
      setNote({ type: "ok", text: `Review saved for ${emp.name}.` });
      setComment("");
      setAi(null);
      setScores({ output_quality: 3, attendance: 3, teamwork: 3 });
      loadMonth();
    }
  }

  if (!user) return null;

  const reviewedIds = monthReviews.map((r) => r.employee_id);
  const pending = employees.filter((e) => !reviewedIds.includes(e.id));
  const alreadyReviewed = reviewedIds.includes(employeeId);
  const teamAvg = monthReviews.length ? monthReviews.reduce((s, r) => s + avg(r), 0) / monthReviews.length : null;
  const pct = Math.round((monthReviews.length / employees.length) * 100);

  return (
    <div className="min-h-screen">
      <Navbar user={user} subtitle="Manager dashboard" />

      <main className="mx-auto max-w-6xl px-5 py-8">
        {/* Summary strip */}
        <section className="grid divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="p-5">
            <p className="text-sm text-slate-500">Reviewed this month</p>
            <p className="mt-1 text-3xl font-extrabold">
              {monthReviews.length}
              <span className="text-lg font-semibold text-slate-400"> / {employees.length}</span>
            </p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-[#4F5BD5] transition-all" style={{ width: `${pct}%` }} />
            </div>
          </div>
          <div className="p-5">
            <p className="text-sm text-slate-500">Still waiting</p>
            <p className="mt-1 text-3xl font-extrabold">{pending.length}</p>
            <p className="mt-3 text-xs text-slate-500">Pick a name on the right to review them.</p>
          </div>
          <div className="p-5">
            <p className="text-sm text-slate-500">Team average</p>
            <p className="mt-1 text-3xl font-extrabold">
              {teamAvg ? teamAvg.toFixed(1) : "-"}
              <span className="text-lg font-semibold text-slate-400"> / 5</span>
            </p>
            <p className="mt-3 text-xs text-slate-500">Across all reviews saved for the month.</p>
          </div>
        </section>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {/* Review form */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2">
            <h2 className="text-lg font-bold">Write a review</h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-slate-700" htmlFor="emp">Employee</label>
                <select
                  id="emp"
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
                >
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name}
                      {reviewedIds.includes(e.id) ? " (reviewed)" : ""}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700" htmlFor="mo">Month</label>
                <input
                  id="mo"
                  type="month"
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
                />
              </div>
            </div>

            {alreadyReviewed && (
              <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
                This person already has a review for {month}. Pick another month or employee.
              </p>
            )}

            <div className="mt-6 space-y-5">
              {dims.map(([key, label, hint]) => (
                <ScorePicker
                  key={key}
                  label={label}
                  hint={hint}
                  value={scores[key]}
                  onChange={(n) => setScores({ ...scores, [key]: n })}
                />
              ))}
            </div>

            <div className="mt-6">
              <div className="flex items-baseline justify-between">
                <label className="text-sm font-semibold" htmlFor="cm">Feedback</label>
                <span className="text-xs text-slate-400">{comment.length} characters</span>
              </div>
              <textarea
                id="cm"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Name one thing they did well and one thing to improve, with an example of each."
                className="mt-1 h-32 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900"
              />
            </div>

            {ai && (
              <div
                className={`mt-4 rounded-xl border p-4 ${
                  ai.consistent ? "border-emerald-200 bg-emerald-50" : "border-amber-200 bg-amber-50"
                }`}
              >
                <p className="text-sm font-bold">
                  {ai.consistent ? "Scores and feedback match" : "Worth fixing before you save"}
                </p>
                {ai.issues?.length > 0 && (
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
                    {ai.issues.map((i, idx) => (
                      <li key={idx}>{i}</li>
                    ))}
                  </ul>
                )}
                {ai.improved_comment && (
                  <div className="mt-3 rounded-lg bg-white/80 p-3">
                    <p className="text-xs font-semibold text-slate-500">Suggested feedback</p>
                    <p className="mt-1 text-sm italic text-slate-800">{ai.improved_comment}</p>
                    <button
                      onClick={() => setComment(ai.improved_comment)}
                      className="mt-2 rounded-lg bg-[#4F5BD5] px-3 py-1.5 text-sm font-semibold text-white hover:bg-[#3F4BC4]"
                    >
                      Use this feedback
                    </button>
                  </div>
                )}
              </div>
            )}

            {note && (
              <p
                role="status"
                className={`mt-4 rounded-lg px-3 py-2 text-sm ${
                  note.type === "ok" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
                }`}
              >
                {note.text}
              </p>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={checkWithAI}
                disabled={aiLoading}
                className="rounded-lg border border-[#4F5BD5] px-4 py-2.5 text-sm font-semibold text-[#4F5BD5] hover:bg-indigo-50 disabled:opacity-50"
              >
                {aiLoading ? "Checking..." : "Check with AI"}
              </button>
              <button
                onClick={submit}
                disabled={saving || alreadyReviewed}
                className="rounded-lg bg-[#4F5BD5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3F4BC4] disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save review"}
              </button>
            </div>
          </section>

          {/* Pending list */}
          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold">Waiting for a review</h2>
            <p className="mt-1 text-sm text-slate-500">
              {pending.length} of {employees.length} in {month}
            </p>
            <ul className="mt-4 max-h-[420px] space-y-1 overflow-auto">
              {pending.map((e) => (
                <li key={e.id}>
                  <button
                    onClick={() => setEmployeeId(e.id)}
                    className={`flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-slate-50 ${
                      employeeId === e.id ? "bg-indigo-50 font-semibold" : ""
                    }`}
                  >
                    <span className="grid h-7 w-7 place-items-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">
                      {e.name[0]}
                    </span>
                    {e.name}
                  </button>
                </li>
              ))}
              {pending.length === 0 && <li className="text-sm text-emerald-700">Everyone has a review this month.</li>}
            </ul>
          </aside>
        </div>

        {/* Submitted reviews */}
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold">Reviews saved for {month}</h2>
          {monthReviews.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">Nothing saved yet. Your first review will appear here.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-2 font-medium">Employee</th>
                    <th className="py-2 font-medium">Output</th>
                    <th className="py-2 font-medium">Attendance</th>
                    <th className="py-2 font-medium">Teamwork</th>
                    <th className="py-2 font-medium">Average</th>
                    <th className="py-2 font-medium">Feedback</th>
                  </tr>
                </thead>
                <tbody>
                  {monthReviews.map((r) => (
                    <tr key={r.id} className="border-b border-slate-100 align-top">
                      <td className="py-3 font-semibold">{r.employee_name}</td>
                      {["output_quality", "attendance", "teamwork"].map((k) => (
                        <td key={k} className="py-3">
                          <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${chip(r[k])}`}>{r[k]}</span>
                        </td>
                      ))}
                      <td className="py-3 font-semibold">{avg(r).toFixed(1)}</td>
                      <td className="max-w-xs py-3 text-slate-600">{r.comment}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}