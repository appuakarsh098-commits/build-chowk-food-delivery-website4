import { asc } from "drizzle-orm";
import { AdminDashboardClient } from "@/components/admin-dashboard-client";
import { AdminLoginClient } from "@/components/admin-login-client";
import { db } from "@/db";
import { menuItems, restaurants } from "@/db/schema";
import { getAdminSession, isAdminConfigured } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await getAdminSession();
  if (!admin) {
    return <AdminLoginClient configured={isAdminConfigured()} />;
  }

  const [restaurantRows, menuRows] = await Promise.all([
    db.select().from(restaurants).orderBy(asc(restaurants.name)),
    db.select().from(menuItems),
  ]);
  const restaurantNames = new Map(
    restaurantRows.map((restaurant) => [restaurant.id, restaurant.name])
  );

  return (
    <AdminDashboardClient
      admin={admin}
      restaurants={restaurantRows.map(({ id, name }) => ({ id, name }))}
      menuItems={menuRows.map((item) => ({
        ...item,
        restaurantName: restaurantNames.get(item.restaurantId) ?? "Restaurant",
      }))}
    />
  );
}
