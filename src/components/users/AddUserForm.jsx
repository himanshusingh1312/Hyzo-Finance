"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";
import { ROLES } from "@/lib/auth/constants";
import { createUserRequest } from "@/lib/auth/users-client";
import Button from "@/components/ui/Button";
import { inputClass, labelClass, cardClass } from "@/components/ui/field";

const EMPTY_FORM = { name: "", email: "", role: ROLES.ACCOUNTANT, password: "" };

export default function AddUserForm({ onCreated }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [notice, setNotice] = useState(null);
  const [saving, setSaving] = useState(false);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const { user } = await createUserRequest(form);
      setNotice({
        tone: "success",
        text: `Account created for ${user.email}. Share these sign-in details with them: ${user.email} / ${form.password}`,
      });
      setForm(EMPTY_FORM);
      onCreated();
    } catch (err) {
      setNotice({ tone: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={`p-4 ${cardClass}`}>
      <h3 className="mb-3 flex items-center gap-2 font-medium">
        <UserPlus size={16} className="text-zinc-400" aria-hidden="true" /> Add a team member
      </h3>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className={labelClass}>
          Name
          <input required className={inputClass} value={form.name} onChange={(e) => update("name", e.target.value)} />
        </label>

        <label className={labelClass}>
          Email
          <input
            required
            type="email"
            className={inputClass}
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
          />
        </label>

        <label className={labelClass}>
          Role
          <select className={inputClass} value={form.role} onChange={(e) => update("role", e.target.value)}>
            <option value={ROLES.ACCOUNTANT}>Accountant</option>
            <option value={ROLES.OWNER}>Owner</option>
          </select>
        </label>

        <label className={labelClass}>
          Temporary password
          <input
            required
            minLength={8}
            type="text"
            className={inputClass}
            value={form.password}
            onChange={(e) => update("password", e.target.value)}
          />
        </label>

        <div className="col-span-full">
          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? "Creating..." : "Create account"}
          </Button>
        </div>
      </form>

      {notice && (
        <div
          className={`mt-3 rounded-lg p-3 text-sm ${
            notice.tone === "error"
              ? "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300"
              : "bg-sky-50 text-sky-900 dark:bg-sky-900/30 dark:text-sky-200"
          }`}
        >
          {notice.text}
        </div>
      )}
    </div>
  );
}
