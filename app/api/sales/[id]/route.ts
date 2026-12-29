import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const updated = await prisma.sale.update({
      where: { id },
      data: {
        date: body.date,
        customerName: body.customerName,
        mobile: body.mobile ?? "",
        paymentMode: body.paymentMode,
        receiver: body.receiver ?? "",
      },
      include: { items: true },
    });
    return NextResponse.json(updated);
  } catch (err) {
    console.error("Update sale error:", err);
    return NextResponse.json({ error: "Failed to update sale" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.sale.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete sale error:", err);
    return NextResponse.json({ error: "Failed to delete sale" }, { status: 500 });
  }
}
