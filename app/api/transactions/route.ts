import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const created = await prisma.transaction.create({
      data: {
        voucherNo: body.voucherNo,
        date: body.date,
        type: body.type,
        partyOrHead: body.partyOrHead,
        paymentMode: body.paymentMode,
        amount: Number(body.amount) || 0,
        notes: body.notes || "",
      },
    });
    return NextResponse.json(created);
  } catch (err) {
    console.error("Create transaction error:", err);
    return NextResponse.json({ error: "Failed to create voucher" }, { status: 500 });
  }
}
