import { and, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { orders, reviews } from "@/db/schema";
import { getSessionUser } from "@/lib/auth";
import { isRecord, isUuid } from "@/lib/validation";

export async function POST(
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
  if (!isRecord(body)) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { rating, comment } = body;
  if (typeof rating !== "number" || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return NextResponse.json(
      { error: "Rating must be a whole number from 1 to 5." },
      { status: 400 }
    );
  }
  if (
    comment !== undefined &&
    (typeof comment !== "string" || comment.trim().length > 1000)
  ) {
    return NextResponse.json(
      { error: "Review comments must be 1,000 characters or fewer." },
      { status: 400 }
    );
  }

  try {
    const [order] = await db
      .select({ status: orders.status })
      .from(orders)
      .where(and(eq(orders.id, id), eq(orders.userId, user.id)))
      .limit(1);

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    if (order.status !== "DELIVERED") {
      return NextResponse.json(
        { error: "You can review an order after confirming it was received." },
        { status: 409 }
      );
    }

    const [review] = await db
      .insert(reviews)
      .values({
        orderId: id,
        rating,
        comment: typeof comment === "string" ? comment.trim() : "",
      })
      .onConflictDoNothing({ target: reviews.orderId })
      .returning();

    if (!review) {
      return NextResponse.json(
        { error: "You have already reviewed this order." },
        { status: 409 }
      );
    }

    return NextResponse.json({
      review: {
        rating: review.rating,
        comment: review.comment,
        createdAt: review.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("order review error", error);
    return NextResponse.json({ error: "Could not save your review." }, { status: 500 });
  }
}
