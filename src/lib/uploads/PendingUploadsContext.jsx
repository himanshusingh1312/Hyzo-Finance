"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { uploadDocument } from "@/lib/documents/client";
import { extractDocument, storeExtractionDraft } from "@/lib/extraction/client-browser";

const PendingUploadsContext = createContext(null);

export function PendingUploadsProvider({ children }) {
  const [uploads, setUploads] = useState([]);

  const patch = useCallback((key, fields) => {
    setUploads((prev) => prev.map((u) => (u.key === key ? { ...u, ...fields } : u)));
  }, []);

  const runExtraction = useCallback(
    (key, file, documentId) => {
      patch(key, { status: "reading" });
      extractDocument(documentId)
        .then(({ extraction, notConfigured }) => {
          if (notConfigured) {
            patch(key, { status: "not-configured" });
            return;
          }
          storeExtractionDraft(documentId, extraction);
          patch(key, { status: "read" });
        })
        .catch((err) => patch(key, { status: "extract-failed", error: err.message }));
    },
    [patch]
  );

  const addFiles = useCallback(
    (fileList) => {
      const entries = [...fileList].map((file) => ({
        key: `${file.name}-${file.size}-${Date.now()}-${Math.random()}`,
        file,
        status: "uploading",
        document: null,
        error: "",
      }));
      setUploads((prev) => [...prev, ...entries]);

      entries.forEach((entry) => {
        uploadDocument(entry.file)
          .then(({ document, duplicate }) => {
            patch(entry.key, { document, duplicate });
            runExtraction(entry.key, entry.file, document.id);
          })
          .catch((err) => patch(entry.key, { status: "error", error: err.message }));
      });
    },
    [patch, runExtraction]
  );

  const removeUploadByDocumentId = useCallback((documentId) => {
    if (!documentId) return;
    setUploads((prev) => prev.filter((u) => u.document?.id !== documentId));
  }, []);

  const value = { uploads, addFiles, runExtraction, removeUploadByDocumentId };

  return <PendingUploadsContext.Provider value={value}>{children}</PendingUploadsContext.Provider>;
}

export function usePendingUploads() {
  const ctx = useContext(PendingUploadsContext);
  if (!ctx) throw new Error("usePendingUploads must be used within PendingUploadsProvider");
  return ctx;
}
