import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const sale = await prisma.sale.create({
      data: {
        invoiceNo: body.invoiceNo,
        date: body.date,
        mobile: body.mobile || "",
        customerName: body.customerName,
        email: body.email || "",
        paymentMode: body.paymentMode,
        receiver: body.receiver || "",
        totalQuantity: Number(body.totalQuantity) || 0,
        subTotal: Number(body.subTotal) || 0,
        taxTotal: Number(body.taxTotal) || 0,
        total: Number(body.total) || 0,
        items: {
          create: (body.items || []).map(
            (it: {
              itemName: string;
              company: string;
              tag?: string;
              trackingNumber?: string;
              quantity: number;
              rate: number;
              discountPct?: number;
              gstPct?: number;
            }) => ({
              itemName: it.itemName,
              company: it.company,
              tag: it.tag || "",
              trackingNumber: it.trackingNumber || "",
              quantity: Number(it.quantity) || 1,
              rate: Number(it.rate) || 0,
              discountPct: Number(it.discountPct) || 0,
              gstPct: Number(it.gstPct) || 0,
            })
          ),
        },
      },
      include: { items: true },
    });

    // Auto-add customer to Customers Master if total shipments > 5
    const customerSales = await prisma.sale.findMany({
      where: {
        customerName: { equals: body.customerName, mode: "insensitive" },
      },
      select: { totalQuantity: true },
    });
    const totalShipments = customerSales.reduce((s, x) => s + x.totalQuantity, 0);
    if (totalShipments > 5) {
      const existing = await prisma.customer.findFirst({
        where: { name: { equals: body.customerName, mode: "insensitive" } },
      });
      if (!existing) {
        await prisma.customer.create({
          data: {
            name: body.customerName,
            mobile: body.mobile || "—",
            email: body.email || "—",
            city: "—",
            balance: body.paymentMode === "Store Account" ? Number(body.total) || 0 : 0,
          },
        });
      }
    }

    return NextResponse.json(sale);
  } catch (err) {
    console.error("Create sale error:", err);
    return NextResponse.json({ error: "Failed to save sale" }, { status: 500 });
  }
}
