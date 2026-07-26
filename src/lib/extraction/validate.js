import { DOC_TYPES } from "@/lib/invoices/constants";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

// Independent runtime check of the AI's structured output. The request-time
// JSON schema shapes the response, but provider output is untrusted input
// until it passes this too (spec BI-05 / instruction #6).
export function validateExtraction(data) {
  if (!data || typeof data !== "object") {
    throw new Error("Extraction response was not an object.");
  }
  if (!DOC_TYPES.includes(data.docType)) {
    throw new Error("Extraction returned an unrecognized bill type.");
  }
  if (typeof data.supplier !== "string" || typeof data.gstin !== "string" || typeof data.number !== "string") {
    throw new Error("Extraction is missing supplier, GSTIN or bill number text.");
  }
  if (typeof data.date !== "string" || !DATE_PATTERN.test(data.date)) {
    throw new Error("Extraction returned an invalid date.");
  }
  for (const field of ["value", "taxable", "cgst", "sgst", "igst", "rounding"]) {
    if (!isFiniteNumber(data[field])) {
      throw new Error(`Extraction returned a non-numeric ${field}.`);
    }
  }
  if (!Array.isArray(data.items)) {
    throw new Error("Extraction is missing line items.");
  }
  for (const item of data.items) {
    if (
      !item ||
      typeof item.description !== "string" ||
      !isFiniteNumber(item.taxable) ||
      !isFiniteNumber(item.rate)
    ) {
      throw new Error("Extraction returned a malformed line item.");
    }
  }
  if (!Array.isArray(data.lowConfidenceFields) || !data.lowConfidenceFields.every((f) => typeof f === "string")) {
    throw new Error("Extraction returned malformed confidence flags.");
  }
  if (typeof data.notes !== "string") {
    throw new Error("Extraction returned malformed notes.");
  }

  return {
    docType: data.docType,
    supplier: data.supplier,
    gstin: data.gstin,
    number: data.number,
    date: data.date,
    value: data.value,
    taxable: data.taxable,
    cgst: data.cgst,
    sgst: data.sgst,
    igst: data.igst,
    rounding: data.rounding,
    items: data.items.map((item) => ({
      description: item.description,
      taxable: item.taxable,
      rate: item.rate,
    })),
    lowConfidenceFields: data.lowConfidenceFields,
    notes: data.notes,
  };
}
