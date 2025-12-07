"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { useState, useRef } from "react"
import { ArrowLeft, Save, Eye, EyeOff, Bold, Italic, Code, Link as LinkIcon, List, ListOrdered, Heading1, Heading2, Quote, Image as ImageIcon, Columns, Upload, Loader2, Calendar } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { MarkdownRenderer } from "@/components/markdown-renderer"

export default function CreateEventPage() {
  const router = useRouter()
  const { user } = useAuth()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    content: "",
    coverImage: "",
    eventDate: "",
    deadline: "",
    prize: "",
    whatsappLink: "",
    tags: "",
  })

  const [isPreview, setIsPreview] = useState(false)
  const [isSplitView, setIsSplitView] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState("")

  // Markdown formatting functions
  const insertMarkdown = (before: string, after: string = "") => {
    const textarea = document.getElementById("content") as HTMLTextAreaElement
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const selectedText = formData.content.substring(start, end)
    const newContent =
      formData.content.substring(0, start) +
      before +
      selectedText +
      after +
      formData.content.substring(end)

    setFormData({ ...formData, content: newContent })

    // Reset cursor position
    setTimeout(() => {
      textarea.focus()
      textarea.setSelectionRange(start + before.length, start + before.length + selectedText.length)
    }, 0)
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
    setIsLoading(true)

    if (!formData.title || !formData.content || !formData.eventDate || !formData.deadline) {
      setError("Title, content, tanggal mulai, dan tanggal berakhir harus diisi")
      setIsLoading(false)
      return
    }

    // Validate dates
    const eventDate = new Date(formData.eventDate)
    const deadline = new Date(formData.deadline)

    if (eventDate >= deadline) {
      setError("Tanggal mulai harus sebelum tanggal berakhir")
      setIsLoading(false)
      return
    }

    try {
      const response = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formData.title,
          slug: formData.slug,
          content: formData.content,
          coverImage: formData.coverImage || null,
          eventDate: formData.eventDate,
          deadline: formData.deadline,
          prize: formData.prize || null,
          whatsappLink: formData.whatsappLink || null,
          tags: formData.tags,
          isPublished,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Gagal membuat event")
        setIsLoading(false)
        return
      }

      router.push("/dashboard/events")
      router.refresh()
    } catch (err) {
      setError("Terjadi kesalahan. Silakan coba lagi.")
      setIsLoading(false)
    }
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    )
  }

  return (
    <div className={`container mx-auto px-4 py-12 ${isSplitView ? "max-w-7xl" : "max-w-5xl"}`}>
      <div className="flex justify-between items-center mb-8">
        <Link href="/dashboard/events" className="inline-flex items-center gap-2 hover:text-secondary">
          <ArrowLeft className="h-4 w-4" />
          <span className="font-bold">Back to Events Dashboard</span>
        </Link>
        <div className="flex gap-2">
          <Button
            variant={isSplitView ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setIsSplitView(!isSplitView)
              setIsPreview(false)
            }}
            className="gap-2"
          >
            <Columns className="h-4 w-4" />
            Split View
          </Button>
          <Button
            variant={isPreview && !isSplitView ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setIsPreview(!isPreview)
              setIsSplitView(false)
            }}
            className="gap-2"
          >
            {isPreview ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            {isPreview ? "Edit" : "Preview"}
          </Button>
        </div>
      </div>

      <h1 className="text-5xl font-bold mb-8">Create New Event</h1>

      {error && (
        <div className="mb-6 p-4 border-2 border-secondary bg-background text-secondary">
          {error}
        </div>
      )}

      {!isPreview && !isSplitView ? (
        <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
          <Card>
            <CardHeader className="bg-blue-500 text-white border-b-2 border-black">
              <CardTitle className="flex items-center gap-2">
                <div className="w-2 h-2 bg-white"></div>
                Basic Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Event Title *</Label>
                <Input
                  id="title"
                  placeholder="Hackathon Tongdev 2025"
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
                  placeholder="hackathon-tongdev-2025"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="eventDate">Tanggal Mulai Event *</Label>
                  <Input
                    id="eventDate"
                    type="datetime-local"
                    value={formData.eventDate}
                    onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="deadline">Tanggal Berakhir Event *</Label>
                  <Input
                    id="deadline"
                    type="datetime-local"
                    value={formData.deadline}
                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="prize">Hadiah (opsional)</Label>
                <Input
                  id="prize"
                  placeholder="Rp 10.000.000"
                  value={formData.prize}
                  onChange={(e) => setFormData({ ...formData, prize: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="whatsappLink">WhatsApp Group Link (opsional)</Label>
                <Input
                  id="whatsappLink"
                  placeholder="https://chat.whatsapp.com/..."
                  value={formData.whatsappLink}
                  onChange={(e) => setFormData({ ...formData, whatsappLink: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="coverImage">Cover Image</Label>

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

                <Input
                  id="coverImage"
                  type="url"
                  placeholder="https://example.com/image.jpg"
                  value={formData.coverImage}
                  onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                />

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
            <CardHeader className="bg-blue-500 text-white border-b-2 border-black">
              <CardTitle className="flex items-center gap-2">
                <div className="w-2 h-2 bg-white"></div>
                Tags
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="space-y-2">
                <Label htmlFor="tags">Tags (opsional)</Label>
                <Input
                  id="tags"
                  placeholder="hackathon, coding, competition (pisahkan dengan koma)"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                />
                <p className="text-xs text-muted-foreground">
                  Pisahkan tags dengan koma. Contoh: hackathon, coding, competition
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
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="bg-secondary text-white border-b-2 border-black">
              <CardTitle className="flex items-center gap-2">
                <div className="w-2 h-2 bg-white"></div>
                Content
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="content">Deskripsi Event (Markdown) *</Label>

                <div className="flex flex-wrap gap-1 p-2 border-2 border-black bg-muted">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => insertMarkdown("**", "**")}
                    title="Bold"
                  >
                    <Bold className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => insertMarkdown("*", "*")}
                    title="Italic"
                  >
                    <Italic className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => insertMarkdown("`", "`")}
                    title="Code"
                  >
                    <Code className="h-4 w-4" />
                  </Button>
                  <div className="w-px h-8 bg-black"></div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => insertMarkdown("# ", "")}
                    title="Heading 1"
                  >
                    <Heading1 className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => insertMarkdown("## ", "")}
                    title="Heading 2"
                  >
                    <Heading2 className="h-4 w-4" />
                  </Button>
                  <div className="w-px h-8 bg-black"></div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => insertMarkdown("[", "](url)")}
                    title="Link"
                  >
                    <LinkIcon className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => insertMarkdown("![alt](", ")")}
                    title="Image"
                  >
                    <ImageIcon className="h-4 w-4" />
                  </Button>
                  <div className="w-px h-8 bg-black"></div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => insertMarkdown("- ", "")}
                    title="Bullet List"
                  >
                    <List className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => insertMarkdown("1. ", "")}
                    title="Numbered List"
                  >
                    <ListOrdered className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => insertMarkdown("> ", "")}
                    title="Quote"
                  >
                    <Quote className="h-4 w-4" />
                  </Button>
                </div>

                <Textarea
                  id="content"
                  placeholder="Tulis deskripsi event di sini (mendukung markdown)..."
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  required
                  rows={20}
                  className="font-code"
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleSubmit(false)}
              disabled={isLoading}
              className="gap-2"
            >
              <Save className="h-4 w-4" />
              {isLoading ? "Saving..." : "Save as Draft"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => handleSubmit(true)}
              disabled={isLoading}
            >
              {isLoading ? "Publishing..." : "Publish Event"}
            </Button>
          </div>
        </form>
      ) : isSplitView ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <Card>
              <CardHeader className="bg-blue-500 text-white border-b-2 border-black">
                <CardTitle className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-white"></div>
                  Editor
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="split-content">Deskripsi Event (Markdown) *</Label>

                  <div className="flex flex-wrap gap-1 p-2 border-2 border-black bg-muted">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => insertMarkdown("**", "**")}
                      title="Bold"
                    >
                      <Bold className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => insertMarkdown("*", "*")}
                      title="Italic"
                    >
                      <Italic className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => insertMarkdown("`", "`")}
                      title="Code"
                    >
                      <Code className="h-4 w-4" />
                    </Button>
                    <div className="w-px h-8 bg-black"></div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => insertMarkdown("# ", "")}
                      title="Heading 1"
                    >
                      <Heading1 className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => insertMarkdown("## ", "")}
                      title="Heading 2"
                    >
                      <Heading2 className="h-4 w-4" />
                    </Button>
                    <div className="w-px h-8 bg-black"></div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => insertMarkdown("[", "](url)")}
                      title="Link"
                    >
                      <LinkIcon className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => insertMarkdown("![alt](", ")")}
                      title="Image"
                    >
                      <ImageIcon className="h-4 w-4" />
                    </Button>
                    <div className="w-px h-8 bg-black"></div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => insertMarkdown("- ", "")}
                      title="Bullet List"
                    >
                      <List className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => insertMarkdown("1. ", "")}
                      title="Numbered List"
                    >
                      <ListOrdered className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => insertMarkdown("> ", "")}
                      title="Quote"
                    >
                      <Quote className="h-4 w-4" />
                    </Button>
                  </div>

                  <Textarea
                    id="content"
                    placeholder="Tulis deskripsi event di sini (mendukung markdown)..."
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    required
                    rows={25}
                    className="font-code"
                  />
                </div>
              </CardContent>
            </Card>

            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleSubmit(false)}
                disabled={isLoading}
                className="gap-2"
              >
                <Save className="h-4 w-4" />
                {isLoading ? "Saving..." : "Save as Draft"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => handleSubmit(true)}
                disabled={isLoading}
              >
                {isLoading ? "Publishing..." : "Publish Event"}
              </Button>
            </div>
          </div>

          <div className="lg:sticky lg:top-4 lg:self-start">
            <Card>
              <CardHeader className="bg-secondary text-white border-b-2 border-black">
                <CardTitle className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-white"></div>
                  Live Preview
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8">
                <h2 className="text-4xl font-bold mb-4 text-bold-color">{formData.title || "Untitled Event"}</h2>
                <div className="flex flex-wrap gap-3 mb-6">
                  {formData.prize && (
                    <div className="px-3 py-1 bg-secondary text-white text-xs font-bold border-2 border-black" style={{ boxShadow: "2px 2px 0 black" }}>
                      🏆 {formData.prize}
                    </div>
                  )}
                  {formData.eventDate && (
                    <div className="px-3 py-1 bg-blue-500 text-white text-xs font-bold border-2 border-black" style={{ boxShadow: "2px 2px 0 black" }}>
                      📅 Mulai: {new Date(formData.eventDate).toLocaleDateString('id-ID')}
                    </div>
                  )}
                  {formData.deadline && (
                    <div className="px-3 py-1 bg-secondary text-white text-xs font-bold border-2 border-black" style={{ boxShadow: "2px 2px 0 black" }}>
                      🏁 Berakhir: {new Date(formData.deadline).toLocaleDateString('id-ID')}
                    </div>
                  )}
                </div>
                {formData.content ? (
                  <MarkdownRenderer content={formData.content} />
                ) : (
                  <p className="text-muted-foreground">No content</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        <Card className="p-8">
          <h2 className="text-4xl font-bold mb-4 text-bold-color">{formData.title || "Untitled Event"}</h2>
          <div className="flex flex-wrap gap-3 mb-6">
            {formData.prize && (
              <div className="px-3 py-1 bg-secondary text-white text-xs font-bold border-2 border-black" style={{ boxShadow: "2px 2px 0 black" }}>
                🏆 {formData.prize}
              </div>
            )}
            {formData.eventDate && (
              <div className="px-3 py-1 bg-blue-500 text-white text-xs font-bold border-2 border-black" style={{ boxShadow: "2px 2px 0 black" }}>
                📅 Mulai: {new Date(formData.eventDate).toLocaleDateString('id-ID')}
              </div>
            )}
            {formData.deadline && (
              <div className="px-3 py-1 bg-secondary text-white text-xs font-bold border-2 border-black" style={{ boxShadow: "2px 2px 0 black" }}>
                🏁 Berakhir: {new Date(formData.deadline).toLocaleDateString('id-ID')}
              </div>
            )}
          </div>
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
