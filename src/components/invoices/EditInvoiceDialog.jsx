"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { updateInvoiceRequest } from "@/lib/invoices/client";
import Button from "@/components/ui/Button";
import { inputClass, labelClass } from "@/components/ui/field";

export default function EditInvoiceDialog({ invoice, onClose, onSaved }) {
  const dialogRef = useRef(null);
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (invoice) {
      setForm({
        supplier: invoice.supplier ?? "",
        gstin: invoice.gstin ?? "",
        number: invoice.number ?? "",
        date: invoice.date ?? "",
        value: invoice.value ?? 0,
      });
      setError("");
      dialogRef.current?.showModal();
    } else {
      dialogRef.current?.close();
    }
  }, [invoice]);

  if (!invoice || !form) {
    return <dialog ref={dialogRef} className="rounded-2xl p-0 backdrop:bg-black/40" />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const { invoice: saved } = await updateInvoiceRequest(invoice.id, {
        ...form,
        value: Number(form.value),
      });
      onSaved(saved);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      className="w-[calc(100%-24px)] max-w-xl rounded-2xl border border-black/10 bg-white p-5 text-zinc-900 shadow-xl backdrop:bg-black/50 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100"
    >
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-lg font-semibold tracking-tight">Edit bill</h3>
        <button
          type="button"
          onClick={onClose}
          className="grid h-8 w-8 place-items-center rounded-lg text-zinc-400 hover:bg-black/5 hover:text-zinc-700 dark:hover:bg-white/10 dark:hover:text-zinc-200"
          aria-label="Close"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className={labelClass}>
          Vendor
          <input
            required
            className={inputClass}
            value={form.supplier}
            onChange={(e) => setForm({ ...form, supplier: e.target.value })}
          />
        </label>

        <label className={labelClass}>
          Vendor GSTIN
          <input
            className={inputClass}
            value={form.gstin}
            onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
          />
        </label>

        <label className={labelClass}>
          Bill number
          <input
            required
            className={inputClass}
            value={form.number}
            onChange={(e) => setForm({ ...form, number: e.target.value })}
          />
        </label>

        <label className={labelClass}>
          Bill date
          <input
            required
            type="date"
            className={inputClass}
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
          />
        </label>

        <label className={`sm:col-span-2 ${labelClass}`}>
          Total bill amount
          <input
            required
            type="number"
            step="0.01"
            min="0"
            className={inputClass}
            value={form.value}
            onChange={(e) => setForm({ ...form, value: e.target.value })}
          />
        </label>

        {error && (
          <p className="col-span-full rounded-lg bg-red-50 p-2.5 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
            {error}
          </p>
        )}

        <div className="col-span-full flex justify-end gap-2 border-t border-black/8 pt-4 dark:border-white/10">
          <Button type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? "Saving..." : "Save changes"}
          </Button>
        </div>
      </form>
    </dialog>
  );
}
