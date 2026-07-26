import Link from "next/link";
import { ArrowRight, CircleAlert, SquarePen, Upload } from "lucide-react";

const TILES = [
  {
    href: "/upload",
    icon: Upload,
    title: "Upload a bill",
    subtitle: "PDF or photo from WhatsApp",
    accent: "bg-sky-500/15 text-sky-600 dark:text-sky-300",
  },
  {
    href: "/manual",
    icon: SquarePen,
    title: "Add bill manually",
    subtitle: "Type bill details yourself",
    accent: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-300",
  },
  {
    href: "/review",
    icon: CircleAlert,
    title: "Check bills",
    subtitle: "Fix missing or doubtful details",
    accent: "bg-amber-500/15 text-amber-600 dark:text-amber-300",
  },
];

export default function QuickActions() {
  return (
    <div className="mb-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
      {TILES.map(({ href, icon: Icon, title, subtitle, accent }) => (
        <Link
          key={href}
          href={href}
          className="group flex min-h-[70px] items-center gap-2.5 rounded-xl border border-black/8 bg-white p-3 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-white/10 dark:bg-zinc-900"
        >
          <span className={`grid h-9 w-9 flex-none place-items-center rounded-lg ${accent}`}>
            <Icon size={16} aria-hidden="true" />
          </span>
          <span className="grid min-w-0 flex-1 gap-0.5">
            <strong className="text-sm font-medium">{title}</strong>
            <small className="truncate text-xs text-zinc-500 dark:text-zinc-400">{subtitle}</small>
          </span>
          <ArrowRight
            size={15}
            className="flex-none text-zinc-300 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100 dark:text-zinc-600"
            aria-hidden="true"
          />
        </Link>
      ))}
    </div>
  );
}
