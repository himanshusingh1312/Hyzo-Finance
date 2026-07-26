"use client";

import { useEffect, useState } from "react";
import { CircleCheck } from "lucide-react";
import { fetchInvoices, updateInvoiceRequest } from "@/lib/invoices/client";
import { formatMoney } from "@/lib/format";
import StatusBadge from "@/components/invoices/StatusBadge";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { TableSkeleton } from "@/components/ui/Skeleton";

export default function ReviewPage() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const data = await fetchInvoices({ months: "all" });
      setInvoices(data.filter((x) => x.status !== "done"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function markDone(invoice) {
    try {
      const { invoice: saved } = await updateInvoiceRequest(invoice.id, { verify: true });
      if (saved.status !== "done") {
        alert("Please correct the bill details shown in the problem column first.");
      }
      load();
    } catch (err) {
      alert(err.message);
    }
  }

  async function verifyAll() {
    setWorking(true);
    try {
      await Promise.all(
        invoices
          .filter((x) => x.issues.length === 0)
          .map((x) => updateInvoiceRequest(x.id, { verify: true }))
      );
      await load();
    } finally {
      setWorking(false);
    }
  }

  return (
    <section>
      <div className="mb-3 rounded-lg bg-sky-50 p-3 text-sm text-sky-900 dark:bg-sky-900/30 dark:text-sky-200">
        These bills have missing or doubtful details. Open each bill, correct it and mark it done.
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2.5">
        <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800 dark:bg-amber-900/30 dark:text-amber-200">
          {invoices.length} bills need checking
        </span>
        <Button size="sm" onClick={verifyAll} disabled={working}>
          {working ? "Working..." : "Mark correct bills as done"}
        </Button>
      </div>

      {loading ? (
        <TableSkeleton rows={4} columns={6} />
      ) : invoices.length === 0 ? (
        <EmptyState icon={CircleCheck} title="All bills are checked" description="Nothing needs your attention right now." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-black/8 bg-white shadow-sm dark:border-white/10 dark:bg-zinc-900">
          <table className="w-full min-w-[760px] border-collapse text-sm">
            <thead>
              <tr className="bg-black/[.03] text-left text-xs uppercase tracking-wide text-zinc-500 dark:bg-white/5 dark:text-zinc-400">
                <th className="px-3 py-2.5 font-medium">Vendor</th>
                <th className="px-3 py-2.5 font-medium">Bill number</th>
                <th className="px-3 py-2.5 font-medium">What to check</th>
                <th className="px-3 py-2.5 font-medium">Status</th>
                <th className="px-3 py-2.5 text-right font-medium">Total</th>
                <th className="px-3 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {invoices.map((invoice) => (
                <tr
                  key={invoice.id}
                  className="border-t border-black/8 transition-colors hover:bg-amber-50/50 dark:border-white/10 dark:hover:bg-amber-900/10"
                >
                  <td className="px-3 py-3 font-medium text-zinc-800 dark:text-zinc-100">{invoice.supplier}</td>
                  <td className="px-3 py-3 whitespace-nowrap">{invoice.number}</td>
                  <td className="px-3 py-3 text-zinc-600 dark:text-zinc-300">
                    {invoice.issues.join("; ") || "Please check this bill"}
                  </td>
                  <td className="px-3 py-3">
                    <StatusBadge status={invoice.status} />
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-right font-medium tabular-nums">
                    {formatMoney(invoice.value)}
                  </td>
                  <td className="px-3 py-3 text-right">
                    <Button size="sm" onClick={() => markDone(invoice)}>
                      Mark done
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
