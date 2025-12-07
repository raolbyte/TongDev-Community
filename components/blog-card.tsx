import Link from "next/link"
import { Badge } from "./ui/badge"
import { Eye, Clock } from "lucide-react"

interface BlogCardProps {
  slug: string
  title: string
  excerpt: string
  coverImage?: string
  author: {
    name: string
    username: string
    image?: string
  }
  views: number
  readingTime: number
  publishedAt: Date
  tags?: string[]
  featured?: boolean
}

export function BlogCard({
  slug,
  title,
  excerpt,
  coverImage,
  author,
  views,
  readingTime,
  publishedAt,
  tags = [],
  featured = false,
}: BlogCardProps) {
  return (
    <Link href={`/blog/${slug}`}>
      <article className={`blog-card ${featured ? "blog-card-featured" : ""}`}>
        {/* Cover Image */}
        <div className="w-full h-48 bg-muted border-b-2 border-black overflow-hidden">
          <img
            src={coverImage || `https://placehold.co/800x400/1F72B6/ffffff?text=${encodeURIComponent(title.substring(0, 30))}`}
            alt={title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Card Content */}
        <div className="p-6">
          {/* Tags */}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {tags.slice(0, 3).map((tag) => (
                <Badge key={tag} variant="blue" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          )}

          {/* Title */}
          <h3 className="text-xl font-bold mb-3 line-clamp-2 text-bold-color hover:text-secondary transition-colors">
            {title}
          </h3>

          {/* Excerpt */}
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
            {excerpt}
          </p>

          {/* Meta Info */}
          <div className="flex items-center justify-between pt-4 border-t-2 border-black">
            {/* Author */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 border-2 border-black bg-muted flex-shrink-0 overflow-hidden">
                <img
                  src={author.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(author.name)}&background=1F72B6&color=fff&bold=true`}
                  alt={author.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="text-xs">
                <p className="font-bold text-bold-color">{author.name}</p>
                <p className="text-muted-foreground">@{author.username}</p>
              </div>
            </div>

            {/* Stats */}
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                <span>{readingTime}m</span>
              </div>
              <div className="flex items-center gap-1">
                <Eye className="h-3 w-3" />
                <span>{views}</span>
              </div>
            </div>
          </div>
        </div>
      </article>
    </Link>
  )
}
