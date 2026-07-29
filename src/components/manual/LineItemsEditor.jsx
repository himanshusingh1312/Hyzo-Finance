"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { formatMoney } from "@/lib/format";
import { GST_RATES } from "@/lib/invoices/constants";
import Button from "@/components/ui/Button";
import { compactInputClass as inputClass, compactLabelClass as labelClass } from "@/components/ui/field";

export default function LineItemsEditor({ items, onChange }) {
  const [description, setDescription] = useState("");
  const [taxable, setTaxable] = useState("");
  const [rate, setRate] = useState(GST_RATES[0]);

  function addItem() {
    if (!description.trim() || Number(taxable) <= 0) return;
    onChange([...items, { description: description.trim(), taxable: Number(taxable), rate: Number(rate) }]);
    setDescription("");
    setTaxable("");
  }

  function removeItem(index) {
    onChange(items.filter((_, i) => i !== index));
  }

  return (
    <div>
      <div className="flex flex-wrap items-end gap-2 rounded-xl border border-dashed border-black/15 bg-black/[.015] p-2.5 dark:border-white/15 dark:bg-white/[.02]">
        <label className={`min-w-[200px] flex-1 ${labelClass}`}>
          Description
          <input className={inputClass} value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
        <label className={labelClass}>
          Amount before GST
          <input
            type="number"
            min="0"
            step="0.01"
            className={inputClass}
            value={taxable}
            onChange={(e) => setTaxable(e.target.value)}
          />
        </label>
        <label className={labelClass}>
          GST rate
          <select className={inputClass} value={rate} onChange={(e) => setRate(e.target.value)}>
            {GST_RATES.map((r) => (
              <option key={r} value={r}>
                {r}%
              </option>
            ))}
          </select>
        </label>
        <Button type="button" size="sm" onClick={addItem}>
          <Plus size={13} aria-hidden="true" /> Add item
        </Button>
      </div>

      {items.length === 0 ? (
        <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">No line items added.</p>
      ) : (
        <div className="mt-2 overflow-x-auto rounded-xl border border-black/8 bg-white dark:border-white/10 dark:bg-zinc-900">
          <table className="w-full min-w-[480px] border-collapse text-xs">
            <thead>
              <tr className="bg-black/[.03] text-left text-xs uppercase tracking-wide text-zinc-500 dark:bg-white/5 dark:text-zinc-400">
                <th className="px-2.5 py-1.5 font-medium">Description</th>
                <th className="px-2.5 py-1.5 font-medium">GST rate</th>
                <th className="px-2.5 py-1.5 text-right font-medium">Taxable value</th>
                <th className="px-2.5 py-1.5" />
              </tr>
            </thead>
            <tbody>
              {items.map((item, i) => (
                <tr key={`${item.description}-${i}`} className="border-t border-black/8 dark:border-white/10">
                  <td className="px-2.5 py-2">{item.description}</td>
                  <td className="px-2.5 py-2">
                    <span className="rounded-full bg-black/5 px-2 py-0.5 text-xs font-medium dark:bg-white/10">
                      {item.rate}%
                    </span>
                  </td>
                  <td className="px-2.5 py-2 text-right tabular-nums">{formatMoney(item.taxable)}</td>
                  <td className="px-2.5 py-2 text-right">
                    <button
                      type="button"
                      onClick={() => removeItem(i)}
                      className="rounded-lg px-2 py-1 text-xs text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
