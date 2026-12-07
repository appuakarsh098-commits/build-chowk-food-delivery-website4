import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { verifyPassword } from "@/lib/password";
import {
  createSession,
  publicUser,
  syncSupabaseUserToDb,
} from "@/lib/auth";
import { isSupabaseAuthConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isRecord, isValidEmail } from "@/lib/validation";

export async function POST(req: NextRequest) {
  try {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
    }
    if (!isRecord(body)) {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }

    const { email, password } = body;
    if (typeof email !== "string" || typeof password !== "string") {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const normalized = email.toLowerCase().trim();
    if (!isValidEmail(normalized) || password.length === 0 || password.length > 128) {
      return NextResponse.json(
        { error: "Enter a valid email and password." },
        { status: 400 }
      );
    }

    if (isSupabaseAuthConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalized,
        password,
      });

      if (error || !data.user) {
        const requiresEmailConfirmation =
          error?.message?.toLowerCase().includes("email not confirmed") ?? false;
        return NextResponse.json(
          {
            error: requiresEmailConfirmation
              ? "Please confirm your email address before logging in."
              : "Invalid email or password.",
            ...(requiresEmailConfirmation
              ? { code: "email_not_confirmed" }
              : {}),
          },
          { status: 401 }
        );
      }

      const dbUser = await syncSupabaseUserToDb(data.user);
      return NextResponse.json({ user: publicUser(dbUser) });
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, normalized))
      .limit(1);

    if (
      !user ||
      !user.passwordHash ||
      !verifyPassword(password, user.passwordHash)
    ) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    await createSession(user.id);
    return NextResponse.json({ user: publicUser(user) });
  } catch (err) {
    console.error("login error", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
