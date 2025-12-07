import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { events, users, tags, eventTags } from "@/db/schema";
import { eq, sql } from "drizzle-orm";

// GET /api/events/slug/[slug] - Get event by slug and increment view
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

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
        authorGithub: users.github,
        authorLinkedin: users.linkedin,
      })
      .from(events)
      .leftJoin(users, eq(events.authorId, users.id))
      .where(eq(events.slug, slug))
      .limit(1);

    if (results.length === 0) {
      return NextResponse.json({ error: "Event tidak ditemukan" }, { status: 404 });
    }

    const event = results[0];

    // Only show published events
    if (!event.isPublished) {
      return NextResponse.json(
        { error: "Event tidak ditemukan" },
        { status: 404 }
      );
    }

    // Increment view count
    await db
      .update(events)
      .set({ views: sql`${events.views} + 1` })
      .where(eq(events.id, event.id));

    // Fetch tags for this event
    const eventTagsData = await db
      .select({
        tagName: tags.name,
        tagSlug: tags.slug,
      })
      .from(eventTags)
      .leftJoin(tags, eq(eventTags.tagId, tags.id))
      .where(eq(eventTags.eventId, event.id));

    return NextResponse.json({
      event: {
        ...event,
        views: event.views + 1,
        tags: eventTagsData.map(t => t.tagName),
      },
    });
  } catch (error) {
    console.error("Get event by slug error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengambil event" },
      { status: 500 }
    );
  }
}
