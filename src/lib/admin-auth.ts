import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_SESSION_COOKIE = "chowk_admin_session";
const ADMIN_SESSION_HOURS = 8;

type AdminConfig = {
  name: string;
  email: string;
  password: string;
  sessionSecret: string;
};

function getAdminConfig(): AdminConfig | null {
  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const sessionSecret = process.env.ADMIN_SESSION_SECRET;

  if (
    !name ||
    !email ||
    !password ||
    !sessionSecret ||
    sessionSecret.length < 32
  ) {
    return null;
  }

  return { name, email, password, sessionSecret };
}

function safeEqual(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return (
    leftBuffer.length === rightBuffer.length &&
    timingSafeEqual(leftBuffer, rightBuffer)
  );
}

function signExpiry(expiry: string, secret: string): string {
  return createHmac("sha256", secret).update(expiry).digest("hex");
}

export function isAdminConfigured(): boolean {
  return getAdminConfig() !== null;
}

export function verifyAdminCredentials(input: {
  name: string;
  email: string;
  password: string;
}): boolean {
  const config = getAdminConfig();
  if (!config) return false;

  return (
    input.name.trim().toLowerCase() === config.name.toLowerCase() &&
    input.email.trim().toLowerCase() === config.email &&
    safeEqual(input.password, config.password)
  );
}

export function createAdminSessionToken(): string | null {
  const config = getAdminConfig();
  if (!config) return null;

  const expiry = String(
    Date.now() + ADMIN_SESSION_HOURS * 60 * 60 * 1000
  );
  return `${expiry}.${signExpiry(expiry, config.sessionSecret)}`;
}

export async function getAdminSession(): Promise<{
  name: string;
  email: string;
} | null> {
  const config = getAdminConfig();
  if (!config) return null;

  const token = (await cookies()).get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) return null;

  const [expiry, signature, ...extra] = token.split(".");
  if (
    !expiry ||
    !signature ||
    extra.length > 0 ||
    !/^\d+$/.test(expiry) ||
    Number(expiry) <= Date.now() ||
    !safeEqual(signature, signExpiry(expiry, config.sessionSecret))
  ) {
    return null;
  }

  return { name: config.name, email: config.email };
}
