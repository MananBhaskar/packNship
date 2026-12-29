import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [
      sales,
      companies,
      customers,
      items,
      expenseHeads,
      categories,
      suppliers,
      taxTypes,
      transactions,
      profile,
    ] = await Promise.all([
      prisma.sale.findMany({
        include: { items: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.company.findMany({ orderBy: { name: "asc" } }),
      prisma.customer.findMany({ orderBy: { name: "asc" } }),
      prisma.item.findMany({ orderBy: { name: "asc" } }),
      prisma.expenseHead.findMany({ orderBy: { name: "asc" } }),
      prisma.itemCategory.findMany({ orderBy: { name: "asc" } }),
      prisma.supplier.findMany({ orderBy: { name: "asc" } }),
      prisma.taxType.findMany({ orderBy: { name: "asc" } }),
      prisma.transaction.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.storeProfile.findUnique({ where: { id: "default" } }),
    ]);

    return NextResponse.json({
      sales,
      companies,
      customers,
      items,
      expenseHeads,
      categories,
      suppliers,
      taxTypes,
      transactions,
      profile,
    });
  } catch (err) {
    console.error("Bootstrap error:", err);
    return NextResponse.json({ error: "Failed to load data" }, { status: 500 });
  }
}
