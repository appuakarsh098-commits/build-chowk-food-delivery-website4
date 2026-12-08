import { NextRequest, NextResponse } from "next/server";
import {
  createDbUserWithSession,
  findDbUserByEmail,
  publicUser,
  syncSupabaseUserToDb,
} from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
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

    const { name, email, phone, password } = body;
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return NextResponse.json(
        { error: "Name, email and password are required." },
        { status: 400 }
      );
    }
    const trimmedName = name.trim();
    const normalized = email.toLowerCase().trim();
    if (!trimmedName || trimmedName.length > 100) {
      return NextResponse.json(
        { error: "Name must be between 1 and 100 characters." },
        { status: 400 }
      );
    }
    if (!isValidEmail(normalized)) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    }
    if (password.length < 6 || password.length > 128) {
      return NextResponse.json(
        { error: "Password must be between 6 and 128 characters." },
        { status: 400 }
      );
    }

    if (phone !== undefined && phone !== null && typeof phone !== "string") {
      return NextResponse.json({ error: "Phone must be text." }, { status: 400 });
    }
    const trimmedPhone = typeof phone === "string" ? phone.trim() || null : null;
    if (trimmedPhone && trimmedPhone.length > 40) {
      return NextResponse.json(
        { error: "Phone must be 40 characters or fewer." },
        { status: 400 }
      );
    }

    const existing = await findDbUserByEmail(normalized);
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    if (isSupabaseAuthConfigured()) {
      const supabase = await createSupabaseServerClient();
      const admin = createSupabaseAdminClient();

      if (admin) {
        const { data: created, error: adminError } =
          await admin.auth.admin.createUser({
            email: normalized,
            password,
            email_confirm: true,
            user_metadata: {
              name: trimmedName,
              phone: trimmedPhone,
            },
          });

        if (adminError) {
          const isConflict = adminError.message.toLowerCase().includes("already");
          return NextResponse.json(
            {
              error: isConflict
                ? "An account with this email already exists."
                : "Unable to create account. Please check your details and try again.",
            },
            { status: isConflict ? 409 : 400 }
          );
        }

        if (created.user) {
          await supabase.auth.signInWithPassword({ email: normalized, password });
          const dbUser = await syncSupabaseUserToDb(created.user, {
            name: trimmedName,
            phone: trimmedPhone,
          });
          return NextResponse.json({ user: publicUser(dbUser) });
        }
      }

      const { data, error } = await supabase.auth.signUp({
        email: normalized,
        password,
        options: {
          data: {
            name: trimmedName,
            phone: trimmedPhone,
          },
        },
      });

      if (error) {
        const message = error.message.toLowerCase();
        const isConflict = message.includes("already");
        const isEmailRateLimited =
          error.status === 429 || message.includes("rate limit");
        const isEmailDeliveryFailure =
          message.includes("email address not authorized") ||
          message.includes("error sending confirmation email");

        if (isEmailRateLimited || isEmailDeliveryFailure) {
          console.warn(
            "Supabase confirmation email unavailable; creating user directly in Supabase Postgres.",
            { code: error.code, status: error.status }
          );
          const dbUser = await createDbUserWithSession({
            name: trimmedName,
            email: normalized,
            phone: trimmedPhone,
            password,
          });
          return NextResponse.json({ user: publicUser(dbUser) });
        }

        console.error("Supabase signup failed", {
          code: error.code,
          status: error.status,
        });

        return NextResponse.json(
          {
            error: isConflict
              ? "An account with this email already exists."
              : "Unable to create account. Please check your details and try again.",
          },
          { status: isConflict ? 409 : 400 }
        );
      }

      if (
        data.user &&
        Array.isArray(data.user.identities) &&
        data.user.identities.length === 0
      ) {
        return NextResponse.json(
          { error: "An account with this email already exists." },
          { status: 409 }
        );
      }

      if (!data.user) {
        return NextResponse.json(
          { error: "Could not create account." },
          { status: 500 }
        );
      }

      const dbUser = await syncSupabaseUserToDb(data.user, {
        name: trimmedName,
        phone: trimmedPhone,
      });

      if (!data.session) {
        return NextResponse.json({
          user: publicUser(dbUser),
          requiresEmailConfirmation: true,
          message:
            "Account created! Please check your email to confirm your address, then log in.",
        });
      }

      return NextResponse.json({ user: publicUser(dbUser) });
    }

    const user = await createDbUserWithSession({
      name: trimmedName,
      email: normalized,
      phone: trimmedPhone,
      password,
    });
    return NextResponse.json({ user: publicUser(user) });
  } catch (err) {
    console.error("signup error", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
