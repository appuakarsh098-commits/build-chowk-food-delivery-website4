import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { restaurants, menuItems } from "@/db/schema";
import { getMenuItemImageUrl } from "@/lib/menu-images";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const [restaurant] = await db
    .select()
    .from(restaurants)
    .where(eq(restaurants.slug, slug))
    .limit(1);

  if (!restaurant) {
    return NextResponse.json({ error: "Restaurant not found." }, { status: 404 });
  }

  const menu = await db
    .select()
    .from(menuItems)
    .where(eq(menuItems.restaurantId, restaurant.id));

  return NextResponse.json({
    restaurant,
    menu: menu.map((item) => ({
      ...item,
      imageUrl: getMenuItemImageUrl(item.imageUrl),
    })),
  });
}
