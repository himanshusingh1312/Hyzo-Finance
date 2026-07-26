const DRAFT_PREFIX = "hyzo-extraction:";

export async function extractDocument(documentId) {
  const response = await fetch(`/api/documents/${documentId}/extract`, { method: "POST" });
  const data = await response.json().catch(() => ({}));

  if (response.status === 501) {
    return { notConfigured: true };
  }
  if (!response.ok) {
    throw new Error(data.error || "Could not read this bill automatically.");
  }
  return { extraction: data.extraction };
}

export function storeExtractionDraft(documentId, extraction) {
  sessionStorage.setItem(`${DRAFT_PREFIX}${documentId}`, JSON.stringify(extraction));
}

export function loadExtractionDraft(documentId) {
  if (!documentId) return null;
  const raw = sessionStorage.getItem(`${DRAFT_PREFIX}${documentId}`);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearExtractionDraft(documentId) {
  sessionStorage.removeItem(`${DRAFT_PREFIX}${documentId}`);
}
