import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users, blogs } from "@/db/schema";
import { eq, desc, sql } from "drizzle-orm";

// GET /api/users/featured - Get admin users
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "6");

    // Get admin users with their blog counts and total views
    const featuredUsers = await db
      .select({
        id: users.id,
        username: users.username,
        name: users.name,
        bio: users.bio,
        image: users.image,
        github: users.github,
        linkedin: users.linkedin,
        twitter: users.twitter,
        instagram: users.instagram,
        totalBlogs: sql<number>`COUNT(CASE WHEN ${blogs.isPublished} = 1 THEN ${blogs.id} END)`,
        totalViews: sql<number>`COALESCE(SUM(CASE WHEN ${blogs.isPublished} = 1 THEN ${blogs.views} ELSE 0 END), 0)`,
      })
      .from(users)
      .leftJoin(blogs, eq(blogs.authorId, users.id))
      .where(eq(users.role, "admin"))
      .groupBy(users.id)
      .orderBy(desc(users.createdAt))
      .limit(limit);

    return NextResponse.json({ users: featuredUsers });
  } catch (error) {
    console.error("Get featured users error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengambil admin users" },
      { status: 500 }
    );
  }
}
