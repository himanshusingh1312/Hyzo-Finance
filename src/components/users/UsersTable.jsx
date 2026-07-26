"use client";

import { Users } from "lucide-react";
import { formatDate } from "@/lib/format";
import { setUserActiveRequest } from "@/lib/auth/users-client";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";

const ROLE_LABEL = { owner: "Owner", accountant: "Accountant" };
const ROLE_BADGE_CLASS = {
  owner: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-200",
  accountant: "bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-200",
};

function initials(name) {
  return (name || "")
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function UsersTable({ users, currentUserId, onChanged }) {
  async function toggleActive(user) {
    try {
      await setUserActiveRequest(user.id, !user.active);
      onChanged();
    } catch (err) {
      alert(err.message);
    }
  }

  if (!users.length) {
    return <EmptyState icon={Users} title="No team members yet" description="Add an owner or accountant above." />;
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-black/8 bg-white shadow-sm dark:border-white/10 dark:bg-zinc-900">
      <table className="w-full min-w-[600px] border-collapse text-sm">
        <thead>
          <tr className="bg-black/[.03] text-left text-xs uppercase tracking-wide text-zinc-500 dark:bg-white/5 dark:text-zinc-400">
            <th className="px-3 py-2.5 font-medium">Name</th>
            <th className="px-3 py-2.5 font-medium">Email</th>
            <th className="px-3 py-2.5 font-medium">Role</th>
            <th className="px-3 py-2.5 font-medium">Added</th>
            <th className="px-3 py-2.5 font-medium">Status</th>
            <th className="px-3 py-2.5" />
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr
              key={user.id}
              className="border-t border-black/8 transition-colors hover:bg-black/[.015] dark:border-white/10 dark:hover:bg-white/[.03]"
            >
              <td className="px-3 py-3">
                <span className="flex items-center gap-2.5">
                  <span className="grid h-7 w-7 flex-none place-items-center rounded-full bg-gradient-to-br from-sky-500 to-indigo-500 text-[10px] font-semibold text-white">
                    {initials(user.name)}
                  </span>
                  <span className="font-medium text-zinc-800 dark:text-zinc-100">{user.name}</span>
                </span>
              </td>
              <td className="px-3 py-3 text-zinc-500 dark:text-zinc-400">{user.email}</td>
              <td className="px-3 py-3">
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${ROLE_BADGE_CLASS[user.role] ?? ""}`}>
                  {ROLE_LABEL[user.role] ?? user.role}
                </span>
              </td>
              <td className="px-3 py-3 whitespace-nowrap text-zinc-500 dark:text-zinc-400">
                {formatDate(user.createdAt?.slice(0, 10))}
              </td>
              <td className="px-3 py-3">
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    user.active
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200"
                      : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
                  }`}
                >
                  {user.active ? "Active" : "Deactivated"}
                </span>
              </td>
              <td className="px-3 py-3 text-right">
                <Button size="sm" onClick={() => toggleActive(user)} disabled={user.id === currentUserId && user.active}>
                  {user.active ? "Deactivate" : "Reactivate"}
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
