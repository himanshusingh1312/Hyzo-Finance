import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { ROLES } from "@/lib/auth/constants";
import {
  archiveInvoice,
  findDuplicate,
  getInvoice,
  updateInvoice,
} from "@/lib/invoices/repository";

export async function GET(_request, { params }) {
  const { id } = await params;
  const invoice = await getInvoice(id);
  if (!invoice) return NextResponse.json({ error: "Bill not found." }, { status: 404 });
  return NextResponse.json({ invoice });
}

export async function PATCH(request, { params }) {
  const { id } = await params;
  const session = await getSession();
  const body = await request.json();
  const { verify, ...fields } = body;

  if (fields.number || fields.gstin) {
    const existing = await getInvoice(id);
    const duplicate = await findDuplicate({
      number: fields.number ?? existing?.number,
      gstin: fields.gstin ?? existing?.gstin,
      excludeId: id,
    });
    if (duplicate) {
      return NextResponse.json(
        { error: "Another bill already uses this number and vendor.", duplicate },
        { status: 409 }
      );
    }
  }

  const invoice = await updateInvoice(id, fields, {
    requestedDone: Boolean(verify),
    actor: session?.email,
  });
  if (!invoice) return NextResponse.json({ error: "Bill not found." }, { status: 404 });
  return NextResponse.json({ invoice });
}

export async function DELETE(_request, { params }) {
  const session = await getSession();
  if (session?.role !== ROLES.OWNER) {
    return NextResponse.json({ error: "Only the owner can delete bills." }, { status: 403 });
  }

  const { id } = await params;
  const invoice = await archiveInvoice(id, { actor: session.email });
  if (!invoice) return NextResponse.json({ error: "Bill not found." }, { status: 404 });
  return NextResponse.json({ invoice });
}
