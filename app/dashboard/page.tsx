"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { PlusCircle, Eye, FileText, Edit, Trash2, Calendar } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { useEffect, useState } from "react"
import { formatDate } from "@/lib/utils"

interface Blog {
  id: string
  slug: string
  title: string
  views: number
  isPublished: boolean
  publishedAt: Date | null
  createdAt: Date
}

export default function DashboardPage() {
  const router = useRouter()
  const { user, isLoading: authLoading } = useAuth()
  const [blogs, setBlogs] = useState<Blog[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter] = useState<"all" | "published" | "draft">("all")
  const [checkingAuth, setCheckingAuth] = useState(true)

  useEffect(() => {
    // Wait a bit to ensure state is settled before checking auth
    const timer = setTimeout(() => {
      setCheckingAuth(false)
    }, 200)

    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!authLoading && !user && !checkingAuth) {
      router.push("/auth/login")
    }
  }, [user, authLoading, checkingAuth, router])

  useEffect(() => {
    if (user) {
      fetchBlogs()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  const fetchBlogs = async () => {
    try {
      const response = await fetch(`/api/blogs?authorId=${user?.userId}`)
      const data = await response.json()
      setBlogs(data.blogs || [])
    } catch (error) {
      console.error("Failed to fetch blogs:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (blogId: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus blog ini?")) {
      return
    }

    try {
      const response = await fetch(`/api/blogs/${blogId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        setBlogs(blogs.filter((blog) => blog.id !== blogId))
      } else {
        alert("Gagal menghapus blog")
      }
    } catch (error) {
      console.error("Failed to delete blog:", error)
      alert("Terjadi kesalahan")
    }
  }

  if (authLoading || checkingAuth || !user) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    )
  }

  const filteredBlogs = blogs.filter((blog) => {
    if (filter === "published") return blog.isPublished
    if (filter === "draft") return !blog.isPublished
    return true
  })

  const stats = {
    totalBlogs: blogs.length,
    totalViews: blogs.reduce((sum, blog) => sum + blog.views, 0),
    publishedBlogs: blogs.filter((b) => b.isPublished).length,
    draftBlogs: blogs.filter((b) => !b.isPublished).length,
  }

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-12">
        <div>
          <h1 className="text-5xl font-bold mb-2">Dashboard</h1>
          <p className="text-xl text-muted-foreground">
            Kelola blog dan lihat statistik Anda
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/events">
            <Button variant="outline" size="lg" className="gap-2">
              <Calendar className="h-5 w-5" />
              Events
            </Button>
          </Link>
          <Link href="/dashboard/blog/new">
            <Button variant="secondary" size="lg" className="gap-2">
              <PlusCircle className="h-5 w-5" />
              New Blog
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-muted-foreground font-bold">Total Blogs</p>
            <FileText className="h-5 w-5 text-muted-foreground" />
          </div>
          <p className="text-4xl font-bold text-bold-color">{stats.totalBlogs}</p>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-muted-foreground font-bold">Total Views</p>
            <Eye className="h-5 w-5 text-muted-foreground" />
          </div>
          <p className="text-4xl font-bold text-bold-color">{stats.totalViews}</p>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-muted-foreground font-bold">Published</p>
            <FileText className="h-5 w-5 text-secondary3" />
          </div>
          <p className="text-4xl font-bold text-bold-color">{stats.publishedBlogs}</p>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-muted-foreground font-bold">Drafts</p>
            <FileText className="h-5 w-5 text-muted-foreground" />
          </div>
          <p className="text-4xl font-bold text-bold-color">{stats.draftBlogs}</p>
        </Card>
      </div>

      {/* Recent Blogs Table */}
      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold">Recent Blogs</h2>
          <div className="flex gap-2">
            <Button
              variant={filter === "all" ? "default" : "ghost"}
              size="sm"
              onClick={() => setFilter("all")}
            >
              All
            </Button>
            <Button
              variant={filter === "published" ? "default" : "ghost"}
              size="sm"
              onClick={() => setFilter("published")}
            >
              Published
            </Button>
            <Button
              variant={filter === "draft" ? "default" : "ghost"}
              size="sm"
              onClick={() => setFilter("draft")}
            >
              Draft
            </Button>
          </div>
        </div>

        {isLoading ? (
          <Card className="p-12 text-center">
            <p className="text-muted-foreground">Loading blogs...</p>
          </Card>
        ) : filteredBlogs.length === 0 ? (
          <Card className="p-12 text-center">
            <FileText className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground text-lg mb-4">
              {filter === "all"
                ? "Belum ada blog. Mulai menulis sekarang!"
                : `Belum ada blog ${filter === "published" ? "published" : "draft"}.`}
            </p>
            <Link href="/dashboard/blog/new">
              <Button variant="secondary">
                <PlusCircle className="h-5 w-5 mr-2" />
                Create Your First Blog
              </Button>
            </Link>
          </Card>
        ) : (
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b-2 border-border">
                  <tr className="text-left">
                    <th className="p-4 font-bold">Title</th>
                    <th className="p-4 font-bold">Status</th>
                    <th className="p-4 font-bold">Views</th>
                    <th className="p-4 font-bold">Date</th>
                    <th className="p-4 font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBlogs.map((blog) => (
                    <tr key={blog.id} className="border-b border-border">
                      <td className="p-4">
                        <Link
                          href={`/blog/${blog.slug}`}
                          className="font-bold hover:text-secondary"
                        >
                          {blog.title}
                        </Link>
                      </td>
                      <td className="p-4">
                        <Badge variant={blog.isPublished ? "blue" : "outline"}>
                          {blog.isPublished ? "Published" : "Draft"}
                        </Badge>
                      </td>
                      <td className="p-4 text-muted-foreground">{blog.views}</td>
                      <td className="p-4 text-sm text-muted-foreground">
                        {formatDate(new Date(blog.publishedAt || blog.createdAt))}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <Link href={`/dashboard/blog/${blog.id}/edit`}>
                            <Button variant="ghost" size="icon">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(blog.id)}
                          >
                            <Trash2 className="h-4 w-4 text-secondary" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
