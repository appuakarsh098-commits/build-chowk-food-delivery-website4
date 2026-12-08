import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import type { User as SupabaseAuthUser } from "@supabase/supabase-js";
import { db } from "@/db";
import { sessions, users, type User } from "@/db/schema";
import { generateToken, hashPassword, verifyPassword } from "./password";
import { isSupabaseAuthConfigured } from "./supabase/config";
import { createSupabaseServerClient } from "./supabase/server";

export const SESSION_COOKIE = "chowk_session";
const SESSION_DAYS = 30;

export async function createSession(userId: string) {
  const token = generateToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await db.insert(sessions).values({ token, userId, expiresAt });

  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  if (isSupabaseAuthConfigured()) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  }

  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    await db.delete(sessions).where(eq(sessions.token, token));
    store.delete(SESSION_COOKIE);
  }
}

export async function findDbUserByEmail(email: string): Promise<User | null> {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, email.toLowerCase().trim()))
    .limit(1);
  return user ?? null;
}

export async function createDbUserWithSession(input: {
  name: string;
  email: string;
  phone: string | null;
  password: string;
}): Promise<User> {
  const [user] = await db
    .insert(users)
    .values({
      name: input.name,
      email: input.email.toLowerCase().trim(),
      phone: input.phone,
      passwordHash: hashPassword(input.password),
    })
    .returning();

  await createSession(user.id);
  return user;
}

export async function authenticateDbUser(
  email: string,
  password: string
): Promise<User | null> {
  const user = await findDbUserByEmail(email);
  if (!user || !user.passwordHash || !verifyPassword(password, user.passwordHash)) {
    return null;
  }
  await createSession(user.id);
  return user;
}

export async function syncSupabaseUserToDb(
  authUser: Pick<SupabaseAuthUser, "id" | "email" | "user_metadata">,
  overrides?: { name?: string; phone?: string | null }
): Promise<User> {
  const email = (authUser.email ?? "").toLowerCase().trim();
  const meta = (authUser.user_metadata ?? {}) as Record<string, unknown>;
  const fallbackName = email.split("@")[0] || "Chowk User";
  const rawName =
    overrides?.name ??
    (typeof meta.name === "string" ? meta.name : undefined) ??
    (typeof meta.full_name === "string" ? meta.full_name : undefined) ??
    fallbackName;
  const name = rawName.trim() || fallbackName;
  const phone =
    overrides?.phone !== undefined
      ? overrides.phone
      : typeof meta.phone === "string" && meta.phone.trim()
        ? meta.phone.trim()
        : null;

  const [byId] = await db
    .select()
    .from(users)
    .where(eq(users.id, authUser.id))
    .limit(1);
  if (byId) return byId;

  if (email) {
    const byEmail = await findDbUserByEmail(email);
    if (byEmail) return byEmail;
  }

  const [inserted] = await db
    .insert(users)
    .values({
      id: authUser.id,
      name,
      email,
      phone,
      passwordHash: null,
    })
    .onConflictDoNothing()
    .returning();

  if (inserted) return inserted;

  const [retried] = await db
    .select()
    .from(users)
    .where(eq(users.id, authUser.id))
    .limit(1);
  if (retried) return retried;

  throw new Error("Could not sync Supabase user to database.");
}

async function getDbSessionUser(): Promise<User | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const rows = await db
    .select({ user: users, expiresAt: sessions.expiresAt })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(eq(sessions.token, token))
    .limit(1);

  const row = rows[0];
  if (!row) return null;
  if (row.expiresAt < new Date()) {
    await db.delete(sessions).where(eq(sessions.token, token));
    return null;
  }
  return row.user;
}

export async function getSessionUser(): Promise<User | null> {
  if (isSupabaseAuthConfigured()) {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (!error && user) {
      return await syncSupabaseUserToDb(user);
    }
  }

  return await getDbSessionUser();
}

export function publicUser(user: User) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
  };
}
