import { NextResponse } from "next/server";
import { getDocumentBuffer } from "@/lib/documents/repository";
import { extractInvoiceFromDocument } from "@/lib/extraction/client";

export async function POST(_request, { params }) {
  const { id } = await params;

  const result = await getDocumentBuffer(id);
  if (!result) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 });
  }

  try {
    const extraction = await extractInvoiceFromDocument({
      buffer: result.buffer,
      mimeType: result.meta.mimeType,
    });
    return NextResponse.json({ extraction });
  } catch (err) {
    if (err.message === "NOT_CONFIGURED") {
      return NextResponse.json(
        { error: "Automatic bill reading isn't turned on for this app yet." },
        { status: 501 }
      );
    }
    return NextResponse.json({ error: err.message }, { status: 422 });
  }
}
