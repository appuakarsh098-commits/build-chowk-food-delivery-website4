import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { hashPassword } from "@/lib/password";
import { createSession, publicUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { name, email, phone, password } = await req.json();
    if (!name || !email || !password) {
      return NextResponse.json({ error: "Name, email and password are required." }, { status: 400 });
    }
    if (String(password).length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
    }

    const normalized = String(email).toLowerCase().trim();
    const [existing] = await db.select().from(users).where(eq(users.email, normalized)).limit(1);
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    const [user] = await db
      .insert(users)
      .values({
        name: String(name).trim(),
        email: normalized,
        phone: phone ? String(phone).trim() : null,
        passwordHash: hashPassword(password),
      })
      .returning();

    await createSession(user.id);
    return NextResponse.json({ user: publicUser(user) });
  } catch (err) {
    console.error("signup error", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
