import Link from "next/link"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MarkdownRenderer } from "@/components/markdown-renderer"
import { ShareButton } from "@/components/share-button"
import { Eye, Clock, Calendar, ArrowLeft } from "lucide-react"
import { notFound } from "next/navigation"

interface BlogResponse {
  id: string
  slug: string
  title: string
  excerpt: string
  content: string
  coverImage?: string
  views: number
  publishedAt: string
  authorId: string
  authorName: string
  authorUsername: string
  authorBio?: string
  authorImage?: string
  authorGithub?: string
  authorLinkedin?: string
  tags?: string[]
}

interface Blog {
  id: string
  slug: string
  title: string
  excerpt: string
  content: string
  coverImage?: string
  views: number
  publishedAt: string
  tags?: string[]
  author: {
    id: string
    name: string
    username: string
    bio?: string
    image?: string
  }
}

// Calculate reading time based on word count (avg 200 words/min)
function calculateReadingTime(content: string): number {
  const words = content.trim().split(/\s+/).length
  const minutes = Math.ceil(words / 200)
  return minutes
}

// Format date to Indonesian
function formatDate(date: Date): string {
  const months = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ]

  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`
}

async function fetchBlog(slug: string): Promise<Blog | null> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/blogs/slug/${slug}`, {
      cache: "no-store"
    })

    if (!response.ok) {
      return null
    }

    const data = await response.json()
    const blogResponse: BlogResponse = data.blog

    // Transform flat API response to nested structure
    return {
      id: blogResponse.id,
      slug: blogResponse.slug,
      title: blogResponse.title,
      excerpt: blogResponse.excerpt,
      content: blogResponse.content,
      coverImage: blogResponse.coverImage,
      views: blogResponse.views,
      publishedAt: blogResponse.publishedAt,
      tags: blogResponse.tags,
      author: {
        id: blogResponse.authorId,
        name: blogResponse.authorName || "Unknown",
        username: blogResponse.authorUsername || "unknown",
        bio: blogResponse.authorBio,
        image: blogResponse.authorImage,
      }
    }
  } catch (error) {
    console.error("Error fetching blog:", error)
    return null
  }
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const blog = await fetchBlog(slug)

  if (!blog) {
    notFound()
  }

  const readingTime = calculateReadingTime(blog.content)
  const publishedDate = new Date(blog.publishedAt)

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <Link href="/blog" className="inline-flex items-center gap-2 mb-8 hover:text-secondary">
        <ArrowLeft className="h-4 w-4" />
        <span className="font-bold">Back to Blog</span>
      </Link>

      <div className="w-full h-96 mb-8 border-2 border-black overflow-hidden">
        <img
          src={blog.coverImage || `https://placehold.co/1200x600/1F72B6/ffffff?text=${encodeURIComponent(blog.title.substring(0, 50))}`}
          alt={blog.title}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="mb-8">
        <h1 className="text-5xl font-bold mb-4">{blog.title}</h1>

        {blog.tags && blog.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {blog.tags.map((tag) => (
              <Badge key={tag} variant="blue" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            <span>{formatDate(publishedDate)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            <span>{readingTime} min read</span>
          </div>
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4" />
            <span>{blog.views} views</span>
          </div>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 border-2 border-black bg-muted overflow-hidden">
            <img
              src={blog.author.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(blog.author.name)}&background=1F72B6&color=fff&bold=true&size=128`}
              alt={blog.author.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <Link href={`/${blog.author.username}`} className="font-bold hover:text-secondary">
              {blog.author.name}
            </Link>
            <p className="text-sm text-muted-foreground">@{blog.author.username}</p>
          </div>
        </div>

        <ShareButton
          title={blog.title}
          url={`${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/blog/${blog.slug}`}
        />
      </div>

      <article className="mb-12">
        <MarkdownRenderer content={blog.content} />
      </article>

      <Card className="mb-12 p-6">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 border-2 border-black bg-muted flex-shrink-0"></div>
          <div className="flex-1">
            <Link href={`/${blog.author.username}`} className="font-bold text-xl hover:text-secondary">
              {blog.author.name}
            </Link>
            <p className="text-sm text-muted-foreground mb-2">@{blog.author.username}</p>
            {blog.author.bio && (
              <p className="text-sm mb-4">
                {blog.author.bio}
              </p>
            )}
            <Link href={`/${blog.author.username}`}>
              <Button variant="outline" size="sm">
                View Profile
              </Button>
            </Link>
          </div>
        </div>
      </Card>
    </div>
  )
}
