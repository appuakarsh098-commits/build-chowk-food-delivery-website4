import { asc } from "drizzle-orm";
import { db } from "@/db";
import { restaurants } from "@/db/schema";
import { HomeClient } from "@/components/home-client";

export const dynamic = "force-dynamic";

export default async function Home() {
  const rows = await db
    .select()
    .from(restaurants)
    .orderBy(asc(restaurants.sortOrder));
  return <HomeClient restaurants={rows} />;
}
