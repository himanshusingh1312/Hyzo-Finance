import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { saveDocument } from "@/lib/documents/repository";
import { ALLOWED_MIME_TYPES, MAX_FILE_SIZE_BYTES } from "@/lib/documents/constants";
import { detectMimeType } from "@/lib/documents/sniff";

export async function POST(request) {
  const session = await getSession();
  const formData = await request.formData();
  const file = formData.get("file");

  if (!file || typeof file === "string") {
    return NextResponse.json({ error: "No file was uploaded." }, { status: 400 });
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return NextResponse.json(
      { error: `File is too large. Maximum size is ${MAX_FILE_SIZE_BYTES / (1024 * 1024)} MB.` },
      { status: 413 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const detectedType = detectMimeType(buffer);

  if (!detectedType || !ALLOWED_MIME_TYPES.includes(detectedType)) {
    return NextResponse.json(
      { error: "Only PDF, JPG and PNG files are accepted." },
      { status: 415 }
    );
  }

  const { document, duplicate } = await saveDocument({
    buffer,
    filename: file.name,
    mimeType: detectedType,
    uploadedBy: session?.email,
  });

  return NextResponse.json({ document, duplicate }, { status: duplicate ? 200 : 201 });
}
