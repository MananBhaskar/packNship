import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const updated = await prisma.transaction.update({
      where: { id },
      data: {
        date: body.date,
        partyOrHead: body.partyOrHead,
        paymentMode: body.paymentMode,
        amount: Number(body.amount) || 0,
      },
    });
    return NextResponse.json(updated);
  } catch (err) {
    console.error("Update transaction error:", err);
    return NextResponse.json({ error: "Failed to update voucher" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.transaction.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete transaction error:", err);
    return NextResponse.json({ error: "Failed to delete voucher" }, { status: 500 });
  }
}
