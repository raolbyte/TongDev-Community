import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { events, users, tags, eventTags } from "@/db/schema";
import { requireAuth } from "@/lib/session";
import { generateSlug } from "@/lib/utils";
import { v4 as uuidv4 } from "uuid";
import { eq, desc, asc, like, and, sql, gte } from "drizzle-orm";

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

// GET /api/events - List events with filters
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || ""; // upcoming, past, all
    const limit = parseInt(searchParams.get("limit") || "12");
    const offset = parseInt(searchParams.get("offset") || "0");
    const authorId = searchParams.get("authorId");
    const tag = searchParams.get("tag");

    let query = db
      .select({
        id: events.id,
        slug: events.slug,
        title: events.title,
        coverImage: events.coverImage,
        eventDate: events.eventDate,
        deadline: events.deadline,
        prize: events.prize,
        whatsappLink: events.whatsappLink,
        views: events.views,
        publishedAt: events.publishedAt,
        createdAt: events.createdAt,
        isPublished: events.isPublished,
        authorId: events.authorId,
        authorName: users.name,
        authorUsername: users.username,
        authorImage: users.image,
      })
      .from(events)
      .leftJoin(users, eq(events.authorId, users.id))
      .$dynamic();

    const conditions = [];

    // Only show published events if not filtering by authorId
    if (!authorId) {
      conditions.push(eq(events.isPublished, true));
    }

    if (search) {
      conditions.push(
        sql`(${events.title} LIKE ${"%" + search + "%"})`
      );
    }

    if (authorId) {
      conditions.push(eq(events.authorId, authorId));
    }

    // Filter by status (upcoming/past)
    if (status === "upcoming") {
      conditions.push(gte(events.deadline, new Date()));
    } else if (status === "past") {
      conditions.push(sql`${events.deadline} < ${new Date()}`);
    }

    // Filter by tag
    if (tag) {
      const taggedEventIds = await db
        .select({ eventId: eventTags.eventId })
        .from(eventTags)
        .leftJoin(tags, eq(eventTags.tagId, tags.id))
        .where(eq(tags.slug, tag));

      const eventIds = taggedEventIds.map(t => t.eventId);
      if (eventIds.length > 0) {
        conditions.push(sql`${events.id} IN ${eventIds}`);
      } else {
        return NextResponse.json({
          events: [],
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

    // Sort by event date (upcoming first)
    query = query.orderBy(desc(events.eventDate));

    // Apply pagination
    const results = await query.limit(limit).offset(offset);

    // Fetch tags for each event
    const eventsWithTags = await Promise.all(
      results.map(async (event) => {
        const eventTagsData = await db
          .select({
            tagName: tags.name,
            tagSlug: tags.slug,
          })
          .from(eventTags)
          .leftJoin(tags, eq(eventTags.tagId, tags.id))
          .where(eq(eventTags.eventId, event.id));

        return {
          ...event,
          tags: eventTagsData.map(t => t.tagName),
        };
      })
    );

    return NextResponse.json({
      events: eventsWithTags,
      pagination: {
        limit,
        offset,
        hasMore: results.length === limit,
      },
    });
  } catch (error) {
    console.error("Get events error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengambil events" },
      { status: 500 }
    );
  }
}

// POST /api/events - Create new event (admin only)
export async function POST(request: NextRequest) {
  try {
    const session = await requireAuth();

    // Check if user is admin
    const user = await db
      .select({ role: users.role })
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1);

    if (!user[0] || user[0].role !== "admin") {
      return NextResponse.json(
        { error: "Only admin can create events" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      title,
      slug: customSlug,
      content,
      coverImage,
      eventDate,
      deadline,
      prize,
      whatsappLink,
      tags: tagsString,
      isPublished
    } = body;

    // Validation
    if (!title || !content || !eventDate || !deadline) {
      return NextResponse.json(
        { error: "Title, content, event date, and deadline harus diisi" },
        { status: 400 }
      );
    }

    if (title.length > 100) {
      return NextResponse.json(
        { error: "Title maksimal 100 karakter" },
        { status: 400 }
      );
    }

    // Validate dates
    const eventDateObj = new Date(eventDate);
    const deadlineObj = new Date(deadline);

    if (deadlineObj >= eventDateObj) {
      return NextResponse.json(
        { error: "Deadline harus sebelum tanggal event" },
        { status: 400 }
      );
    }

    // Generate or use custom slug
    let slug = customSlug || generateSlug(title);

    // Check if slug already exists
    const existingSlug = await db
      .select()
      .from(events)
      .where(eq(events.slug, slug))
      .limit(1);

    if (existingSlug.length > 0) {
      slug = `${slug}-${uuidv4().slice(0, 8)}`;
    }

    // Create event
    const eventId = uuidv4();
    await db.insert(events).values({
      id: eventId,
      slug,
      title,
      content,
      coverImage: coverImage || null,
      eventDate: eventDateObj,
      deadline: deadlineObj,
      prize: prize || null,
      whatsappLink: whatsappLink || null,
      authorId: session.userId,
      isPublished: isPublished || false,
      publishedAt: isPublished ? new Date() : null,
    });

    // Process and link tags
    if (tagsString) {
      const tagIds = await processTags(tagsString);
      for (const tagId of tagIds) {
        await db.insert(eventTags).values({
          eventId,
          tagId,
        });
      }
    }

    return NextResponse.json(
      {
        success: true,
        event: { id: eventId, slug },
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.error("Create event error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat membuat event" },
      { status: 500 }
    );
  }
}
