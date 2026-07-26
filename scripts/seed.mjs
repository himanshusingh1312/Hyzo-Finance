import { MongoClient } from "mongodb";
import bcrypt from "bcryptjs";

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error("Missing MONGODB_URI. Run with: node --env-file=.env.local scripts/seed.mjs");
}

const demoUsers = [
  {
    email: "info@hyzo.in",
    name: "Hyzo Owner",
    role: "owner",
    password: process.env.OWNER_PASSWORD || "hyzo-owner-2026",
  },
  {
    email: "account@hyzo.in",
    name: "Hyzo Accountant",
    role: "accountant",
    password: process.env.ACCOUNTANT_PASSWORD || "hyzo-accountant-2026",
  },
];

const client = new MongoClient(uri);

try {
  await client.connect();
  const db = client.db();
  const now = new Date().toISOString();

  const users = db.collection("users");
  await users.deleteMany({});
  const userDocs = await Promise.all(
    demoUsers.map(async (u) => ({
      email: u.email,
      name: u.name,
      role: u.role,
      passwordHash: await bcrypt.hash(u.password, 10),
      active: true,
      createdAt: now,
      updatedAt: now,
    }))
  );
  await users.insertMany(userDocs);

  console.log("Sign-in accounts created:");
  demoUsers.forEach((u) => console.log(`  ${u.role.padEnd(10)} ${u.email} / ${u.password}`));
  console.log("\nChange these passwords before using real invoice data.");
} finally {
  await client.close();
}
