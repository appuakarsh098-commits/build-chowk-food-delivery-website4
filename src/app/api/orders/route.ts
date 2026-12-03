import { NextRequest, NextResponse } from "next/server";
import { desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { menuItems, orders, restaurants, type OrderItemSnapshot } from "@/db/schema";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }
  const rows = await db
    .select()
    .from(orders)
    .where(eq(orders.userId, user.id))
    .orderBy(desc(orders.createdAt));
  return NextResponse.json({ orders: rows });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in to place an order." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const items: { id: string; qty: number }[] = Array.isArray(body.items) ? body.items : [];
    const address = String(body.address ?? "").trim();
    const paymentMethod = String(body.paymentMethod ?? "COD");

    if (items.length === 0) {
      return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
    }
    if (address.length < 10) {
      return NextResponse.json({ error: "Please enter a complete delivery address." }, { status: 400 });
    }

    const ids = items.map((i) => i.id);
    const dbItems = await db.select().from(menuItems).where(inArray(menuItems.id, ids));

    if (dbItems.length !== ids.length) {
      return NextResponse.json({ error: "Some items are no longer available." }, { status: 400 });
    }

    const restaurantId = dbItems[0].restaurantId;
    if (dbItems.some((m) => m.restaurantId !== restaurantId)) {
      return NextResponse.json({ error: "All items must be from the same restaurant." }, { status: 400 });
    }

    const [restaurant] = await db
      .select()
      .from(restaurants)
      .where(eq(restaurants.id, restaurantId))
      .limit(1);

    const snapshot: OrderItemSnapshot[] = dbItems.map((m) => ({
      id: m.id,
      name: m.name,
      price: m.price,
      qty: Math.max(1, Math.min(20, items.find((i) => i.id === m.id)?.qty ?? 1)),
      isVeg: m.isVeg,
      imageUrl: m.imageUrl,
    }));

    const subtotal = snapshot.reduce((sum, i) => sum + i.price * i.qty, 0);
    const deliveryFee = subtotal >= 499 ? 0 : restaurant.deliveryFee;
    const taxes = Math.round(subtotal * 0.05);
    const total = subtotal + deliveryFee + taxes;

    const [order] = await db
      .insert(orders)
      .values({
        userId: user.id,
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
        restaurantImage: restaurant.imageUrl,
        items: snapshot,
        subtotal,
        deliveryFee,
        taxes,
        total,
        status: "PLACED",
        address,
        paymentMethod,
      })
      .returning();

    return NextResponse.json({ order });
  } catch (err) {
    console.error("order error", err);
    return NextResponse.json({ error: "Could not place your order." }, { status: 500 });
  }
}
