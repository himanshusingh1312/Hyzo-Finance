import { STATUS } from "./constants";

const GSTIN_PATTERN = /^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z0-9]Z[A-Z0-9]$/;
const RECONCILE_TOLERANCE = 1;

// GST/arithmetic checks mirrored from the approved prototype (spec BI-07).
// Tolerances and rules must be confirmed with Hyzo's accountant before production.
export function validationIssues(invoice) {
  const issues = [];
  const taxable = Number(invoice.taxable || 0);
  const cgst = Number(invoice.cgst || 0);
  const sgst = Number(invoice.sgst || 0);
  const igst = Number(invoice.igst || 0);
  const rounding = Number(invoice.rounding || 0);
  const value = Number(invoice.value || 0);

  if (!invoice.supplier) issues.push("Supplier missing");
  if (!invoice.number) issues.push("Bill number missing");
  if (!invoice.date) issues.push("Bill date missing");
  if (!invoice.gstin && !["Non-GST Bill", "Expense Receipt"].includes(invoice.docType)) {
    issues.push("Supplier GSTIN missing");
  }
  if (invoice.gstin && !GSTIN_PATTERN.test(invoice.gstin)) {
    issues.push("GSTIN format needs review");
  }
  if (cgst > 0 !== sgst > 0) issues.push("CGST and SGST should both be present");
  if (igst > 0 && (cgst > 0 || sgst > 0)) {
    issues.push("IGST cannot be combined with CGST/SGST");
  }

  const expected = taxable + cgst + sgst + igst + rounding;
  if (Math.abs(expected - value) > RECONCILE_TOLERANCE && invoice.docType !== "RCM Invoice") {
    issues.push("Bill total does not reconcile");
  }
  if (invoice.docType === "Proforma Invoice") {
    issues.push("Proforma must be excluded from GST register");
  }

  return issues;
}

export function normalizeInvoiceNumber(number) {
  return String(number || "")
    .toLowerCase()
    .replace(/^0+(?=\d)/, "")
    .replace(/[\s/_-]/g, "");
}

export function statusFromIssues(issues, { requestedDone } = {}) {
  if (issues.length > 0) return STATUS.PROBLEM;
  if (requestedDone) return STATUS.DONE;
  return STATUS.CHECK_NEEDED;
}
