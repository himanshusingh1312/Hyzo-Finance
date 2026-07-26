"use client";

import { useRouter, usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { useCurrentUser } from "@/lib/auth/useCurrentUser";
import Button from "@/components/ui/Button";
import { NAV_ITEMS } from "./nav-items";

const ROLE_LABEL = { owner: "Owner", accountant: "Accountant" };

function initials(name) {
  return (name || "")
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function Topbar() {
  const pathname = usePathname();
  const router = useRouter();
  const current = NAV_ITEMS.find((item) => pathname?.startsWith(item.href));
  const { user } = useCurrentUser();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="mb-6 flex flex-col gap-3 border-b border-black/8 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/10">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{current?.title ?? "Hyzo Finance"}</h1>
        <span className="text-sm text-zinc-500 dark:text-zinc-400">
          Hyzo purchase bills &middot; FY 2026-27
        </span>
      </div>
      {user && (
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 flex-none place-items-center rounded-full bg-gradient-to-br from-sky-500 to-indigo-500 text-xs font-semibold text-white">
              {initials(user.name)}
            </span>
            <div className="grid text-sm leading-tight">
              <span className="font-medium text-zinc-800 dark:text-zinc-100">{user.name}</span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                {ROLE_LABEL[user.role] ?? user.role}
              </span>
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={handleLogout}>
            <LogOut size={14} aria-hidden="true" /> Log out
          </Button>
        </div>
      )}
    </div>
  );
}
