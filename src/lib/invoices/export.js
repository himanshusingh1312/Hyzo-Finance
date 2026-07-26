// Plain CSV export for now. The signed-off auditor Excel template (BI-11) is a
// separate milestone that needs the exact column/format rules confirmed first.
export function exportInvoicesToCsv(invoices, filename = "hyzo-purchase-bills.csv") {
  const head = [
    "Vendor",
    "GSTIN",
    "Bill Number",
    "Bill Date",
    "Bill Value",
    "GST Rate",
    "Taxable Value",
    "CGST",
    "SGST",
    "IGST",
    "Document Type",
    "Status",
  ];
  const rows = [
    head,
    ...invoices.map((x) => [
      x.supplier,
      x.gstin,
      x.number,
      x.date,
      x.value,
      x.rate,
      x.taxable,
      x.cgst || 0,
      x.sgst || 0,
      x.igst || 0,
      x.docType,
      x.status,
    ]),
  ];
  const csv = rows
    .map((row) => row.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}
