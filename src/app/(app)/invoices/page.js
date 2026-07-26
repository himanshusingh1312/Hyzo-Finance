"use client";

import { useEffect, useState } from "react";
import { Download, Search } from "lucide-react";
import { fetchInvoices, archiveInvoiceRequest } from "@/lib/invoices/client";
import { exportInvoicesToCsv } from "@/lib/invoices/export";
import { useCurrentUser } from "@/lib/auth/useCurrentUser";
import Button from "@/components/ui/Button";
import { inputClass, labelClass, cardClass } from "@/components/ui/field";
import { TableSkeleton } from "@/components/ui/Skeleton";
import InvoiceTable from "@/components/invoices/InvoiceTable";
import EditInvoiceDialog from "@/components/invoices/EditInvoiceDialog";

export default function InvoicesPage() {
  const { user } = useCurrentUser();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const data = await fetchInvoices({ status, search, months: "all" });
      setInvoices(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(load, search ? 250 : 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, search]);

  async function handleDelete(invoice) {
    if (!confirm(`Delete the bill from ${invoice.supplier} (${invoice.number})? It will be removed from all lists but kept for records.`)) {
      return;
    }
    try {
      await archiveInvoiceRequest(invoice.id);
      load();
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <section>
      <div className={`mb-3 flex flex-wrap items-end gap-2.5 p-3 ${cardClass}`}>
        <label className={`min-w-[220px] flex-1 ${labelClass}`}>
          Find a bill
          <div className="relative mt-1">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" aria-hidden="true" />
            <input
              className={`${inputClass} mt-0 pl-8`}
              placeholder="Type vendor name or bill number"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </label>
        <label className={labelClass}>
          Show
          <select className={inputClass} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">All bills</option>
            <option value="done">Done</option>
            <option value="check_needed">Check needed</option>
            <option value="problem">Problem</option>
          </select>
        </label>
        <Button onClick={() => exportInvoicesToCsv(invoices)}>
          <Download size={14} aria-hidden="true" /> Download Excel
        </Button>
      </div>

      {loading ? (
        <TableSkeleton rows={6} columns={7} />
      ) : (
        <InvoiceTable
          invoices={invoices}
          onEdit={setEditing}
          onDelete={user?.role === "owner" ? handleDelete : undefined}
        />
      )}

      <EditInvoiceDialog
        invoice={editing}
        onClose={() => setEditing(null)}
        onSaved={() => {
          setEditing(null);
          load();
        }}
      />
    </section>
  );
}
