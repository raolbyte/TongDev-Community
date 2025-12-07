import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { blogs, users, tags, blogTags } from "@/db/schema";
import { requireAuth } from "@/lib/session";
import { generateSlug } from "@/lib/utils";
import { v4 as uuidv4 } from "uuid";
import { eq, desc, asc, like, and, sql } from "drizzle-orm";

// Helper function to process tags
async function processTags(tagsString: string): Promise<string[]> {
  if (!tagsString || !tagsString.trim()) {
    return [];
  }

  const tagNames = tagsString
    .split(',')
    .map(tag => tag.trim().toLowerCase())
    .filter(tag => tag.length > 0 && tag.length <= 20); // Max 20 chars per tag

  const tagIds: string[] = [];

  for (const tagName of tagNames) {
    const tagSlug = tagName.replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    // Check if tag exists
    const existingTag = await db
      .select()
      .from(tags)
      .where(eq(tags.slug, tagSlug))
      .limit(1);

    let tagId: string;

    if (existingTag.length > 0) {
      tagId = existingTag[0].id;
    } else {
      // Create new tag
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

// GET /api/blogs - List blogs with filters
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const sort = searchParams.get("sort") || "latest"; // latest, oldest, popular
    const limit = parseInt(searchParams.get("limit") || "12");
    const offset = parseInt(searchParams.get("offset") || "0");
    const authorId = searchParams.get("authorId");
    const tag = searchParams.get("tag");

    let query = db
      .select({
        id: blogs.id,
        slug: blogs.slug,
        title: blogs.title,
        excerpt: blogs.excerpt,
        coverImage: blogs.coverImage,
        views: blogs.views,
        publishedAt: blogs.publishedAt,
        createdAt: blogs.createdAt,
        isPublished: blogs.isPublished,
        authorId: blogs.authorId,
        authorName: users.name,
        authorUsername: users.username,
        authorImage: users.image,
      })
      .from(blogs)
      .leftJoin(users, eq(blogs.authorId, users.id))
      .$dynamic();

    // Apply filters
    const conditions = [];

    // Only show published blogs if not filtering by authorId (public view)
    if (!authorId) {
      conditions.push(eq(blogs.isPublished, true));
    }

    if (search) {
      conditions.push(
        sql`(${blogs.title} LIKE ${"%" + search + "%"} OR ${
          blogs.excerpt
        } LIKE ${"%" + search + "%"})`
      );
    }

    if (authorId) {
      conditions.push(eq(blogs.authorId, authorId));
    }

    // Filter by tag
    if (tag) {
      const taggedBlogIds = await db
        .select({ blogId: blogTags.blogId })
        .from(blogTags)
        .leftJoin(tags, eq(blogTags.tagId, tags.id))
        .where(eq(tags.slug, tag));

      const blogIds = taggedBlogIds.map(t => t.blogId);
      if (blogIds.length > 0) {
        conditions.push(sql`${blogs.id} IN ${blogIds}`);
      } else {
        // No blogs found with this tag
        return NextResponse.json({
          blogs: [],
          pagination: {
            limit,
            offset,
            hasMore: false,
          },
        });
      }
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    // Apply sorting
    if (sort === "oldest") {
      query = query.orderBy(asc(blogs.publishedAt));
    } else if (sort === "popular") {
      query = query.orderBy(desc(blogs.views));
    } else {
      // default: latest
      query = query.orderBy(desc(blogs.publishedAt));
    }

    // Apply pagination
    const results = await query.limit(limit).offset(offset);

    // Fetch tags for each blog
    const blogsWithTags = await Promise.all(
      results.map(async (blog) => {
        const blogTagsData = await db
          .select({
            tagName: tags.name,
            tagSlug: tags.slug,
          })
          .from(blogTags)
          .leftJoin(tags, eq(blogTags.tagId, tags.id))
          .where(eq(blogTags.blogId, blog.id));

        return {
          ...blog,
          tags: blogTagsData.map(t => t.tagName),
        };
      })
    );

    return NextResponse.json({
      blogs: blogsWithTags,
      pagination: {
        limit,
        offset,
        hasMore: results.length === limit,
      },
    });
  } catch (error) {
    console.error("Get blogs error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengambil blog" },
      { status: 500 }
    );
  }
}

// POST /api/blogs - Create new blog
export async function POST(request: NextRequest) {
  try {
    const session = await requireAuth();
    const body = await request.json();
    const { title, slug: customSlug, excerpt, content, coverImage, tags: tagsString, isPublished } = body;

    // Validation
    if (!title || !excerpt || !content) {
      return NextResponse.json(
        { error: "Title, excerpt, dan content harus diisi" },
        { status: 400 }
      );
    }

    if (title.length > 100) {
      return NextResponse.json(
        { error: "Title maksimal 100 karakter" },
        { status: 400 }
      );
    }

    if (excerpt.length > 200) {
      return NextResponse.json(
        { error: "Excerpt maksimal 200 karakter" },
        { status: 400 }
      );
    }

    // Generate or use custom slug
    let slug = customSlug || generateSlug(title);

    // Check if slug already exists
    const existingSlug = await db
      .select()
      .from(blogs)
      .where(eq(blogs.slug, slug))
      .limit(1);

    if (existingSlug.length > 0) {
      // Append random string to make it unique
      slug = `${slug}-${uuidv4().slice(0, 8)}`;
    }

    // Create blog
    const blogId = uuidv4();
    await db.insert(blogs).values({
      id: blogId,
      slug,
      title,
      excerpt,
      content,
      coverImage: coverImage || null,
      authorId: session.userId,
      isPublished: isPublished || false,
      publishedAt: isPublished ? new Date() : null,
    });

    // Process and link tags
    if (tagsString) {
      const tagIds = await processTags(tagsString);
      for (const tagId of tagIds) {
        await db.insert(blogTags).values({
          blogId,
          tagId,
        });
      }
    }

    return NextResponse.json(
      {
        success: true,
        blog: { id: blogId, slug },
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.error("Create blog error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat membuat blog" },
      { status: 500 }
    );
  }
}
