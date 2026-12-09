"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { users } from "@/lib/users";
import Logo from "@/components/Logo";

const employees = users.filter((u) => u.role === "employee");
const manager = users.find((u) => u.role === "manager");

export default function Login() {
  const router = useRouter();
  const [role, setRole] = useState("manager");
  const [pick, setPick] = useState(employees[0].id);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");

  const demo = role === "manager" ? manager : employees.find((e) => e.id === pick);

  function switchRole(r) {
    setRole(r);
    setUsername("");
    setPassword("");
    setError("");
  }

  function fill() {
    setUsername(demo.username);
    setPassword(demo.password);
    setError("");
  }

  function handleLogin(e) {
    e.preventDefault();
    const user = users.find(
      (u) => u.username === username.trim().toLowerCase() && u.password === password
    );
    if (!user) return setError("Username or password is incorrect. Use the demo account shown above.");
    localStorage.setItem("user", JSON.stringify(user));
    router.push(user.role === "manager" ? "/manager" : "/employee");
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      {/* Left brand panel */}
      <section className="relative hidden overflow-hidden bg-[#0F1B33] p-12 text-white lg:block">
        <div className="relative z-10 max-w-md">
          <div className="flex items-center gap-3">
            <Logo size={40} />
            <span className="text-xl font-bold">Crystal People</span>
          </div>
          <h1 className="mt-16 text-4xl font-extrabold leading-tight">
            Reviews your team can actually learn from.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-slate-300">
            Score each person once a month, write clear feedback, and let everyone see their progress over time.
            AI checks that every score matches the comment before it is sent.
          </p>
        </div>
        <svg
          className="absolute -bottom-24 -right-28 w-[560px]"
          viewBox="0 0 600 800"
          aria-hidden="true"
        >
          <polygon points="300,60 560,300 300,330" fill="#7C86F0" />
          <polygon points="300,60 40,300 300,330" fill="#6470E6" />
          <polygon points="40,300 300,330 300,760" fill="#3A45B8" />
          <polygon points="560,300 300,330 300,760" fill="#2E8F9B" />
        </svg>
      </section>

      {/* Right sign-in */}
      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <Logo size={30} />
            <span className="text-lg font-bold">Crystal People</span>
          </div>

          <h2 className="text-2xl font-bold">Sign in</h2>
          <p className="mt-1 text-sm text-slate-500">Choose how you are signing in.</p>

          <div className="mt-6 grid grid-cols-2 rounded-xl bg-slate-200/70 p-1" role="tablist">
            {[
              ["manager", "I am a manager"],
              ["employee", "I am an employee"],
            ].map(([key, label]) => (
              <button
                key={key}
                role="tab"
                aria-selected={role === key}
                onClick={() => switchRole(key)}
                className={`rounded-lg py-2 text-sm font-semibold transition ${
                  role === key ? "bg-white text-[#0F1B33] shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {role === "employee" && (
            <div className="mt-5">
              <label className="text-sm font-medium text-slate-700" htmlFor="emp">
                Employee account
              </label>
              <select
                id="emp"
                value={pick}
                onChange={(e) => {
                  setPick(e.target.value);
                  setUsername("");
                  setPassword("");
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
              >
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="mt-5 rounded-xl border border-indigo-200 bg-indigo-50/60 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#0F1B33]">Demo account for this role</p>
                <p className="mt-2 text-sm text-slate-700">
                  Username: <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[13px]">{demo.username}</span>
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  Password: <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[13px]">{demo.password}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={fill}
                className="shrink-0 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-[#4F5BD5] ring-1 ring-indigo-200 hover:bg-indigo-50"
              >
                Fill in for me
              </button>
            </div>
          </div>

          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-700" htmlFor="u">Username</label>
              <input
                id="u"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700" htmlFor="p">Password</label>
              <div className="relative mt-1">
                <input
                  id="p"
                  type={show ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 pr-16 text-sm text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => setShow(!show)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-xs font-medium text-slate-500 hover:text-slate-800"
                >
                  {show ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-lg bg-[#4F5BD5] py-2.5 text-sm font-semibold text-white transition hover:bg-[#3F4BC4]"
            >
              Sign in
            </button>
          </form>

          <p className="mt-6 text-xs leading-relaxed text-slate-500">
            This is a prototype, so accounts are fixed in the code. In production, HR would create accounts and
            people would sign in with company SSO or Supabase Auth.
          </p>
        </div>
      </section>
    </main>
  );
}