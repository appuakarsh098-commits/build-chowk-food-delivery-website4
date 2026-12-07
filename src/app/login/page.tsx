import { Suspense } from "react";
import { LoginClient } from "@/components/login-client";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; mode?: string }>;
}) {
  const { next, mode } = await searchParams;
  return (
    <Suspense>
      <LoginClient
        next={next ?? "/"}
        initialMode={mode === "signup" ? "signup" : "login"}
      />
    </Suspense>
  );
}
