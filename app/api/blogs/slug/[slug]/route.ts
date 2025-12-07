import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { blogs, users, tags, blogTags } from "@/db/schema";
import { eq, sql } from "drizzle-orm";

// GET /api/blogs/slug/[slug] - Get blog by slug and increment view
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const results = await db
      .select({
        id: blogs.id,
        slug: blogs.slug,
        title: blogs.title,
        excerpt: blogs.excerpt,
        content: blogs.content,
        coverImage: blogs.coverImage,
        views: blogs.views,
        isPublished: blogs.isPublished,
        publishedAt: blogs.publishedAt,
        createdAt: blogs.createdAt,
        updatedAt: blogs.updatedAt,
        authorId: blogs.authorId,
        authorName: users.name,
        authorUsername: users.username,
        authorImage: users.image,
        authorBio: users.bio,
        authorGithub: users.github,
        authorLinkedin: users.linkedin,
      })
      .from(blogs)
      .leftJoin(users, eq(blogs.authorId, users.id))
      .where(eq(blogs.slug, slug))
      .limit(1);

    if (results.length === 0) {
      return NextResponse.json({ error: "Blog tidak ditemukan" }, { status: 404 });
    }

    const blog = results[0];

    // Only show published blogs or if user is the author
    if (!blog.isPublished) {
      return NextResponse.json(
        { error: "Blog tidak ditemukan" },
        { status: 404 }
      );
    }

    // Increment view count
    await db
      .update(blogs)
      .set({ views: sql`${blogs.views} + 1` })
      .where(eq(blogs.id, blog.id));

    // Fetch tags for this blog
    const blogTagsData = await db
      .select({
        tagName: tags.name,
        tagSlug: tags.slug,
      })
      .from(blogTags)
      .leftJoin(tags, eq(blogTags.tagId, tags.id))
      .where(eq(blogTags.blogId, blog.id));

    return NextResponse.json({
      blog: {
        ...blog,
        views: blog.views + 1, // Return incremented value
        tags: blogTagsData.map(t => t.tagName),
      },
    });
  } catch (error) {
    console.error("Get blog by slug error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengambil blog" },
      { status: 500 }
    );
  }
}
