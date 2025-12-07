"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { BlogCard } from "@/components/blog-card"
import { Search, BookOpen, TrendingUp, Eye, Sparkles } from "lucide-react"

interface Blog {
  id: string
  slug: string
  title: string
  excerpt: string
  coverImage?: string
  views: number
  publishedAt: string
  authorId: string
  authorName: string
  authorUsername: string
  authorImage?: string
  tags?: string[]
}

export default function BlogListingPage() {
  const [blogs, setBlogs] = useState<Blog[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [sortBy, setSortBy] = useState<"latest" | "oldest" | "popular">("latest")
  const [selectedTag, setSelectedTag] = useState<string>("")
  const [availableTags, setAvailableTags] = useState<string[]>([])

  useEffect(() => {
    fetchBlogs()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortBy, selectedTag])

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery !== undefined) {
        fetchBlogs()
      }
    }, 500)

    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery])

  const fetchBlogs = async () => {
    try {
      setIsLoading(true)

      const params = new URLSearchParams()
      params.append("sort", sortBy)
      params.append("limit", "12")
      if (searchQuery) {
        params.append("search", searchQuery)
      }
      if (selectedTag) {
        params.append("tag", selectedTag)
      }

      const response = await fetch(`/api/blogs?${params.toString()}`)
      const data = await response.json()

      const blogsData = data.blogs || []
      setBlogs(blogsData)

      // Extract unique tags from all blogs (only when not filtering by tag)
      if (!selectedTag && blogsData.length > 0) {
        const allTags = new Set<string>()
        blogsData.forEach((blog: Blog) => {
          blog.tags?.forEach(tag => allTags.add(tag))
        })
        setAvailableTags(Array.from(allTags).slice(0, 10)) // Show top 10 tags
      }
    } catch (error) {
      console.error("Error fetching blogs:", error)
    } finally {
      setIsLoading(false)
    }
  }

  // Calculate stats
  const totalViews = blogs.reduce((sum, blog) => sum + blog.views, 0)
  const avgViews = blogs.length > 0 ? Math.round(totalViews / blogs.length) : 0

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Hero Section */}
      <section className="relative text-center py-16 mb-12">
        {/* Background Pattern */}
        <div className="absolute inset-0 -z-10 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `repeating-linear-gradient(
              0deg,
              transparent,
              transparent 50px,
              currentColor 50px,
              currentColor 51px
            ),
            repeating-linear-gradient(
              90deg,
              transparent,
              transparent 50px,
              currentColor 50px,
              currentColor 51px
            )`
          }}></div>
        </div>

        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 border-2 border-border bg-background mb-6" style={{
          boxShadow: "3px 3px 0 hsl(var(--border))"
        }}>
          <Sparkles className="h-4 w-4 text-secondary" />
          <span className="text-sm font-bold">BLOG TONGDEV</span>
        </div>

        <h1 className="text-5xl md:text-6xl font-bold mb-4 leading-tight">
          Artikel & Tutorial<br />Developer
        </h1>
        <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
          Temukan artikel menarik, tutorial mendalam, dan tips programming dari para developer di komunitas Tongdev
        </p>

        {/* Stats */}
        <div className="flex flex-wrap justify-center gap-8 mt-8 text-sm">
          <div className="text-center">
            <div className="text-3xl font-bold text-bold-color">
              {blogs.length > 0 ? `${blogs.length}+` : "—"}
            </div>
            <div className="text-muted-foreground">Total Articles</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-bold-color">
              {totalViews > 0 ? (
                totalViews >= 1000
                  ? `${(totalViews / 1000).toFixed(1)}K+`
                  : `${totalViews}+`
              ) : "—"}
            </div>
            <div className="text-muted-foreground">Total Views</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-bold-color">
              {avgViews > 0 ? `${avgViews}+` : "—"}
            </div>
            <div className="text-muted-foreground">Avg Views</div>
          </div>
        </div>
      </section>

      {/* Search & Filter Card */}
      <Card className="p-6 mb-8">
        <div className="space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Cari artikel atau tutorial..."
              className="pl-12"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Sort Filters */}
          <div>
            <p className="text-sm font-bold mb-2 text-muted-foreground">Urutkan:</p>
            <div className="flex flex-wrap gap-2">
              <Button
                variant={sortBy === "latest" ? "secondary" : "outline"}
                size="sm"
                onClick={() => setSortBy("latest")}
              >
                <TrendingUp className="h-4 w-4 mr-2" />
                Terbaru
              </Button>
              <Button
                variant={sortBy === "popular" ? "secondary" : "outline"}
                size="sm"
                onClick={() => setSortBy("popular")}
              >
                <Eye className="h-4 w-4 mr-2" />
                Populer
              </Button>
              <Button
                variant={sortBy === "oldest" ? "secondary" : "outline"}
                size="sm"
                onClick={() => setSortBy("oldest")}
              >
                <BookOpen className="h-4 w-4 mr-2" />
                Terlama
              </Button>
            </div>
          </div>

          {/* Tag Filters */}
          {availableTags.length > 0 && (
            <div>
              <p className="text-sm font-bold mb-2 text-muted-foreground">Filter by Tag:</p>
              <div className="flex flex-wrap gap-2">
                {selectedTag && (
                  <Badge
                    variant="red"
                    className="cursor-pointer"
                    onClick={() => setSelectedTag("")}
                  >
                    ✕ Clear Filter
                  </Badge>
                )}
                {availableTags.map((tag) => (
                  <Badge
                    key={tag}
                    variant={selectedTag === tag.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') ? "blue" : "outline"}
                    className="cursor-pointer"
                    onClick={() => {
                      const tagSlug = tag.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
                      setSelectedTag(selectedTag === tagSlug ? "" : tagSlug)
                    }}
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Blog Grid */}
      {isLoading ? (
        <Card className="p-12 text-center">
          <div className="flex flex-col items-center gap-4">
            <BookOpen className="h-12 w-12 text-muted-foreground animate-pulse" />
            <p className="text-muted-foreground text-lg">Memuat artikel...</p>
          </div>
        </Card>
      ) : blogs.length === 0 ? (
        <Card className="p-12 text-center">
          <BookOpen className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground text-lg mb-2">
            {searchQuery
              ? `Tidak ada artikel yang cocok dengan "${searchQuery}"`
              : "Belum ada artikel tersedia."}
          </p>
          {searchQuery && (
            <p className="text-sm text-muted-foreground">
              Coba ubah kata kunci pencarian Anda
            </p>
          )}
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {blogs.map((blog) => (
              <BlogCard
                key={blog.id}
                slug={blog.slug}
                title={blog.title}
                excerpt={blog.excerpt}
                coverImage={blog.coverImage}
                author={{
                  name: blog.authorName || "Unknown",
                  username: blog.authorUsername || "unknown",
                  image: blog.authorImage,
                }}
                views={blog.views}
                readingTime={5}
                publishedAt={new Date(blog.publishedAt)}
                tags={blog.tags || []}
              />
            ))}
          </div>

          {/* Result Info */}
          <Card className="mt-12 p-6 text-center">
            <p className="text-muted-foreground">
              <span className="font-bold text-foreground">{blogs.length}</span> artikel ditemukan
              {searchQuery && (
                <span> untuk &ldquo;<span className="font-bold text-foreground">{searchQuery}</span>&rdquo;</span>
              )}
            </p>
          </Card>
        </>
      )}
    </div>
  )
}
