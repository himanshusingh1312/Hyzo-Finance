import { DOC_TYPES } from "@/lib/invoices/constants";

// Structured-output schema for the AI extraction draft (spec BI-05).
// Kept intentionally narrow: only fields the manual-entry form already
// understands. The result is always treated as an editable draft, never
// written straight to the invoices collection.
export const EXTRACTION_SCHEMA = {
  type: "object",
  properties: {
    docType: { type: "string", enum: DOC_TYPES },
    supplier: { type: "string", description: "Vendor / supplier legal name as printed on the bill" },
    gstin: { type: "string", description: "Supplier GSTIN, or empty string if not present" },
    number: { type: "string", description: "Invoice/bill number exactly as printed" },
    date: { type: "string", format: "date", description: "Invoice date" },
    value: { type: "number", description: "Total bill amount including tax" },
    taxable: { type: "number", description: "Total taxable value before GST" },
    cgst: { type: "number" },
    sgst: { type: "number" },
    igst: { type: "number" },
    rounding: { type: "number" },
    items: {
      type: "array",
      items: {
        type: "object",
        properties: {
          description: { type: "string" },
          taxable: { type: "number" },
          rate: {
            type: "number",
            description:
              "GST tax rate percentage for this line (e.g. 0, 5, 12, 18, 28) — not the item's unit price or quantity rate",
          },
        },
        required: ["description", "taxable", "rate"],
        additionalProperties: false,
      },
    },
    lowConfidenceFields: {
      type: "array",
      items: { type: "string" },
      description: "Names of fields above that are missing, illegible, or uncertain",
    },
    notes: { type: "string", description: "Anything the reader should double-check, or empty string" },
  },
  required: [
    "docType",
    "supplier",
    "gstin",
    "number",
    "date",
    "value",
    "taxable",
    "cgst",
    "sgst",
    "igst",
    "rounding",
    "items",
    "lowConfidenceFields",
    "notes",
  ],
  additionalProperties: false,
};
