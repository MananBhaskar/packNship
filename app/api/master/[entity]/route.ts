import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function getModel(entity: string) {
  switch (entity) {
    case "company":
      return prisma.company;
    case "expenses-head":
      return prisma.expenseHead;
    case "item-category":
      return prisma.itemCategory;
    case "supplier":
      return prisma.supplier;
    case "tax-type":
      return prisma.taxType;
    case "customers":
      return prisma.customer;
    case "items":
      return prisma.item;
    default:
      return null;
  }
}

export async function POST(
  req: Request,
  context: { params: Promise<{ entity: string }> }
) {
  try {
    const { entity } = await context.params;
    const body = await req.json();
    const model = getModel(entity);
    if (!model) return NextResponse.json({ error: "Unknown entity" }, { status: 400 });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const created = await (model as any).create({ data: body });
    return NextResponse.json(created);
  } catch (err) {
    console.error("Master POST error:", err);
    return NextResponse.json({ error: "Failed to create record" }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ entity: string }> }
) {
  try {
    const { entity } = await context.params;
    const { id, ...data } = await req.json();
    const model = getModel(entity);
    if (!model || !id) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updated = await (model as any).update({ where: { id }, data });
    return NextResponse.json(updated);
  } catch (err) {
    console.error("Master PATCH error:", err);
    return NextResponse.json({ error: "Failed to update record" }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ entity: string }> }
) {
  try {
    const { entity } = await context.params;
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const model = getModel(entity);
    if (!model || !id) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (model as any).delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Master DELETE error:", err);
    return NextResponse.json({ error: "Failed to delete record" }, { status: 500 });
  }
}
