import { Files } from "lucide-react";
import { formatMoney, formatMonthLabel } from "@/lib/format";
import EmptyState from "@/components/ui/EmptyState";

export default function SpendChart({ invoices }) {
  const grouped = {};
  invoices.forEach((x) => {
    const key = x.date.slice(0, 7);
    grouped[key] = (grouped[key] || 0) + Number(x.value || 0);
  });
  const entries = Object.entries(grouped).sort((a, b) => a[0].localeCompare(b[0]));

  if (!entries.length) {
    return (
      <EmptyState icon={Files} title="No bills in this period" description="Try a longer range or add a bill." />
    );
  }

  const max = Math.max(...entries.map(([, value]) => value), 1);
  const left = 52;
  const base = 182;
  const height = 145;
  const width = 560;
  const slot = width / entries.length;
  const barWidth = Math.min(72, Math.max(24, slot - 14));

  return (
    <svg className="block w-full" viewBox="0 0 640 220" role="img" aria-label="Monthly purchase value chart">
      <defs>
        <linearGradient id="spend-bar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
      </defs>
      <line x1={left} y1={base} x2={620} y2={base} className="stroke-black/10 dark:stroke-white/10" />
      {[0.5, 1].map((p) => {
        const y = base - height * p;
        return (
          <g key={p}>
            <line
              x1={left}
              y1={y}
              x2={620}
              y2={y}
              strokeDasharray="3 4"
              className="stroke-black/10 dark:stroke-white/10"
            />
            <text x={46} y={y + 4} textAnchor="end" className="fill-zinc-400 text-[10px]">
              {Math.round((max * p) / 1000)}k
            </text>
          </g>
        );
      })}
      {entries.map(([month, value], i) => {
        const h = Math.max(3, (height * value) / max);
        const x = left + i * slot + (slot - barWidth) / 2;
        const y = base - h;
        const label = formatMonthLabel(month).replace(/\s\d{4}$/, "");
        return (
          <g key={month} className="transition-opacity hover:opacity-80">
            <rect x={x} y={y} width={barWidth} height={h} rx={7} fill="url(#spend-bar)">
              <title>
                {label}: {formatMoney(value)}
              </title>
            </rect>
            <text x={x + barWidth / 2} y={207} textAnchor="middle" className="fill-zinc-400 text-[10px]">
              {label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
