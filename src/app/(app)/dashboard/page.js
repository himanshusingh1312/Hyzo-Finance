"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarRange, Download, LockKeyhole } from "lucide-react";
import { fetchInvoices } from "@/lib/invoices/client";
import { CATEGORIES } from "@/lib/invoices/constants";
import { formatMoney, formatMonthLabel } from "@/lib/format";
import { exportInvoicesToCsv } from "@/lib/invoices/export";
import Button, { LinkButton } from "@/components/ui/Button";
import { inputClass, labelClass, cardClass } from "@/components/ui/field";
import { CardsSkeleton, TableSkeleton } from "@/components/ui/Skeleton";
import MetricsGrid from "@/components/dashboard/MetricsGrid";
import QuickActions from "@/components/dashboard/QuickActions";
import SpendChart from "@/components/dashboard/SpendChart";
import SupplierList from "@/components/dashboard/SupplierList";
import InvoiceTable from "@/components/invoices/InvoiceTable";
import EditInvoiceDialog from "@/components/invoices/EditInvoiceDialog";

function currentMonth() {
  return new Date().toISOString().slice(0, 7);
}

export default function DashboardPage() {
  const [months, setMonths] = useState("1");
  const [month, setMonth] = useState(currentMonth());
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);
  const [vendor, setVendor] = useState("all");
  const [category, setCategory] = useState("all");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const data = await fetchInvoices({ months, month });
      setInvoices(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [months, month]);

  const periodLabel = useMemo(() => {
    if (months === "all") return "All bills";
    if (months === "1") return formatMonthLabel(month);
    return `Last ${months} months`;
  }, [months, month]);

  const vendorOptions = useMemo(
    () => [...new Set(invoices.map((x) => x.supplier).filter(Boolean))].sort(),
    [invoices]
  );

  const filteredInvoices = useMemo(
    () =>
      invoices.filter(
        (x) => (vendor === "all" || x.supplier === vendor) && (category === "all" || x.category === category)
      ),
    [invoices, vendor, category]
  );

  const recent = useMemo(
    () => [...filteredInvoices].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5),
    [filteredInvoices]
  );

  const total = filteredInvoices.reduce((sum, x) => sum + Number(x.value || 0), 0);

  return (
    <section>
      <div className="mb-3 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Your purchase summary</h2>
          <span className="text-sm text-zinc-500 dark:text-zinc-400">Everything important in one place</span>
        </div>
        <span className="rounded-full bg-sky-100 px-2.5 py-1 text-xs font-medium text-sky-700 dark:bg-sky-900/40 dark:text-sky-200">
          {periodLabel}
        </span>
      </div>

      <QuickActions />

      <div className={`mb-4 flex flex-wrap items-end gap-2.5 p-3 ${cardClass}`}>
        <label className={labelClass}>
          Show bills for
          <select className={inputClass} value={months} onChange={(e) => setMonths(e.target.value)}>
            <option value="1">One month</option>
            <option value="3">3 months</option>
            <option value="6">6 months</option>
            <option value="12">12 months</option>
            <option value="all">All bills</option>
          </select>
        </label>
        {months !== "all" && (
          <label className={labelClass}>
            Choose month
            <input type="month" className={inputClass} value={month} onChange={(e) => setMonth(e.target.value)} />
          </label>
        )}
        <label className={labelClass}>
          Filter by vendor
          <select className={inputClass} value={vendor} onChange={(e) => setVendor(e.target.value)}>
            <option value="all">All vendors</option>
            {vendorOptions.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className={labelClass}>
          Filter by category
          <select className={inputClass} value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="all">All categories</option>
            {CATEGORIES.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <Button onClick={load}>
          <CalendarRange size={14} aria-hidden="true" /> Show
        </Button>
      </div>

      {error && <p className="mb-3 text-sm text-red-600 dark:text-red-400">{error}</p>}

      {loading ? <CardsSkeleton className="mb-5" /> : <MetricsGrid invoices={filteredInvoices} />}

      <div className="mb-5 flex flex-wrap gap-2.5">
        <Button onClick={() => exportInvoicesToCsv(filteredInvoices)}>
          <Download size={14} aria-hidden="true" /> Download this report
        </Button>
        <LinkButton href="/review">
          <LockKeyhole size={14} aria-hidden="true" /> Finish this month
        </LinkButton>
      </div>

      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[1.55fr_0.85fr]">
        <div className={`p-4 ${cardClass}`}>
          <div className="mb-3 flex items-start justify-between gap-3">
            <div>
              <h3 className="font-medium">Purchases by month</h3>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">See how much you purchased each month</span>
            </div>
            <span className="rounded-full bg-sky-100 px-2.5 py-1 text-xs font-medium text-sky-700 dark:bg-sky-900/40 dark:text-sky-200">
              {formatMoney(total)} total
            </span>
          </div>
          <SpendChart invoices={filteredInvoices} />
        </div>
        <div className={`p-4 ${cardClass}`}>
          <div className="mb-3">
            <h3 className="font-medium">Where you spent most</h3>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">Your main vendors</span>
          </div>
          <SupplierList invoices={filteredInvoices} />
        </div>
      </div>

      <div className="mt-5">
        <h3 className="mb-2.5 font-medium">Latest bills</h3>
        {loading ? <TableSkeleton rows={5} columns={6} /> : <InvoiceTable invoices={recent} onEdit={setEditing} />}
      </div>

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
