"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Paperclip, Sparkles } from "lucide-react";
import { createInvoiceRequest } from "@/lib/invoices/client";
import { CATEGORIES, DOC_TYPES } from "@/lib/invoices/constants";
import { clearExtractionDraft, loadExtractionDraft } from "@/lib/extraction/client-browser";
import { usePendingUploads } from "@/lib/uploads/PendingUploadsContext";
import { formatMoney } from "@/lib/format";
import Button from "@/components/ui/Button";
import { compactInputClass as inputClass, compactLabelClass as labelClass, cardClass } from "@/components/ui/field";
import LineItemsEditor from "./LineItemsEditor";

const EMPTY_FORM = {
  docType: DOC_TYPES[0],
  supplier: "",
  gstin: "",
  number: "",
  date: "",
  value: "",
  cgst: "0",
  sgst: "0",
  igst: "0",
  rounding: "0",
  notes: "",
  category: CATEGORIES[0],
};

export default function ManualEntryForm() {
  const searchParams = useSearchParams();
  const documentId = searchParams.get("documentId");
  const documentName = searchParams.get("name");
  const { removeUploadByDocumentId } = usePendingUploads();

  const [form, setForm] = useState(EMPTY_FORM);
  const [items, setItems] = useState([]);
  const [notice, setNotice] = useState(null);
  const [saving, setSaving] = useState(false);
  const [lowConfidenceFields, setLowConfidenceFields] = useState([]);

  useEffect(() => {
    const draft = loadExtractionDraft(documentId);
    if (!draft) return;

    setForm({
      docType: draft.docType,
      supplier: draft.supplier,
      gstin: draft.gstin,
      number: draft.number,
      date: draft.date,
      value: String(draft.value),
      cgst: String(draft.cgst),
      sgst: String(draft.sgst),
      igst: String(draft.igst),
      rounding: String(draft.rounding),
      notes: draft.notes,
      category: draft.category || CATEGORIES[0],
    });
    setItems(draft.items);
    setLowConfidenceFields(draft.lowConfidenceFields);
    clearExtractionDraft(documentId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [documentId]);

  const totalTaxable = useMemo(
    () => items.reduce((sum, item) => sum + Number(item.taxable), 0),
    [items]
  );

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setNotice(null);

    if (!items.length) {
      setNotice({ tone: "error", text: "Add at least one bill line item." });
      return;
    }

    const rates = [...new Set(items.map((item) => Number(item.rate)))];

    setSaving(true);
    try {
      const { invoice } = await createInvoiceRequest({
        ...form,
        value: Number(form.value),
        taxable: totalTaxable,
        rate: rates.length === 1 ? rates[0] : "Multiple",
        cgst: Number(form.cgst),
        sgst: Number(form.sgst),
        igst: Number(form.igst),
        rounding: Number(form.rounding),
        items,
        documentIds: documentId ? [documentId] : [],
      });
      setNotice({
        tone: "success",
        text: `Bill saved${
          invoice.issues.length
            ? ` with ${invoice.issues.length} thing(s) to check: ${invoice.issues.join("; ")}.`
            : ". Open Bills to check to mark it done."
        }`,
      });
      removeUploadByDocumentId(documentId);
      setForm(EMPTY_FORM);
      setItems([]);
    } catch (err) {
      setNotice({ tone: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="mb-3 rounded-lg bg-sky-50 p-2.5 text-xs text-sky-900 dark:bg-sky-900/30 dark:text-sky-200">
        Fill the details you can see on the bill. GST fields can be checked by your accountant later.
      </div>

      {documentId && (
        <div className={`mb-3 flex items-center justify-between gap-2 px-2.5 py-2 text-xs ${cardClass}`}>
          <span className="flex min-w-0 items-center gap-2 truncate">
            <Paperclip size={13} className="flex-none text-zinc-400" aria-hidden="true" />
            Attached file: <strong className="truncate">{documentName || "uploaded file"}</strong>
          </span>
          <a
            href={`/api/documents/${documentId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-none rounded-lg px-2 py-1 text-xs font-medium text-sky-600 hover:bg-sky-50 dark:text-sky-300 dark:hover:bg-sky-900/20"
          >
            View
          </a>
        </div>
      )}

      {lowConfidenceFields.length > 0 && (
        <div className="mb-3 flex items-start gap-2 rounded-lg bg-amber-50 p-2.5 text-xs text-amber-900 dark:bg-amber-900/30 dark:text-amber-200">
          <Sparkles size={14} className="mt-0.5 flex-none" aria-hidden="true" />
          <span>
            Details were read automatically from the file. Please check these before saving:{" "}
            <strong>{lowConfidenceFields.join(", ")}</strong>.
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} className={`grid grid-cols-1 gap-3 p-3 sm:p-4 ${cardClass}`}>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <label className={labelClass}>
            Type of bill
            <select className={inputClass} value={form.docType} onChange={(e) => update("docType", e.target.value)}>
              {DOC_TYPES.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </label>

          <label className={labelClass}>
            Vendor name
            <input
              required
              className={inputClass}
              value={form.supplier}
              onChange={(e) => update("supplier", e.target.value)}
            />
          </label>

          <label className={labelClass}>
            Vendor GST number
            <input
              maxLength={15}
              className={inputClass}
              value={form.gstin}
              onChange={(e) => update("gstin", e.target.value.toUpperCase())}
            />
          </label>

          <label className={labelClass}>
            Bill number
            <input required className={inputClass} value={form.number} onChange={(e) => update("number", e.target.value)} />
          </label>

          <label className={labelClass}>
            Bill date
            <input required type="date" className={inputClass} value={form.date} onChange={(e) => update("date", e.target.value)} />
          </label>

          <label className={labelClass}>
            Total bill amount
            <input
              required
              type="number"
              step="0.01"
              min="0"
              className={inputClass}
              value={form.value}
              onChange={(e) => update("value", e.target.value)}
            />
          </label>
        </div>

        <label className={labelClass}>
          Total taxable value
          <input
            disabled
            className={`${inputClass} cursor-not-allowed opacity-70`}
            value={formatMoney(totalTaxable)}
          />
        </label>

        <div className="border-t border-black/8 pt-3 dark:border-white/10">
          <h3 className="mb-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">Tax breakup</h3>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <label className={labelClass}>
              CGST
              <input
                type="number"
                step="0.01"
                min="0"
                className={inputClass}
                value={form.cgst}
                onChange={(e) => update("cgst", e.target.value)}
              />
            </label>
            <label className={labelClass}>
              SGST
              <input
                type="number"
                step="0.01"
                min="0"
                className={inputClass}
                value={form.sgst}
                onChange={(e) => update("sgst", e.target.value)}
              />
            </label>
            <label className={labelClass}>
              IGST
              <input
                type="number"
                step="0.01"
                min="0"
                className={inputClass}
                value={form.igst}
                onChange={(e) => update("igst", e.target.value)}
              />
            </label>
            <label className={labelClass}>
              Rounding
              <input
                type="number"
                step="0.01"
                className={inputClass}
                value={form.rounding}
                onChange={(e) => update("rounding", e.target.value)}
              />
            </label>
          </div>
        </div>

        <div className="border-t border-black/8 pt-3 dark:border-white/10">
          <h3 className="mb-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">Items in this bill</h3>
          <LineItemsEditor items={items} onChange={setItems} />
        </div>

        <label className={`border-t border-black/8 pt-3 dark:border-white/10 ${labelClass}`}>
          Notes
          <textarea rows={2} className={inputClass} value={form.notes} onChange={(e) => update("notes", e.target.value)} />
        </label>

        <label className={labelClass}>
          Category
          <select className={inputClass} value={form.category} onChange={(e) => update("category", e.target.value)}>
            {CATEGORIES.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
        </label>

        <div className="flex gap-2">
          <Button type="submit" variant="primary" size="sm" disabled={saving}>
            {saving ? "Saving..." : "Save invoice"}
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setForm(EMPTY_FORM);
              setItems([]);
              setNotice(null);
            }}
          >
            Clear form
          </Button>
        </div>
      </form>

      {notice && (
        <div
          className={`mt-2.5 rounded-lg p-2.5 text-xs ${
            notice.tone === "error"
              ? "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300"
              : "bg-sky-50 text-sky-900 dark:bg-sky-900/30 dark:text-sky-200"
          }`}
        >
          {notice.text}
        </div>
      )}
    </div>
  );
}
