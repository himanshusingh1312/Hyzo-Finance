async function parse(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Something went wrong.");
  }
  return data;
}

export async function fetchInvoices(params = {}) {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value != null && value !== "")
  );
  const response = await fetch(`/api/invoices?${query.toString()}`);
  const data = await parse(response);
  return data.invoices;
}

export async function createInvoiceRequest(payload) {
  const response = await fetch("/api/invoices", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parse(response);
}

export async function updateInvoiceRequest(id, payload) {
  const response = await fetch(`/api/invoices/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parse(response);
}

export async function archiveInvoiceRequest(id) {
  const response = await fetch(`/api/invoices/${id}`, { method: "DELETE" });
  return parse(response);
}
