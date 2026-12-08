import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { menuItems, restaurants } from "@/db/schema";
import { getAdminSession } from "@/lib/admin-auth";
import { isRecord, isUuid } from "@/lib/validation";

function isAllowedImageUrl(value: string): boolean {
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Admin access required." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }
  if (!isRecord(body)) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const restaurantId =
    typeof body.restaurantId === "string" ? body.restaurantId : "";
  const category = typeof body.category === "string" ? body.category.trim() : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const description =
    typeof body.description === "string" ? body.description.trim() : "";
  const imageUrl = typeof body.imageUrl === "string" ? body.imageUrl.trim() : "";
  const price = body.price;

  if (
    !isUuid(restaurantId) ||
    !category ||
    category.length > 80 ||
    !name ||
    name.length > 120 ||
    description.length > 1000 ||
    !Number.isInteger(price) ||
    typeof price !== "number" ||
    price < 1 ||
    price > 1_000_000 ||
    !isAllowedImageUrl(imageUrl) ||
    typeof body.isVeg !== "boolean" ||
    typeof body.isBestseller !== "boolean"
  ) {
    return NextResponse.json(
      { error: "Enter valid menu item details." },
      { status: 400 }
    );
  }

  try {
    const [restaurant] = await db
      .select({ id: restaurants.id })
      .from(restaurants)
      .where(eq(restaurants.id, restaurantId))
      .limit(1);
    if (!restaurant) {
      return NextResponse.json(
        { error: "Restaurant not found." },
        { status: 404 }
      );
    }

    const [item] = await db
      .insert(menuItems)
      .values({
        restaurantId,
        category,
        name,
        description,
        price,
        imageUrl,
        isVeg: body.isVeg,
        isBestseller: body.isBestseller,
      })
      .returning();

    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    console.error("admin menu item create error", error);
    return NextResponse.json(
      { error: "Could not add the menu item." },
      { status: 500 }
    );
  }
}
