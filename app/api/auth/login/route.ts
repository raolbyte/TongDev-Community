import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { verifyPassword } from "@/lib/auth";
import { createSession } from "@/lib/session";
import { eq, or } from "drizzle-orm";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { emailOrUsername, password, rememberMe } = body;

    // Validation
    if (!emailOrUsername || !password) {
      return NextResponse.json(
        { error: "Email/Username dan password harus diisi" },
        { status: 400 }
      );
    }

    // Find user by email or username
    const userResults = await db
      .select()
      .from(users)
      .where(
        or(
          eq(users.email, emailOrUsername),
          eq(users.username, emailOrUsername)
        )
      )
      .limit(1);

    if (userResults.length === 0) {
      return NextResponse.json(
        { error: "Email/Username atau password salah" },
        { status: 401 }
      );
    }

    const user = userResults[0];

    // Verify password
    const isPasswordValid = await verifyPassword(password, user.password);

    if (!isPasswordValid) {
      return NextResponse.json(
        { error: "Email/Username atau password salah" },
        { status: 401 }
      );
    }

    // Create session with remember me option
    await createSession({
      userId: user.id,
      username: user.username,
      email: user.email,
      name: user.name,
    }, rememberMe || false);

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        name: user.name,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat login" },
      { status: 500 }
    );
  }
}
