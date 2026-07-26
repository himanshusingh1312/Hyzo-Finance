"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCurrentUser } from "@/lib/auth/useCurrentUser";
import { NAV_ITEMS } from "./nav-items";

export default function Sidebar() {
  const pathname = usePathname();
  const { user } = useCurrentUser();
  const items = NAV_ITEMS.filter((item) => !item.ownerOnly || user?.role === "owner");

  return (
    <aside className="flex flex-col gap-3 rounded-2xl border border-black/8 bg-white/70 p-3 shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-zinc-900/60 md:min-h-[calc(100vh-2.5rem)] md:gap-6 md:p-4">
      <div className="flex items-center gap-3 px-1">
        <span className="grid h-9 w-9 flex-none place-items-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-500 font-semibold text-white shadow-md shadow-sky-500/25">
          H
        </span>
        <span className="grid gap-px">
          <span className="font-semibold tracking-tight">Hyzo Finance</span>
          <small className="text-zinc-500 dark:text-zinc-400">Invoice workspace</small>
        </span>
      </div>

      <nav
        className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 md:mx-0 md:grid md:overflow-visible md:px-0 md:pb-0"
        aria-label="Main navigation"
      >
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname?.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex min-h-[44px] flex-none items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors md:flex-auto ${
                active
                  ? "bg-sky-600 text-white shadow-sm shadow-sky-600/25 dark:bg-sky-500"
                  : "text-zinc-600 hover:bg-black/5 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-white/10 dark:hover:text-white"
              }`}
            >
              <Icon size={16} aria-hidden="true" className={active ? "" : "opacity-70"} />
              <span className="whitespace-nowrap">{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto hidden rounded-xl bg-gradient-to-br from-sky-50 to-indigo-50 p-3 text-xs text-sky-900 dark:from-sky-900/30 dark:to-indigo-900/20 dark:text-sky-200 md:block">
        <strong>FY 2026-27</strong>
        <br />
        <span className="text-sky-700/80 dark:text-sky-300/80">GST purchase register</span>
      </div>
    </aside>
  );
}
