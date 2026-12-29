import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request) {
  try {
    const { currentUsername, newUsername, currentPassword, newPassword } =
      await req.json();

    const lookup = String(currentUsername || "packnship")
      .trim()
      .toLowerCase();

    const user = await prisma.user.findUnique({
      where: { username: lookup },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (!currentPassword || user.password !== currentPassword) {
      return NextResponse.json(
        { error: "Current password is incorrect" },
        { status: 401 }
      );
    }

    const nextUsername = String(newUsername || user.username)
      .trim()
      .toLowerCase();
    const nextPassword =
      newPassword && String(newPassword).trim().length > 0
        ? String(newPassword)
        : user.password;

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        username: nextUsername,
        password: nextPassword,
      },
    });

    return NextResponse.json({
      username: updated.username,
      role: updated.role,
    });
  } catch (err) {
    console.error("Update credentials error:", err);
    return NextResponse.json(
      { error: "Failed to update login credentials" },
      { status: 500 }
    );
  }
}
