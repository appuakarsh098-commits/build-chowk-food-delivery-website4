import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { restaurants, menuItems } from "@/db/schema";
import { MenuClient } from "@/components/menu-client";
import { getMenuItemImageUrl } from "@/lib/menu-images";

export const dynamic = "force-dynamic";

export default async function RestaurantPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [restaurant] = await db
    .select()
    .from(restaurants)
    .where(eq(restaurants.slug, slug))
    .limit(1);

  if (!restaurant) notFound();

  const menu = await db
    .select()
    .from(menuItems)
    .where(eq(menuItems.restaurantId, restaurant.id));

  return (
    <MenuClient
      restaurant={restaurant}
      menu={menu.map((item) => ({
        ...item,
        imageUrl: getMenuItemImageUrl(item.imageUrl),
      }))}
    />
  );
}
