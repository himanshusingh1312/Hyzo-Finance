import { STATUS_BADGE_CLASS, STATUS_DOT_CLASS, STATUS_LABEL } from "@/lib/invoices/constants";

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        STATUS_BADGE_CLASS[status] ?? "bg-black/5 dark:bg-white/10"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT_CLASS[status] ?? "bg-zinc-400"}`} />
      {STATUS_LABEL[status] ?? status}
    </span>
  );
}
