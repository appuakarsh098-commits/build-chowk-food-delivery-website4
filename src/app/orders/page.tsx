import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { getSessionUser } from "@/lib/auth";
import { OrdersClient } from "@/components/orders-client";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your Orders — Chowk" };

export default async function OrdersPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/orders");

  const rows = await db
    .select()
    .from(orders)
    .where(eq(orders.userId, user.id))
    .orderBy(desc(orders.createdAt));

  return (
    <OrdersClient
      userName={user.name}
      orders={rows.map((o) => ({
        id: o.id,
        restaurantId: o.restaurantId,
        restaurantName: o.restaurantName,
        restaurantImage: o.restaurantImage,
        items: o.items,
        subtotal: o.subtotal,
        deliveryFee: o.deliveryFee,
        taxes: o.taxes,
        total: o.total,
        status: o.status,
        address: o.address,
        paymentMethod: o.paymentMethod,
        createdAt: o.createdAt.toISOString(),
      }))}
    />
  );
}
