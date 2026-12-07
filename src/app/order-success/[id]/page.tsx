import { notFound, redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { orders, reviews } from "@/db/schema";
import { getSessionUser } from "@/lib/auth";
import { OrderSuccessClient } from "@/components/order-success-client";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const [order] = await db
    .select()
    .from(orders)
    .where(and(eq(orders.id, id), eq(orders.userId, user.id)))
    .limit(1);

  if (!order) notFound();

  const [review] = await db
    .select()
    .from(reviews)
    .where(eq(reviews.orderId, order.id))
    .limit(1);

  return (
    <OrderSuccessClient
      order={{
        id: order.id,
        restaurantName: order.restaurantName,
        items: order.items,
        total: order.total,
        status: order.status,
        review: review
          ? {
              rating: review.rating,
              comment: review.comment,
              createdAt: review.createdAt.toISOString(),
            }
          : null,
        address: order.address,
        paymentMethod: order.paymentMethod,
        createdAt: order.createdAt.toISOString(),
      }}
      userName={user.name}
    />
  );
}
