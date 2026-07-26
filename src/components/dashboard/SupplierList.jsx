import { Store } from "lucide-react";
import { formatMoney } from "@/lib/format";
import EmptyState from "@/components/ui/EmptyState";

export default function SupplierList({ invoices }) {
  const total = invoices.reduce((sum, x) => sum + Number(x.value || 0), 0);
  const grouped = {};
  invoices.forEach((x) => {
    grouped[x.supplier] = (grouped[x.supplier] || 0) + Number(x.value || 0);
  });
  const top = Object.entries(grouped)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  if (!top.length) {
    return <EmptyState icon={Store} title="No vendor data yet" description="Bills you add will show up here." />;
  }

  return (
    <div className="grid gap-4">
      {top.map(([supplier, value], i) => {
        const pct = total ? Math.round((value / total) * 100) : 0;
        return (
          <div key={supplier} className="grid gap-1.5">
            <div className="flex items-center justify-between gap-2.5 text-sm">
              <span className="flex min-w-0 items-center gap-2">
                <span className="grid h-5 w-5 flex-none place-items-center rounded-md bg-black/5 text-[10px] font-semibold text-zinc-500 dark:bg-white/10 dark:text-zinc-400">
                  {i + 1}
                </span>
                <span className="truncate font-medium text-zinc-700 dark:text-zinc-200">{supplier}</span>
              </span>
              <span className="flex-none text-xs text-zinc-500 dark:text-zinc-400">{formatMoney(value)}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-500 transition-[width] duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">{pct}% of total</span>
          </div>
        );
      })}
    </div>
  );
}
