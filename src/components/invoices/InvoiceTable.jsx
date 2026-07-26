import { Paperclip, Receipt } from "lucide-react";
import { formatDate, formatMoney } from "@/lib/format";
import StatusBadge from "./StatusBadge";
import EmptyState from "@/components/ui/EmptyState";

export default function InvoiceTable({ invoices, onEdit, onDelete }) {
  if (!invoices.length) {
    return (
      <EmptyState
        icon={Receipt}
        title="No bills found"
        description="Bills you upload or add manually will show up here."
      />
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-black/8 bg-white shadow-sm dark:border-white/10 dark:bg-zinc-900">
      <table className="w-full min-w-[820px] border-collapse">
        <thead>
          <tr className="bg-black/[.03] text-left text-xs uppercase tracking-wide text-zinc-500 dark:bg-white/5 dark:text-zinc-400">
            <th className="whitespace-nowrap px-3 py-2.5 font-medium">Bill date</th>
            <th className="whitespace-nowrap px-3 py-2.5 font-medium">Vendor</th>
            <th className="whitespace-nowrap px-3 py-2.5 font-medium">Bill number</th>
            <th className="whitespace-nowrap px-3 py-2.5 font-medium">Bill type</th>
            <th className="whitespace-nowrap px-3 py-2.5 font-medium">Status</th>
            <th className="whitespace-nowrap px-3 py-2.5 text-right font-medium">Total</th>
            {(onEdit || onDelete) && <th className="whitespace-nowrap px-3 py-2.5" />}
          </tr>
        </thead>
        <tbody>
          {invoices.map((invoice) => (
            <tr
              key={invoice.id}
              className="border-t border-black/8 text-sm transition-colors hover:bg-sky-50/70 dark:border-white/10 dark:hover:bg-sky-900/10"
            >
              <td className="whitespace-nowrap px-3 py-3 text-zinc-500 dark:text-zinc-400">
                {formatDate(invoice.date)}
              </td>
              <td className="whitespace-nowrap px-3 py-3 font-medium text-zinc-800 dark:text-zinc-100">
                {invoice.supplier}
              </td>
              <td className="whitespace-nowrap px-3 py-3">
                <span className="inline-flex items-center gap-1.5">
                  {invoice.number}
                  {invoice.documentIds?.length > 0 && (
                    <a
                      href={`/api/documents/${invoice.documentIds[0]}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="View original file"
                      className="text-zinc-400 hover:text-sky-600 dark:hover:text-sky-300"
                    >
                      <Paperclip size={13} aria-hidden="true" />
                    </a>
                  )}
                </span>
              </td>
              <td className="whitespace-nowrap px-3 py-3 text-zinc-500 dark:text-zinc-400">{invoice.docType}</td>
              <td className="whitespace-nowrap px-3 py-3">
                <StatusBadge status={invoice.status} />
              </td>
              <td className="whitespace-nowrap px-3 py-3 text-right font-medium tabular-nums">
                {formatMoney(invoice.value)}
              </td>
              {(onEdit || onDelete) && (
                <td className="whitespace-nowrap px-3 py-3 text-right">
                  {onEdit && (
                    <button
                      type="button"
                      onClick={() => onEdit(invoice)}
                      className="rounded-lg px-2.5 py-1 text-xs font-medium text-sky-600 hover:bg-sky-100 dark:text-sky-300 dark:hover:bg-sky-900/30"
                    >
                      Edit
                    </button>
                  )}
                  {onDelete && (
                    <button
                      type="button"
                      onClick={() => onDelete(invoice)}
                      className="rounded-lg px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                    >
                      Delete
                    </button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
