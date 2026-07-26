import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { STATUS } from "./constants";
import { normalizeInvoiceNumber, statusFromIssues, validationIssues } from "./validation";

async function collection() {
  const client = await clientPromise;
  return client.db().collection("invoices");
}

function serialize(doc) {
  if (!doc) return null;
  const { _id, ...rest } = doc;
  return { id: _id.toString(), ...rest };
}

function reportMonth(date) {
  return String(date || "").slice(0, 7);
}

function computeFields(input, { requestedDone = false } = {}) {
  const items = Array.isArray(input.items) ? input.items : [];
  const documentIds = Array.isArray(input.documentIds) ? input.documentIds : [];
  const issues = validationIssues(input);
  return {
    ...input,
    normalizedNumber: normalizeInvoiceNumber(input.number),
    reportMonth: reportMonth(input.date),
    items,
    documentIds,
    issues,
    status: statusFromIssues(issues, { requestedDone }),
  };
}

export async function findDuplicate({ number, gstin, excludeId }) {
  const col = await collection();
  const query = {
    normalizedNumber: normalizeInvoiceNumber(number),
    gstin: gstin || "",
  };
  if (excludeId) query._id = { $ne: new ObjectId(excludeId) };
  return serialize(await col.findOne(query));
}

export async function listInvoices({ status, search, month, months } = {}) {
  const col = await collection();
  const query = {};

  if (status && status !== "all") {
    query.status = status;
  } else {
    query.status = { $ne: STATUS.ARCHIVED };
  }

  if (month && months && months !== "all") {
    const end = new Date(`${month}-01T00:00:00Z`);
    const start = new Date(end);
    start.setUTCMonth(start.getUTCMonth() - (Number(months) - 1));
    const nextMonth = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() + 1, 1));
    query.date = {
      $gte: start.toISOString().slice(0, 10),
      $lt: nextMonth.toISOString().slice(0, 10),
    };
  }

  if (search) {
    const pattern = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    query.$or = [{ supplier: pattern }, { number: pattern }, { gstin: pattern }];
  }

  const docs = await col.find(query).sort({ date: -1 }).toArray();
  return docs.map(serialize);
}

export async function getInvoice(id) {
  const col = await collection();
  return serialize(await col.findOne({ _id: new ObjectId(id) }));
}

export async function createInvoice(input, { actor } = {}) {
  const col = await collection();
  const now = new Date().toISOString();
  const fields = computeFields(input);
  const doc = { ...fields, createdBy: actor ?? null, updatedBy: actor ?? null, createdAt: now, updatedAt: now };
  const result = await col.insertOne(doc);
  return serialize({ ...doc, _id: result.insertedId });
}

export async function updateInvoice(id, input, { requestedDone = false, actor } = {}) {
  const col = await collection();
  const existing = await col.findOne({ _id: new ObjectId(id) });
  if (!existing) return null;
  const merged = { ...existing, ...input };
  const fields = computeFields(merged, { requestedDone });
  const { _id, createdAt, ...updateFields } = fields;
  updateFields.updatedAt = new Date().toISOString();
  updateFields.updatedBy = actor ?? existing.updatedBy ?? null;
  await col.updateOne({ _id: new ObjectId(id) }, { $set: updateFields });
  return serialize({ ...existing, ...updateFields, _id: existing._id });
}

export async function archiveInvoice(id, { actor } = {}) {
  const col = await collection();
  await col.updateOne(
    { _id: new ObjectId(id) },
    {
      $set: {
        status: STATUS.ARCHIVED,
        updatedBy: actor ?? null,
        updatedAt: new Date().toISOString(),
      },
    }
  );
  return getInvoice(id);
}
