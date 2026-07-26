import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { ROLES } from "@/lib/auth/constants";
import { setUserActive } from "@/lib/auth/users-repository";

export async function PATCH(request, { params }) {
  const session = await getSession();
  if (session?.role !== ROLES.OWNER) {
    return NextResponse.json({ error: "Only the owner can change user access." }, { status: 403 });
  }

  const { id } = await params;
  const { active } = await request.json();

  if (id === session.userId && active === false) {
    return NextResponse.json({ error: "You cannot deactivate your own account." }, { status: 400 });
  }

  const user = await setUserActive(id, Boolean(active));
  if (!user) return NextResponse.json({ error: "User not found." }, { status: 404 });
  return NextResponse.json({ user });
}
