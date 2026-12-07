import { and, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { getSessionUser } from "@/lib/auth";
import { isRecord, isUuid } from "@/lib/validation";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const { id } = await params;
  if (!isUuid(id)) {
    return NextResponse.json({ error: "Invalid order ID." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }
  if (!isRecord(body) || (body.action !== "cancel" && body.action !== "received")) {
    return NextResponse.json({ error: "Unsupported order action." }, { status: 400 });
  }

  const nextStatus = body.action === "cancel" ? "CANCELLED" : "DELIVERED";

  try {
    const [updated] = await db
      .update(orders)
      .set({ status: nextStatus })
      .where(
        and(
          eq(orders.id, id),
          eq(orders.userId, user.id),
          eq(orders.status, "PLACED")
        )
      )
      .returning({ id: orders.id, status: orders.status });

    if (updated) {
      return NextResponse.json({ order: updated });
    }

    const [existing] = await db
      .select({ status: orders.status })
      .from(orders)
      .where(and(eq(orders.id, id), eq(orders.userId, user.id)))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json(
      { error: `This order is already ${existing.status.toLowerCase()}.` },
      { status: 409 }
    );
  } catch (error) {
    console.error("order status update error", error);
    return NextResponse.json(
      { error: "Could not update this order." },
      { status: 500 }
    );
  }
}
