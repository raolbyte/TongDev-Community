"use client"

import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { useState, useRef, useEffect } from "react"
import { ArrowLeft, Save, Eye, EyeOff, Upload, Loader2, Calendar } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { MarkdownRenderer } from "@/components/markdown-renderer"

interface Event {
  id: string
  slug: string
  title: string
  content: string
  coverImage?: string
  eventDate: string
  deadline: string
  prize?: string
  whatsappLink?: string
  tags: string[]
  isPublished: boolean
}

export default function EditEventPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [event, setEvent] = useState<Event | null>(null)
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
  const [isLoading, setIsLoading] = useState(false)
  const [isFetching, setIsFetching] = useState(true)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    fetchEvent()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const fetchEvent = async () => {
    try {
      const response = await fetch(`/api/events/${params.id}`)
      if (!response.ok) {
        router.push("/dashboard/events")
        return
      }

      const data = await response.json()
      const eventData = data.event

      setEvent(eventData)
      setFormData({
        title: eventData.title,
        slug: eventData.slug,
        content: eventData.content,
        coverImage: eventData.coverImage || "",
        eventDate: new Date(eventData.eventDate).toISOString().slice(0, 16),
        deadline: new Date(eventData.deadline).toISOString().slice(0, 16),
        prize: eventData.prize || "",
        whatsappLink: eventData.whatsappLink || "",
        tags: eventData.tags.join(", "),
      })
    } catch (error) {
      console.error("Failed to fetch event:", error)
      router.push("/dashboard/events")
    } finally {
      setIsFetching(false)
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
    setIsLoading(true)

    if (!formData.title || !formData.content || !formData.eventDate || !formData.deadline) {
      setError("Title, content, event date, dan deadline harus diisi")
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
      const response = await fetch(`/api/events/${params.id}`, {
        method: "PUT",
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
        setError(data.error || "Gagal mengupdate event")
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

  if (!user || isFetching) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/events">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-4xl font-bold">Edit Event</h1>
            <p className="text-muted-foreground">Edit event yang sudah ada</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsPreview(!isPreview)}
          className="gap-2"
        >
          {isPreview ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          {isPreview ? "Hide Preview" : "Show Preview"}
        </Button>
      </div>

      {error && (
        <Card className="mb-6 border-secondary">
          <CardContent className="p-4">
            <p className="text-secondary font-medium">{error}</p>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <div className={isPreview ? "hidden lg:block" : ""}>
          <Card>
            <CardHeader>
              <CardTitle>Event Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="title">Event Title *</Label>
                <Input
                  id="title"
                  placeholder="Hackathon Tongdev 2025"
                  value={formData.title}
                  onChange={handleTitleChange}
                  required
                />
              </div>

              {/* Slug */}
              <div className="space-y-2">
                <Label htmlFor="slug">Slug (URL)</Label>
                <Input
                  id="slug"
                  placeholder="hackathon-tongdev-2025"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                />
                <p className="text-xs text-muted-foreground">
                  URL: /events/{formData.slug || "slug"}
                </p>
              </div>

              {/* Event Date & Deadline */}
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

              {/* Prize */}
              <div className="space-y-2">
                <Label htmlFor="prize">Hadiah (opsional)</Label>
                <Input
                  id="prize"
                  placeholder="Rp 10.000.000"
                  value={formData.prize}
                  onChange={(e) => setFormData({ ...formData, prize: e.target.value })}
                />
              </div>

              {/* WhatsApp Link */}
              <div className="space-y-2">
                <Label htmlFor="whatsappLink">WhatsApp Group Link (opsional)</Label>
                <Input
                  id="whatsappLink"
                  placeholder="https://chat.whatsapp.com/..."
                  value={formData.whatsappLink}
                  onChange={(e) => setFormData({ ...formData, whatsappLink: e.target.value })}
                />
              </div>

              {/* Cover Image */}
              <div className="space-y-2">
                <Label htmlFor="coverImage">Cover Image</Label>
                <div className="flex gap-2">
                  <Input
                    id="coverImage"
                    placeholder="https://example.com/image.jpg"
                    value={formData.coverImage}
                    onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                  >
                    {isUploading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4" />
                    )}
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>
                {formData.coverImage && (
                  <img
                    src={formData.coverImage}
                    alt="Cover preview"
                    className="w-full aspect-video object-cover border-2 border-border mt-2"
                  />
                )}
              </div>

              {/* Tags */}
              <div className="space-y-2">
                <Label htmlFor="tags">Tags (pisahkan dengan koma)</Label>
                <Input
                  id="tags"
                  placeholder="hackathon, coding, competition"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                />
              </div>

              {/* Content */}
              <div className="space-y-2">
                <Label htmlFor="content">Deskripsi Event (Markdown) *</Label>
                <Textarea
                  id="content"
                  placeholder="Tulis deskripsi event di sini (mendukung markdown)..."
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  rows={15}
                  required
                />
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-3 mt-6">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => handleSubmit(false)}
              disabled={isLoading}
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
              Save as Draft
            </Button>
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => handleSubmit(true)}
              disabled={isLoading}
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Calendar className="h-4 w-4 mr-2" />}
              Update & Publish
            </Button>
          </div>
        </div>

        {/* Preview */}
        {isPreview && (
          <div className="lg:sticky lg:top-4 lg:h-fit">
            <Card>
              <CardHeader>
                <CardTitle>Preview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {formData.coverImage && (
                  <img
                    src={formData.coverImage}
                    alt="Cover preview"
                    className="w-full aspect-video object-cover border-2 border-border"
                  />
                )}
                <div>
                  <h2 className="text-3xl font-bold mb-2">{formData.title || "Event Title"}</h2>
                  {formData.prize && (
                    <div className="p-3 bg-secondary/10 border-l-4 border-secondary mb-4">
                      <p className="text-sm font-bold text-secondary">
                        Hadiah: {formData.prize}
                      </p>
                    </div>
                  )}
                  {formData.eventDate && (
                    <p className="text-sm text-muted-foreground mb-2">
                      📅 Mulai: {new Date(formData.eventDate).toLocaleString('id-ID')}
                    </p>
                  )}
                  {formData.deadline && (
                    <p className="text-sm text-muted-foreground mb-4">
                      🏁 Berakhir: {new Date(formData.deadline).toLocaleString('id-ID')}
                    </p>
                  )}
                </div>
                <div className="prose prose-sm max-w-none">
                  <MarkdownRenderer content={formData.content || "*Tulis konten untuk melihat preview...*"} />
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
