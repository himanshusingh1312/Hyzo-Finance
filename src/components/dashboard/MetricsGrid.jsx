import { BadgePercent, Files, IndianRupee, ShieldAlert } from "lucide-react";
import { formatMoney } from "@/lib/format";

const ACCENTS = {
  sky: "bg-sky-500/15 text-sky-600 dark:text-sky-300",
  emerald: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300",
  amber: "bg-amber-500/15 text-amber-600 dark:text-amber-300",
  rose: "bg-rose-500/15 text-rose-600 dark:text-rose-300",
};

export default function MetricsGrid({ invoices }) {
  const total = invoices.reduce((sum, x) => sum + Number(x.value || 0), 0);
  const gst = invoices.reduce(
    (sum, x) => sum + Number(x.cgst || 0) + Number(x.sgst || 0) + Number(x.igst || 0),
    0
  );
  const review = invoices.filter((x) => x.status !== "done").length;

  const metrics = [
    { label: "Bills uploaded", value: invoices.length, icon: Files, hint: "No duplicate bills", accent: "sky" },
    { label: "Total purchases", value: formatMoney(total), icon: IndianRupee, hint: "For selected time", accent: "emerald" },
    { label: "GST amount", value: formatMoney(gst), icon: BadgePercent, hint: "Tax shown in bills", accent: "amber" },
    { label: "Bills to check", value: review, icon: ShieldAlert, hint: "Please review these bills", accent: "rose" },
  ];

  return (
    <div className="mb-5 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
      {metrics.map(({ label, value, icon: Icon, hint, accent }) => (
        <div
          key={label}
          className="group relative overflow-hidden rounded-2xl border border-black/8 bg-white p-3.5 shadow-sm transition-shadow hover:shadow-md dark:border-white/10 dark:bg-zinc-900"
        >
          <div className="mb-1 flex items-center justify-between">
            <span className="text-sm text-zinc-500 dark:text-zinc-400">{label}</span>
            <span className={`grid h-8 w-8 place-items-center rounded-lg transition-transform group-hover:scale-105 ${ACCENTS[accent]}`}>
              <Icon size={15} aria-hidden="true" />
            </span>
          </div>
          <div className="text-2xl font-semibold tracking-tight">{value}</div>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">{hint}</span>
        </div>
      ))}
    </div>
  );
}
