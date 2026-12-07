import { NextRequest, NextResponse } from "next/server";
import { desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { menuItems, orders, restaurants, type OrderItemSnapshot } from "@/db/schema";
import { getSessionUser } from "@/lib/auth";
import {
  MAX_DELIVERY_ADDRESS_LENGTH,
  MIN_DELIVERY_ADDRESS_LENGTH,
  isOrderItem,
  isRecord,
  MAX_ORDER_ITEM_QUANTITY,
} from "@/lib/validation";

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

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }
  if (!isRecord(body)) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const rawItems = body.items;
  const address = typeof body.address === "string" ? body.address.trim() : "";
  const paymentMethod = body.paymentMethod ?? "COD";
  if (
    !Array.isArray(rawItems) ||
    rawItems.length === 0 ||
    rawItems.length > 30 ||
    !rawItems.every(isOrderItem)
  ) {
    return NextResponse.json(
      {
        error: `Cart must contain 1 to 30 valid items with quantities from 1 to ${MAX_ORDER_ITEM_QUANTITY}.`,
      },
      { status: 400 }
    );
  }
  const items = rawItems;
  if (new Set(items.map((item) => item.id)).size !== items.length) {
    return NextResponse.json({ error: "Duplicate cart items are not allowed." }, { status: 400 });
  }
  if (
    address.length < MIN_DELIVERY_ADDRESS_LENGTH ||
    address.length > MAX_DELIVERY_ADDRESS_LENGTH
  ) {
    return NextResponse.json(
      {
        error: `Delivery address must be between ${MIN_DELIVERY_ADDRESS_LENGTH} and ${MAX_DELIVERY_ADDRESS_LENGTH} characters.`,
      },
      { status: 400 }
    );
  }
  if (
    typeof paymentMethod !== "string" ||
    !["UPI", "CARD", "COD"].includes(paymentMethod)
  ) {
    return NextResponse.json({ error: "Unsupported payment method." }, { status: 400 });
  }

  try {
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
    if (!restaurant) {
      return NextResponse.json({ error: "Restaurant is no longer available." }, { status: 400 });
    }

    const quantities = new Map(items.map((item) => [item.id, item.qty]));
    const snapshot: OrderItemSnapshot[] = [];
    for (const menuItem of dbItems) {
      const qty = quantities.get(menuItem.id);
      if (qty === undefined) {
        return NextResponse.json(
          { error: "Some items are no longer available." },
          { status: 400 }
        );
      }
      snapshot.push({
        id: menuItem.id,
        name: menuItem.name,
        price: menuItem.price,
        qty,
        isVeg: menuItem.isVeg,
        imageUrl: menuItem.imageUrl,
      });
    }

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

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    console.error("order error", err);
    return NextResponse.json({ error: "Could not place your order." }, { status: 500 });
  }
}
