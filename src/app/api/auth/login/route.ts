import { NextRequest, NextResponse } from "next/server";
import {
  authenticateDbUser,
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

      if (!error && data.user) {
        const dbUser = await syncSupabaseUserToDb(data.user);
        return NextResponse.json({ user: publicUser(dbUser) });
      }

      const requiresEmailConfirmation =
        error?.message?.toLowerCase().includes("email not confirmed") ?? false;
      if (requiresEmailConfirmation) {
        return NextResponse.json(
          {
            error: "Please confirm your email address before logging in.",
            code: "email_not_confirmed",
          },
          { status: 401 }
        );
      }
    }

    const dbUser = await authenticateDbUser(normalized, password);
    if (!dbUser) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    return NextResponse.json({ user: publicUser(dbUser) });
  } catch (err) {
    console.error("login error", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
