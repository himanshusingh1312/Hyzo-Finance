import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { ROLES } from "@/lib/auth/constants";
import { createUser, listUsers } from "@/lib/auth/users-repository";

export async function GET() {
  const session = await getSession();
  if (session?.role !== ROLES.OWNER) {
    return NextResponse.json({ error: "Only the owner can view users." }, { status: 403 });
  }
  const users = await listUsers();
  return NextResponse.json({ users });
}

export async function POST(request) {
  const session = await getSession();
  if (session?.role !== ROLES.OWNER) {
    return NextResponse.json({ error: "Only the owner can add users." }, { status: 403 });
  }

  const { email, name, role, password } = await request.json();
  if (!email || !name || !role || !password) {
    return NextResponse.json(
      { error: "Email, name, role and password are all required." },
      { status: 400 }
    );
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }

  try {
    const user = await createUser({ email, name, role, password, createdBy: session.email });
    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 409 });
  }
}
