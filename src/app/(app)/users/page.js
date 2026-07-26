"use client";

import { useEffect, useState } from "react";
import { useCurrentUser } from "@/lib/auth/useCurrentUser";
import { fetchUsers } from "@/lib/auth/users-client";
import { TableSkeleton } from "@/components/ui/Skeleton";
import AddUserForm from "@/components/users/AddUserForm";
import UsersTable from "@/components/users/UsersTable";

export default function UsersPage() {
  const { user } = useCurrentUser();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    try {
      setUsers(await fetchUsers());
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <section className="grid gap-4">
      <div className="rounded-lg bg-sky-50 p-3 text-sm text-sky-900 dark:bg-sky-900/30 dark:text-sky-200">
        Only the owner can add or deactivate team members. There is no shared inbox yet, so hand new
        sign-in details to each person yourself.
      </div>

      <AddUserForm onCreated={load} />

      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      {loading ? (
        <TableSkeleton rows={3} columns={6} />
      ) : (
        <UsersTable users={users} currentUserId={user?.id} onChanged={load} />
      )}
    </section>
  );
}
