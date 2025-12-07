import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { requireAuth } from "@/lib/session";
import { validateUsername } from "@/lib/auth";
import { eq, and, ne } from "drizzle-orm";

// PUT /api/users/profile - Update user profile
export async function PUT(request: NextRequest) {
  try {
    const session = await requireAuth();
    const body = await request.json();
    const { name, username, bio, image, github, linkedin, twitter, instagram } = body;

    // Validation
    if (username && !validateUsername(username)) {
      return NextResponse.json(
        { error: "Username harus 3-20 karakter, hanya huruf, angka, dan underscore" },
        { status: 400 }
      );
    }

    if (name && name.length > 50) {
      return NextResponse.json(
        { error: "Nama maksimal 50 karakter" },
        { status: 400 }
      );
    }

    if (bio && bio.length > 160) {
      return NextResponse.json(
        { error: "Bio maksimal 160 karakter" },
        { status: 400 }
      );
    }

    // Check if username already taken (by other user)
    if (username && username !== session.username) {
      const existingUser = await db
        .select()
        .from(users)
        .where(and(eq(users.username, username), ne(users.id, session.userId)))
        .limit(1);

      if (existingUser.length > 0) {
        return NextResponse.json(
          { error: "Username sudah digunakan" },
          { status: 400 }
        );
      }
    }

    // Update user
    const updateData: any = {
      updatedAt: new Date(),
    };

    if (name !== undefined) updateData.name = name;
    if (username !== undefined) updateData.username = username;
    if (bio !== undefined) updateData.bio = bio;
    if (image !== undefined) updateData.image = image;
    if (github !== undefined) updateData.github = github;
    if (linkedin !== undefined) updateData.linkedin = linkedin;
    if (twitter !== undefined) updateData.twitter = twitter;
    if (instagram !== undefined) updateData.instagram = instagram;

    await db.update(users).set(updateData).where(eq(users.id, session.userId));

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.error("Update profile error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengupdate profile" },
      { status: 500 }
    );
  }
}
