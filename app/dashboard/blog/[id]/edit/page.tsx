"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { useState, useEffect, useRef } from "react"
import { ArrowLeft, Save, Eye, Upload, Loader2 } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { MarkdownRenderer } from "@/components/markdown-renderer"

export default function EditBlogPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const { user } = useAuth()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [blogId, setBlogId] = useState<string>("")
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    coverImage: "",
    tags: "",
    isPublished: false,
  })

  const [isPreview, setIsPreview] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    params.then((p) => {
      setBlogId(p.id)
      fetchBlog(p.id)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const fetchBlog = async (id: string) => {
    try {
      const response = await fetch(`/api/blogs/${id}`)
      const data = await response.json()

      if (response.ok) {
        setFormData({
          title: data.blog.title,
          slug: data.blog.slug,
          excerpt: data.blog.excerpt,
          content: data.blog.content,
          coverImage: data.blog.coverImage || "",
          tags: data.blog.tags ? data.blog.tags.join(", ") : "",
          isPublished: data.blog.isPublished,
        })
      } else {
        setError("Blog tidak ditemukan")
      }
    } catch (err) {
      setError("Gagal memuat blog")
    } finally {
      setIsLoading(false)
    }
  }

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")

    setFormData({ ...formData, title, slug })
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setError("")
    setIsUploading(true)

    try {
      const uploadFormData = new FormData()
      uploadFormData.append("file", file)

      const response = await fetch("/api/upload", {
        method: "POST",
        body: uploadFormData,
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Failed to upload image")
        setIsUploading(false)
        return
      }

      setFormData({ ...formData, coverImage: data.url })
      setIsUploading(false)
    } catch (err) {
      setError("Failed to upload image. Please try again.")
      setIsUploading(false)
    }
  }

  const handleSubmit = async (isPublished: boolean) => {
    setError("")
    setIsSaving(true)

    if (!formData.title || !formData.excerpt || !formData.content) {
      setError("Title, excerpt, dan content harus diisi")
      setIsSaving(false)
      return
    }

    try {
      const response = await fetch(`/api/blogs/${blogId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formData.title,
          slug: formData.slug,
          excerpt: formData.excerpt,
          content: formData.content,
          coverImage: formData.coverImage || null,
          tags: formData.tags,
          isPublished,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Gagal mengupdate blog")
        setIsSaving(false)
        return
      }

      router.push("/dashboard")
      router.refresh()
    } catch (err) {
      setError("Terjadi kesalahan. Silakan coba lagi.")
      setIsSaving(false)
    }
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <p className="text-muted-foreground">Loading blog...</p>
      </div>
    )
  }

  if (error && !formData.title) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <p className="text-secondary mb-4">{error}</p>
        <Link href="/dashboard">
          <Button variant="outline">Back to Dashboard</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <Link href="/dashboard" className="inline-flex items-center gap-2 hover:text-secondary">
          <ArrowLeft className="h-4 w-4" />
          <span className="font-bold">Back to Dashboard</span>
        </Link>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsPreview(!isPreview)}
          className="gap-2"
        >
          <Eye className="h-4 w-4" />
          {isPreview ? "Edit" : "Preview"}
        </Button>
      </div>

      <h1 className="text-5xl font-bold mb-8">Edit Blog</h1>

      {error && formData.title && (
        <div className="mb-6 p-4 border-2 border-secondary bg-background text-secondary">
          {error}
        </div>
      )}

      {!isPreview ? (
        <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  placeholder="Judul blog Anda"
                  value={formData.title}
                  onChange={handleTitleChange}
                  required
                  maxLength={100}
                />
                <p className="text-xs text-muted-foreground">
                  {formData.title.length}/100 karakter
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="slug">Slug</Label>
                <Input
                  id="slug"
                  placeholder="url-friendly-slug"
                  value={formData.slug}
                  onChange={(e) =>
                    setFormData({ ...formData, slug: e.target.value })
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="excerpt">Excerpt *</Label>
                <Textarea
                  id="excerpt"
                  placeholder="Ringkasan singkat blog Anda"
                  value={formData.excerpt}
                  onChange={(e) =>
                    setFormData({ ...formData, excerpt: e.target.value })
                  }
                  required
                  maxLength={200}
                  rows={3}
                />
                <p className="text-xs text-muted-foreground">
                  {formData.excerpt.length}/200 karakter
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="tags">Tags (opsional)</Label>
                <Input
                  id="tags"
                  placeholder="javascript, typescript, react (pisahkan dengan koma)"
                  value={formData.tags}
                  onChange={(e) =>
                    setFormData({ ...formData, tags: e.target.value })
                  }
                />
                <p className="text-xs text-muted-foreground">
                  Pisahkan tags dengan koma. Contoh: javascript, react, nextjs
                </p>
                {formData.tags && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {formData.tags.split(',').map((tag, index) => {
                      const trimmedTag = tag.trim();
                      if (!trimmedTag) return null;
                      return (
                        <div
                          key={index}
                          className="px-3 py-1 bg-blue-500 text-white text-xs font-bold border-2 border-black"
                          style={{ boxShadow: "2px 2px 0 black" }}
                        >
                          {trimmedTag}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="coverImage">Cover Image</Label>

                {/* File Upload Button */}
                <div className="flex gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="default"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="gap-2"
                  >
                    {isUploading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4" />
                        Upload Image
                      </>
                    )}
                  </Button>
                  <p className="text-xs text-muted-foreground self-center">
                    atau masukkan URL di bawah
                  </p>
                </div>

                {/* URL Input */}
                <Input
                  id="coverImage"
                  type="url"
                  placeholder="https://example.com/image.jpg"
                  value={formData.coverImage}
                  onChange={(e) =>
                    setFormData({ ...formData, coverImage: e.target.value })
                  }
                />

                {/* Image Preview */}
                {formData.coverImage && (
                  <div className="mt-2">
                    <p className="text-xs font-bold text-muted-foreground mb-2">PREVIEW:</p>
                    <div className="w-full h-48 border-2 border-black bg-muted overflow-hidden">
                      <img
                        src={formData.coverImage}
                        alt="Cover preview"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement
                          target.style.display = "none"
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Content</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="content">Content (Markdown) *</Label>
                <Textarea
                  id="content"
                  placeholder="Tulis konten blog Anda dengan Markdown..."
                  value={formData.content}
                  onChange={(e) =>
                    setFormData({ ...formData, content: e.target.value })
                  }
                  required
                  rows={20}
                  className="font-code"
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-4">
            {formData.isPublished ? (
              <>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleSubmit(false)}
                  disabled={isSaving}
                >
                  {isSaving ? "Saving..." : "Unpublish"}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => handleSubmit(true)}
                  disabled={isSaving}
                  className="gap-2"
                >
                  <Save className="h-4 w-4" />
                  {isSaving ? "Saving..." : "Update"}
                </Button>
              </>
            ) : (
              <>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleSubmit(false)}
                  disabled={isSaving}
                  className="gap-2"
                >
                  <Save className="h-4 w-4" />
                  {isSaving ? "Saving..." : "Save as Draft"}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => handleSubmit(true)}
                  disabled={isSaving}
                >
                  {isSaving ? "Publishing..." : "Publish"}
                </Button>
              </>
            )}
          </div>
        </form>
      ) : (
        <Card className="p-8">
          <h2 className="text-4xl font-bold mb-4">{formData.title || "Untitled"}</h2>
          <p className="text-lg text-muted-foreground mb-8">
            {formData.excerpt || "No excerpt"}
          </p>
          {formData.content ? (
            <MarkdownRenderer content={formData.content} />
          ) : (
            <p className="text-muted-foreground">No content</p>
          )}
        </Card>
      )}
    </div>
  )
}
