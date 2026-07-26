import bcrypt from "bcryptjs";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { ROLES } from "./constants";

async function collection() {
  const client = await clientPromise;
  return client.db().collection("users");
}

function serialize(doc) {
  if (!doc) return null;
  const { _id, passwordHash, ...rest } = doc;
  return { id: _id.toString(), ...rest };
}

export async function findUserByEmail(email) {
  const col = await collection();
  return col.findOne({ email: email.toLowerCase().trim() });
}

export async function verifyCredentials(email, password) {
  const user = await findUserByEmail(email);
  if (!user || user.active === false) return null;
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return null;
  return { id: user._id.toString(), email: user.email, name: user.name, role: user.role };
}

export async function listUsers() {
  const col = await collection();
  const docs = await col.find({}).sort({ createdAt: 1 }).toArray();
  return docs.map(serialize);
}

export async function createUser({ email, name, role, password, createdBy }) {
  const col = await collection();
  const normalizedEmail = email.toLowerCase().trim();

  if (!Object.values(ROLES).includes(role)) {
    throw new Error("Invalid role.");
  }
  if (await col.findOne({ email: normalizedEmail })) {
    throw new Error("A user with this email already exists.");
  }

  const now = new Date().toISOString();
  const doc = {
    email: normalizedEmail,
    name,
    role,
    passwordHash: await bcrypt.hash(password, 10),
    active: true,
    createdBy: createdBy ?? null,
    createdAt: now,
    updatedAt: now,
  };
  const result = await col.insertOne(doc);
  return serialize({ ...doc, _id: result.insertedId });
}

export async function setUserActive(id, active) {
  const col = await collection();
  await col.updateOne(
    { _id: new ObjectId(id) },
    { $set: { active, updatedAt: new Date().toISOString() } }
  );
  return serialize(await col.findOne({ _id: new ObjectId(id) }));
}
