import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error("Missing MONGODB_URI. Run with: node --env-file=.env.local scripts/clear-data.mjs");
}

const client = new MongoClient(uri);

try {
  await client.connect();
  const db = client.db();

  const invoices = await db.collection("invoices").deleteMany({});
  const documents = await db.collection("documents").deleteMany({});
  const files = await db.collection("invoiceFiles.files").deleteMany({});
  const chunks = await db.collection("invoiceFiles.chunks").deleteMany({});

  console.log(`Removed ${invoices.deletedCount} bills.`);
  console.log(`Removed ${documents.deletedCount} document records.`);
  console.log(`Removed ${files.deletedCount} stored files (${chunks.deletedCount} chunks).`);
  console.log("\nSign-in accounts were left untouched.");
} finally {
  await client.close();
}
