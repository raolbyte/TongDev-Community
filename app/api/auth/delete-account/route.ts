import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users, blogs } from "@/db/schema";
import { requireAuth, deleteSession } from "@/lib/session";
import { verifyPassword } from "@/lib/auth";
import { eq } from "drizzle-orm";

// DELETE /api/auth/delete-account - Delete user account
export async function DELETE(request: NextRequest) {
  try {
    const session = await requireAuth();
    const body = await request.json();
    const { password, confirmation } = body;

    // Validation
    if (!password) {
      return NextResponse.json(
        { error: "Password diperlukan untuk menghapus akun" },
        { status: 400 }
      );
    }

    if (confirmation !== "DELETE") {
      return NextResponse.json(
        { error: "Ketik DELETE untuk konfirmasi penghapusan akun" },
        { status: 400 }
      );
    }

    // Get current user
    const user = await db
      .select()
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1);

    if (user.length === 0) {
      return NextResponse.json({ error: "User tidak ditemukan" }, { status: 404 });
    }

    // Verify password
    const isPasswordValid = await verifyPassword(password, user[0].password);

    if (!isPasswordValid) {
      return NextResponse.json(
        { error: "Password tidak benar" },
        { status: 400 }
      );
    }

    // Delete user's blogs (cascade will handle this, but explicit is good)
    await db.delete(blogs).where(eq(blogs.authorId, session.userId));

    // Delete user
    await db.delete(users).where(eq(users.id, session.userId));

    // Delete session
    await deleteSession();

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.error("Delete account error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menghapus akun" },
      { status: 500 }
    );
  }
}
