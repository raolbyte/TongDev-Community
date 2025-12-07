import Link from "next/link"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { BlogCard } from "@/components/blog-card"
import { Github, Linkedin, Twitter, Instagram, Eye, FileText, Calendar, Award, BookOpen } from "lucide-react"
import { notFound } from "next/navigation"

interface User {
  id: string
  username: string
  name: string
  bio?: string
  image?: string
  github?: string
  linkedin?: string
  twitter?: string
  instagram?: string
  createdAt: string
  totalBlogs: number
  totalViews: number
}

interface Blog {
  id: string
  slug: string
  title: string
  excerpt: string
  coverImage?: string
  views: number
  publishedAt: string
}

// Calculate reading time based on word count (avg 200 words/min)
function calculateReadingTime(content: string): number {
  const words = content.trim().split(/\s+/).length
  const minutes = Math.ceil(words / 200)
  return minutes
}

// Format date to Indonesian
function formatJoinDate(date: Date): string {
  const months = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agu", "Sep", "Okt", "Nov", "Des"
  ]

  return `${months[date.getMonth()]} ${date.getFullYear()}`
}

async function fetchUserProfile(username: string): Promise<{ user: User; blogs: Blog[] } | null> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/users/${username}`, {
      cache: "no-store"
    })

    if (!response.ok) {
      return null
    }

    const data = await response.json()
    return { user: data.user, blogs: data.blogs }
  } catch (error) {
    console.error("Error fetching user profile:", error)
    return null
  }
}

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>
}) {
  const resolvedParams = await params
  // Remove @ from username
  const username = resolvedParams.username.replace("%40", "").replace("@", "")

  const profileData = await fetchUserProfile(username)

  if (!profileData) {
    notFound()
  }

  const { user, blogs } = profileData
  const joinedDate = new Date(user.createdAt)

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Profile Header */}
      <Card className="p-8 mb-12">
        <div className="flex flex-col md:flex-row gap-8 items-start">
          {/* Profile Image */}
          <div className="w-32 h-32 border-2 border-black bg-muted flex-shrink-0 overflow-hidden">
            <img
              src={user.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=1F72B6&color=fff&bold=true&size=256`}
              alt={user.name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Profile Info */}
          <div className="flex-1">
            <div className="flex items-start gap-3 mb-2">
              <h1 className="text-4xl font-bold text-bold-color">{user.name}</h1>
              {(user.totalBlogs >= 5 || user.totalViews >= 100) && (
                <Badge variant="blue" className="gap-1 mt-2">
                  <Award className="h-3 w-3" />
                  Active Developer
                </Badge>
              )}
            </div>
            <p className="text-xl text-muted-foreground mb-4">@{user.username}</p>
            {user.bio && (
              <p className="text-base mb-6">
                {user.bio}
              </p>
            )}

            {/* Stats Grid - Colorful */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-blue-500 text-white p-4 border-2 border-black" style={{ boxShadow: "4px 4px 0 black" }}>
                <div className="flex items-center gap-2 mb-2">
                  <BookOpen className="h-5 w-5" />
                  <p className="text-xs font-bold">TOTAL BLOGS</p>
                </div>
                <p className="text-3xl font-bold">{user.totalBlogs}</p>
              </div>
              <div className="bg-secondary text-white p-4 border-2 border-black" style={{ boxShadow: "4px 4px 0 black" }}>
                <div className="flex items-center gap-2 mb-2">
                  <Eye className="h-5 w-5" />
                  <p className="text-xs font-bold">TOTAL VIEWS</p>
                </div>
                <p className="text-3xl font-bold">{user.totalViews}</p>
              </div>
              <div className="bg-background border-2 border-black p-4" style={{ boxShadow: "4px 4px 0 black" }}>
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="h-5 w-5 text-foreground" />
                  <p className="text-xs font-bold text-foreground">JOINED</p>
                </div>
                <p className="text-xl font-bold text-bold-color">{formatJoinDate(joinedDate)}</p>
              </div>
            </div>

            {/* Social Links */}
            {(user.github || user.linkedin || user.twitter || user.instagram) && (
              <div>
                <p className="text-xs font-bold text-muted-foreground mb-3">SOCIAL MEDIA:</p>
                <div className="flex flex-wrap gap-2">
                  {user.github && (
                    <a href={user.github} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" size="sm" className="gap-2 hover:bg-blue-500 hover:text-white">
                        <Github className="h-4 w-4" />
                        GitHub
                      </Button>
                    </a>
                  )}
                  {user.linkedin && (
                    <a href={user.linkedin} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" size="sm" className="gap-2 hover:bg-blue-500 hover:text-white">
                        <Linkedin className="h-4 w-4" />
                        LinkedIn
                      </Button>
                    </a>
                  )}
                  {user.twitter && (
                    <a href={user.twitter} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" size="sm" className="gap-2 hover:bg-blue-500 hover:text-white">
                        <Twitter className="h-4 w-4" />
                        Twitter
                      </Button>
                    </a>
                  )}
                  {user.instagram && (
                    <a href={user.instagram} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" size="sm" className="gap-2 hover:bg-secondary hover:text-white">
                        <Instagram className="h-4 w-4" />
                        Instagram
                      </Button>
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Blogs Section */}
      <div>
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-4xl font-bold">Blogs</h2>
        </div>

        {blogs.length === 0 ? (
          <Card className="p-12 text-center">
            <p className="text-muted-foreground text-lg">
              Belum ada blog yang dipublikasikan.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {blogs.map((blog) => (
              <BlogCard
                key={blog.id}
                slug={blog.slug}
                title={blog.title}
                excerpt={blog.excerpt}
                coverImage={blog.coverImage}
                author={{
                  name: user.name,
                  username: user.username,
                  image: user.image,
                }}
                views={blog.views}
                readingTime={5} // Default reading time since content is not included in API response
                publishedAt={new Date(blog.publishedAt)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
