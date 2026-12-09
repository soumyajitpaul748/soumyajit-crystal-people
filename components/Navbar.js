"use client";
import { useRouter } from "next/navigation";
import Logo from "@/components/Logo";

export default function Navbar({ user, subtitle }) {
  const router = useRouter();

  function logout() {
    localStorage.removeItem("user");
    router.push("/");
  }

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
        <div className="flex items-center gap-3">
          <Logo size={34} />
          <div className="leading-tight">
            <p className="text-[15px] font-bold text-[#0F1B33]">Crystal People</p>
            <p className="text-xs text-slate-500">{subtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden text-right leading-tight sm:block">
            <p className="text-sm font-semibold text-slate-900">{user.name}</p>
            <p className="text-xs capitalize text-slate-500">{user.role}</p>
          </div>
          <div className="grid h-9 w-9 place-items-center rounded-full bg-[#0F1B33] text-sm font-bold text-white">
            {user.name[0]}
          </div>
          <button
            onClick={logout}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}