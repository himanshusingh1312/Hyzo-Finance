import crypto from "node:crypto";
import { GridFSBucket, ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";

const BUCKET_NAME = "invoiceFiles";

async function db() {
  const client = await clientPromise;
  return client.db();
}

async function bucket() {
  return new GridFSBucket(await db(), { bucketName: BUCKET_NAME });
}

async function metaCollection() {
  return (await db()).collection("documents");
}

function serialize(doc) {
  if (!doc) return null;
  const { _id, gridFsFileId, ...rest } = doc;
  return { id: _id.toString(), ...rest };
}

export async function findDocumentByChecksum(checksum) {
  const col = await metaCollection();
  return serialize(await col.findOne({ checksum }));
}

export async function saveDocument({ buffer, filename, mimeType, uploadedBy }) {
  const checksum = crypto.createHash("sha256").update(buffer).digest("hex");

  const existing = await findDocumentByChecksum(checksum);
  if (existing) {
    return { document: existing, duplicate: true };
  }

  const gridBucket = await bucket();
  const gridFsFileId = await new Promise((resolve, reject) => {
    const uploadStream = gridBucket.openUploadStream(filename, { contentType: mimeType });
    uploadStream.end(buffer, (err) => {
      if (err) reject(err);
      else resolve(uploadStream.id);
    });
  });

  const col = await metaCollection();
  const now = new Date().toISOString();
  const doc = {
    filename,
    mimeType,
    size: buffer.length,
    checksum,
    gridFsFileId,
    uploadedBy: uploadedBy ?? null,
    uploadedAt: now,
  };
  const result = await col.insertOne(doc);
  return { document: serialize({ ...doc, _id: result.insertedId }), duplicate: false };
}

export async function getDocumentMeta(id) {
  const col = await metaCollection();
  return col.findOne({ _id: new ObjectId(id) });
}

export async function openDownloadStream(id) {
  const meta = await getDocumentMeta(id);
  if (!meta) return null;
  const gridBucket = await bucket();
  const stream = gridBucket.openDownloadStream(new ObjectId(meta.gridFsFileId));
  return { meta, stream };
}

export async function getDocumentBuffer(id) {
  const result = await openDownloadStream(id);
  if (!result) return null;
  const { meta, stream } = result;
  const chunks = [];
  for await (const chunk of stream) {
    chunks.push(chunk);
  }
  return { meta, buffer: Buffer.concat(chunks) };
}
