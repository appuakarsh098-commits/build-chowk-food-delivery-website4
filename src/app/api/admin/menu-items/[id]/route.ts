import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { menuItems } from "@/db/schema";
import { getAdminSession } from "@/lib/admin-auth";
import { isUuid } from "@/lib/validation";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Admin access required." }, { status: 401 });
  }

  const { id } = await params;
  if (!isUuid(id)) {
    return NextResponse.json({ error: "Invalid menu item ID." }, { status: 400 });
  }

  try {
    const [deleted] = await db
      .delete(menuItems)
      .where(eq(menuItems.id, id))
      .returning({ id: menuItems.id });
    if (!deleted) {
      return NextResponse.json(
        { error: "Menu item not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("admin menu item delete error", error);
    return NextResponse.json(
      { error: "Could not delete the menu item." },
      { status: 500 }
    );
  }
}
