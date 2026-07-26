export async function uploadDocument(file) {
  const formData = new FormData();
  formData.append("file", file);
  const response = await fetch("/api/documents", { method: "POST", body: formData });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Upload failed.");
  }
  return data;
}
