import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseAuthConfigured } from "@/lib/supabase/config";
import { isRecord, isValidEmail } from "@/lib/validation";

const genericResponse = {
  message:
    "If this email has an account waiting for confirmation, a new link will be sent.",
};

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  if (!isRecord(body) || typeof body.email !== "string") {
    return NextResponse.json(
      { error: "Enter the email address used to create your account." },
      { status: 400 }
    );
  }

  const email = body.email.toLowerCase().trim();
  if (!isValidEmail(email)) {
    return NextResponse.json(
      { error: "Enter a valid email address." },
      { status: 400 }
    );
  }

  if (!isSupabaseAuthConfigured()) {
    return NextResponse.json(
      { error: "Email confirmation is unavailable right now." },
      { status: 503 }
    );
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
    });

    if (!error) {
      return NextResponse.json(genericResponse);
    }

    const message = error.message.toLowerCase();
    if (message.includes("not found") || message.includes("already confirmed")) {
      return NextResponse.json(genericResponse);
    }

    const isRateLimited =
      error.status === 429 || message.includes("rate limit");
    console.error("Supabase confirmation resend failed", {
      code: error.code,
      status: error.status,
    });
    return NextResponse.json(
      {
        error: isRateLimited
          ? "Confirmation emails are temporarily rate-limited. Try again later."
          : "The confirmation email could not be sent. Please try again later.",
      },
      { status: isRateLimited ? 429 : 503 }
    );
  } catch {
    console.error("Supabase confirmation resend request failed");
    return NextResponse.json(
      { error: "The confirmation email could not be sent. Please try again later." },
      { status: 503 }
    );
  }
}
