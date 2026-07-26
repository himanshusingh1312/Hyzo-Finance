import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { createInvoice, findDuplicate, listInvoices } from "@/lib/invoices/repository";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const invoices = await listInvoices({
    status: searchParams.get("status"),
    search: searchParams.get("search"),
    month: searchParams.get("month"),
    months: searchParams.get("months"),
  });
  return NextResponse.json({ invoices });
}

export async function POST(request) {
  const session = await getSession();
  const body = await request.json();

  if (!body.supplier || !body.number || !body.date || body.value == null) {
    return NextResponse.json(
      { error: "Supplier, bill number, date and total amount are required." },
      { status: 400 }
    );
  }

  const duplicate = await findDuplicate({ number: body.number, gstin: body.gstin });
  if (duplicate) {
    return NextResponse.json(
      { error: "A bill with this number and vendor already exists.", duplicate },
      { status: 409 }
    );
  }

  const invoice = await createInvoice(body, { actor: session?.email });
  return NextResponse.json({ invoice }, { status: 201 });
}
