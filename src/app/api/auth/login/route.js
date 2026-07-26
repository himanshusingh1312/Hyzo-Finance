import { NextResponse } from "next/server";
import { verifyCredentials } from "@/lib/auth/users-repository";
import { createSessionToken, setSessionCookie } from "@/lib/auth/session";

export async function POST(request) {
  const { email, password } = await request.json();

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  }

  const user = await verifyCredentials(email, password);
  if (!user) {
    return NextResponse.json({ error: "Incorrect email or password." }, { status: 401 });
  }

  const token = await createSessionToken({
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });
  await setSessionCookie(token);

  return NextResponse.json({ user: { email: user.email, name: user.name, role: user.role } });
}
