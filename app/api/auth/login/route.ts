import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { username, password } = await req.json();
    const user = await prisma.user.findUnique({
      where: { username: String(username || "").trim().toLowerCase() },
    });

    if (!user || user.password !== password) {
      return NextResponse.json(
        { error: "Invalid Username or Password" },
        { status: 401 }
      );
    }

    return NextResponse.json({
      username: user.username,
      role: user.role,
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
