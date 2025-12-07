import { NextResponse } from "next/server"
import { db } from "@/db"
import { users, blogs } from "@/db/schema"
import { eq, sql, count } from "drizzle-orm"

export async function GET() {
  try {
    // Get total users count
    const totalUsersResult = await db
      .select({ count: count() })
      .from(users)

    const totalUsers = totalUsersResult[0]?.count || 0

    // Get total published blogs count
    const totalBlogsResult = await db
      .select({ count: count() })
      .from(blogs)
      .where(eq(blogs.isPublished, true))

    const totalBlogs = totalBlogsResult[0]?.count || 0

    // Get total views count across all blogs
    const totalViewsResult = await db
      .select({ total: sql<number>`COALESCE(SUM(${blogs.views}), 0)` })
      .from(blogs)

    const totalViews = totalViewsResult[0]?.total || 0

    return NextResponse.json({
      stats: {
        totalUsers,
        totalBlogs,
        totalViews
      }
    })
  } catch (error) {
    console.error("Error fetching stats:", error)
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 }
    )
  }
}
