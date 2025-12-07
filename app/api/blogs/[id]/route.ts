import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { blogs, users, tags, blogTags } from "@/db/schema";
import { requireAuth } from "@/lib/session";
import { generateSlug } from "@/lib/utils";
import { eq, and } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";

// Helper function to process tags
async function processTags(tagsString: string): Promise<string[]> {
  if (!tagsString || !tagsString.trim()) {
    return [];
  }

  const tagNames = tagsString
    .split(',')
    .map(tag => tag.trim().toLowerCase())
    .filter(tag => tag.length > 0 && tag.length <= 20);

  const tagIds: string[] = [];

  for (const tagName of tagNames) {
    const tagSlug = tagName.replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const existingTag = await db
      .select()
      .from(tags)
      .where(eq(tags.slug, tagSlug))
      .limit(1);

    let tagId: string;

    if (existingTag.length > 0) {
      tagId = existingTag[0].id;
    } else {
      tagId = uuidv4();
      await db.insert(tags).values({
        id: tagId,
        name: tagName,
        slug: tagSlug,
      });
    }

    tagIds.push(tagId);
  }

  return tagIds;
}

// GET /api/blogs/[id] - Get single blog
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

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
      })
      .from(blogs)
      .leftJoin(users, eq(blogs.authorId, users.id))
      .where(eq(blogs.id, id))
      .limit(1);

    if (results.length === 0) {
      return NextResponse.json({ error: "Blog tidak ditemukan" }, { status: 404 });
    }

    const blog = results[0];

    // Fetch tags for this blog
    const blogTagsData = await db
      .select({
        tagName: tags.name,
        tagSlug: tags.slug,
      })
      .from(blogTags)
      .leftJoin(tags, eq(blogTags.tagId, tags.id))
      .where(eq(blogTags.blogId, id));

    return NextResponse.json({
      blog: {
        ...blog,
        tags: blogTagsData.map(t => t.tagName),
      },
    });
  } catch (error) {
    console.error("Get blog error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengambil blog" },
      { status: 500 }
    );
  }
}

// PUT /api/blogs/[id] - Update blog
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await params;
    const body = await request.json();
    const { title, slug: customSlug, excerpt, content, coverImage, tags: tagsString, isPublished } = body;

    // Check if blog exists and user is the author
    const existingBlog = await db
      .select()
      .from(blogs)
      .where(eq(blogs.id, id))
      .limit(1);

    if (existingBlog.length === 0) {
      return NextResponse.json({ error: "Blog tidak ditemukan" }, { status: 404 });
    }

    if (existingBlog[0].authorId !== session.userId) {
      return NextResponse.json(
        { error: "Anda tidak memiliki akses untuk mengedit blog ini" },
        { status: 403 }
      );
    }

    // Validation
    if (title && title.length > 100) {
      return NextResponse.json(
        { error: "Title maksimal 100 karakter" },
        { status: 400 }
      );
    }

    if (excerpt && excerpt.length > 200) {
      return NextResponse.json(
        { error: "Excerpt maksimal 200 karakter" },
        { status: 400 }
      );
    }

    // Handle slug change
    let slug = existingBlog[0].slug;
    if (customSlug && customSlug !== existingBlog[0].slug) {
      // Check if new slug already exists
      const slugExists = await db
        .select()
        .from(blogs)
        .where(and(eq(blogs.slug, customSlug), eq(blogs.id, id)))
        .limit(1);

      if (slugExists.length > 0 && slugExists[0].id !== id) {
        return NextResponse.json(
          { error: "Slug sudah digunakan" },
          { status: 400 }
        );
      }

      slug = customSlug;
    }

    // Update blog
    const updateData: any = {
      updatedAt: new Date(),
    };

    if (title !== undefined) updateData.title = title;
    if (slug !== existingBlog[0].slug) updateData.slug = slug;
    if (excerpt !== undefined) updateData.excerpt = excerpt;
    if (content !== undefined) updateData.content = content;
    if (coverImage !== undefined) updateData.coverImage = coverImage;

    // Handle publish/unpublish
    if (isPublished !== undefined) {
      updateData.isPublished = isPublished;
      if (isPublished && !existingBlog[0].publishedAt) {
        updateData.publishedAt = new Date();
      } else if (!isPublished) {
        updateData.publishedAt = null;
      }
    }

    await db.update(blogs).set(updateData).where(eq(blogs.id, id));

    // Update tags if provided
    if (tagsString !== undefined) {
      // Delete existing blog-tag relations
      await db.delete(blogTags).where(eq(blogTags.blogId, id));

      // Add new tags
      if (tagsString) {
        const tagIds = await processTags(tagsString);
        for (const tagId of tagIds) {
          await db.insert(blogTags).values({
            blogId: id,
            tagId,
          });
        }
      }
    }

    return NextResponse.json({ success: true, blog: { id, slug: updateData.slug || slug } });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.error("Update blog error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengupdate blog" },
      { status: 500 }
    );
  }
}

// DELETE /api/blogs/[id] - Delete blog
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await params;

    // Check if blog exists and user is the author
    const existingBlog = await db
      .select()
      .from(blogs)
      .where(eq(blogs.id, id))
      .limit(1);

    if (existingBlog.length === 0) {
      return NextResponse.json({ error: "Blog tidak ditemukan" }, { status: 404 });
    }

    if (existingBlog[0].authorId !== session.userId) {
      return NextResponse.json(
        { error: "Anda tidak memiliki akses untuk menghapus blog ini" },
        { status: 403 }
      );
    }

    // Delete blog
    await db.delete(blogs).where(eq(blogs.id, id));

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.error("Delete blog error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menghapus blog" },
      { status: 500 }
    );
  }
}
