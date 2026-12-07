import { NextResponse } from "next/server";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { restaurants } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await db.select().from(restaurants).orderBy(asc(restaurants.sortOrder));
  return NextResponse.json({ restaurants: rows });
}
