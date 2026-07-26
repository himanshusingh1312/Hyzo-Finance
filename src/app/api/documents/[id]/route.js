import { Readable } from "node:stream";
import { NextResponse } from "next/server";
import { openDownloadStream } from "@/lib/documents/repository";

export async function GET(request, { params }) {
  const { id } = await params;
  const result = await openDownloadStream(id).catch(() => null);
  if (!result) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 });
  }

  const { meta, stream } = result;
  const disposition = new URL(request.url).searchParams.get("download") ? "attachment" : "inline";

  return new Response(Readable.toWeb(stream), {
    headers: {
      "Content-Type": meta.mimeType,
      "Content-Disposition": `${disposition}; filename="${encodeURIComponent(meta.filename)}"`,
      "Cache-Control": "private, max-age=0, no-store",
    },
  });
}
