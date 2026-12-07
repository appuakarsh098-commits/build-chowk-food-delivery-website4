export function getSupabaseUrl(): string | undefined {
  const explicit = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (explicit) return explicit;

  const fallback = process.env.DATABASE_URL?.trim();
  if (fallback?.startsWith("https://") && fallback.includes(".supabase.co")) {
    return fallback;
  }
  return undefined;
}

export function getSupabaseAnonKey(): string | undefined {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY?.trim() ||
    undefined
  );
}

export function isSupabaseAuthConfigured(): boolean {
  return (
    process.env.CHOWK_LOCAL_DB !== "true" &&
    Boolean(getSupabaseUrl() && getSupabaseAnonKey())
  );
}
