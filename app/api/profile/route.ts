import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const updated = await prisma.storeProfile.upsert({
      where: { id: "default" },
      update: {
        storeName: body.storeName,
        adminName: body.adminName,
        email: body.email,
        phone: body.phone,
        address: body.address,
      },
      create: {
        id: "default",
        storeName: body.storeName,
        adminName: body.adminName,
        email: body.email,
        phone: body.phone,
        address: body.address,
      },
    });
    return NextResponse.json(updated);
  } catch (err) {
    console.error("Update profile error:", err);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
