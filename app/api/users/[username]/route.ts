import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users, blogs } from "@/db/schema";
import { eq, and, desc, sql } from "drizzle-orm";

// GET /api/users/[username] - Get user profile with blogs
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;

    // Get user
    const userResults = await db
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
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.username, username))
      .limit(1);

    if (userResults.length === 0) {
      return NextResponse.json({ error: "User tidak ditemukan" }, { status: 404 });
    }

    const user = userResults[0];

    // Get user's published blogs
    const userBlogs = await db
      .select({
        id: blogs.id,
        slug: blogs.slug,
        title: blogs.title,
        excerpt: blogs.excerpt,
        coverImage: blogs.coverImage,
        views: blogs.views,
        publishedAt: blogs.publishedAt,
      })
      .from(blogs)
      .where(and(eq(blogs.authorId, user.id), eq(blogs.isPublished, true)))
      .orderBy(desc(blogs.publishedAt));

    // Calculate total views
    const totalViewsResult = await db
      .select({
        total: sql<number>`COALESCE(SUM(${blogs.views}), 0)`,
      })
      .from(blogs)
      .where(and(eq(blogs.authorId, user.id), eq(blogs.isPublished, true)));

    const totalViews = totalViewsResult[0]?.total || 0;

    return NextResponse.json({
      user: {
        ...user,
        totalBlogs: userBlogs.length,
        totalViews,
      },
      blogs: userBlogs,
    });
  } catch (error) {
    console.error("Get user error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengambil user" },
      { status: 500 }
    );
  }
}
