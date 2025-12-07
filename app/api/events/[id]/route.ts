import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { events, users, tags, eventTags } from "@/db/schema";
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

// GET /api/events/[id] - Get single event
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const results = await db
      .select({
        id: events.id,
        slug: events.slug,
        title: events.title,
        content: events.content,
        coverImage: events.coverImage,
        eventDate: events.eventDate,
        deadline: events.deadline,
        prize: events.prize,
        whatsappLink: events.whatsappLink,
        views: events.views,
        isPublished: events.isPublished,
        publishedAt: events.publishedAt,
        createdAt: events.createdAt,
        updatedAt: events.updatedAt,
        authorId: events.authorId,
        authorName: users.name,
        authorUsername: users.username,
        authorImage: users.image,
        authorBio: users.bio,
      })
      .from(events)
      .leftJoin(users, eq(events.authorId, users.id))
      .where(eq(events.id, id))
      .limit(1);

    if (results.length === 0) {
      return NextResponse.json({ error: "Event tidak ditemukan" }, { status: 404 });
    }

    const event = results[0];

    // Fetch tags for this event
    const eventTagsData = await db
      .select({
        tagName: tags.name,
        tagSlug: tags.slug,
      })
      .from(eventTags)
      .leftJoin(tags, eq(eventTags.tagId, tags.id))
      .where(eq(eventTags.eventId, id));

    return NextResponse.json({
      event: {
        ...event,
        tags: eventTagsData.map(t => t.tagName),
      },
    });
  } catch (error) {
    console.error("Get event error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengambil event" },
      { status: 500 }
    );
  }
}

// PUT /api/events/[id] - Update event (admin only)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await params;

    // Check if user is admin
    const user = await db
      .select({ role: users.role })
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1);

    if (!user[0] || user[0].role !== "admin") {
      return NextResponse.json(
        { error: "Only admin can update events" },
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

    // Check if event exists
    const existingEvent = await db
      .select()
      .from(events)
      .where(eq(events.id, id))
      .limit(1);

    if (existingEvent.length === 0) {
      return NextResponse.json({ error: "Event tidak ditemukan" }, { status: 404 });
    }

    // Validation
    if (title && title.length > 100) {
      return NextResponse.json(
        { error: "Title maksimal 100 karakter" },
        { status: 400 }
      );
    }

    // Validate dates if provided
    if (eventDate && deadline) {
      const eventDateObj = new Date(eventDate);
      const deadlineObj = new Date(deadline);

      if (deadlineObj >= eventDateObj) {
        return NextResponse.json(
          { error: "Deadline harus sebelum tanggal event" },
          { status: 400 }
        );
      }
    }

    // Handle slug change
    let slug = existingEvent[0].slug;
    if (customSlug && customSlug !== existingEvent[0].slug) {
      const slugExists = await db
        .select()
        .from(events)
        .where(and(eq(events.slug, customSlug), eq(events.id, id)))
        .limit(1);

      if (slugExists.length > 0 && slugExists[0].id !== id) {
        return NextResponse.json(
          { error: "Slug sudah digunakan" },
          { status: 400 }
        );
      }

      slug = customSlug;
    }

    // Update event
    const updateData: any = {
      updatedAt: new Date(),
    };

    if (title !== undefined) updateData.title = title;
    if (slug !== existingEvent[0].slug) updateData.slug = slug;
    if (content !== undefined) updateData.content = content;
    if (coverImage !== undefined) updateData.coverImage = coverImage;
    if (eventDate !== undefined) updateData.eventDate = new Date(eventDate);
    if (deadline !== undefined) updateData.deadline = new Date(deadline);
    if (prize !== undefined) updateData.prize = prize;
    if (whatsappLink !== undefined) updateData.whatsappLink = whatsappLink;

    // Handle publish/unpublish
    if (isPublished !== undefined) {
      updateData.isPublished = isPublished;
      if (isPublished && !existingEvent[0].publishedAt) {
        updateData.publishedAt = new Date();
      } else if (!isPublished) {
        updateData.publishedAt = null;
      }
    }

    await db.update(events).set(updateData).where(eq(events.id, id));

    // Update tags if provided
    if (tagsString !== undefined) {
      await db.delete(eventTags).where(eq(eventTags.eventId, id));

      if (tagsString) {
        const tagIds = await processTags(tagsString);
        for (const tagId of tagIds) {
          await db.insert(eventTags).values({
            eventId: id,
            tagId,
          });
        }
      }
    }

    return NextResponse.json({ success: true, event: { id, slug: updateData.slug || slug } });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.error("Update event error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengupdate event" },
      { status: 500 }
    );
  }
}

// DELETE /api/events/[id] - Delete event (admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await params;

    // Check if user is admin
    const user = await db
      .select({ role: users.role })
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1);

    if (!user[0] || user[0].role !== "admin") {
      return NextResponse.json(
        { error: "Only admin can delete events" },
        { status: 403 }
      );
    }

    // Check if event exists
    const existingEvent = await db
      .select()
      .from(events)
      .where(eq(events.id, id))
      .limit(1);

    if (existingEvent.length === 0) {
      return NextResponse.json({ error: "Event tidak ditemukan" }, { status: 404 });
    }

    // Delete event
    await db.delete(events).where(eq(events.id, id));

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.error("Delete event error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menghapus event" },
      { status: 500 }
    );
  }
}
