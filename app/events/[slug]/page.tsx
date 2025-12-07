"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock, Award, Eye, MessageCircle } from "lucide-react"
import ReactMarkdown from "react-markdown"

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
  views: number
  authorName: string
  authorUsername: string
  authorImage?: string
  tags: string[]
}

export default function EventDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [event, setEvent] = useState<Event | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 })

  useEffect(() => {
    fetchEvent()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.slug])

  useEffect(() => {
    if (!event) return

    const updateCountdown = () => {
      const now = new Date().getTime()
      const deadline = new Date(event.deadline).getTime()
      const distance = deadline - now

      if (distance < 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 })
        return
      }

      setTimeLeft({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000)
      })
    }

    updateCountdown()
    const interval = setInterval(updateCountdown, 1000)

    return () => clearInterval(interval)
  }, [event])

  const fetchEvent = async () => {
    try {
      setIsLoading(true)
      const response = await fetch(`/api/events/slug/${params.slug}`)

      if (!response.ok) {
        router.push("/events")
        return
      }

      const data = await response.json()
      setEvent(data.event)
    } catch (error) {
      console.error("Error fetching event:", error)
      router.push("/events")
    } finally {
      setIsLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(dateString))
  }

  const isDeadlinePassed = event && new Date(event.deadline) < new Date()

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Card className="p-12 text-center">
          <p className="text-muted-foreground text-lg">Loading event...</p>
        </Card>
      </div>
    )
  }

  if (!event) {
    return null
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      {/* Cover Image */}
      {event.coverImage && (
        <div className="relative aspect-video mb-8 overflow-hidden border-2 border-border"
             style={{ boxShadow: "4px 4px 0 hsl(var(--border))" }}>
          <img
            src={event.coverImage}
            alt={event.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Title & Tags */}
      <div className="mb-6">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">{event.title}</h1>
        {event.tags && event.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {event.tags.map((tag) => (
              <Badge key={tag} variant="blue">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </div>

      {/* Prize Box */}
      {event.prize && (
        <Card className="border-2 border-secondary mb-6" style={{ boxShadow: "3px 3px 0 hsl(var(--secondary))" }}>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Award className="h-8 w-8 text-secondary" />
              <div>
                <p className="text-sm text-muted-foreground mb-1">Hadiah</p>
                <p className="text-2xl font-bold text-secondary">{event.prize}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Countdown Timer */}
      {!isDeadlinePassed && (
        <Card className="border-2 border-orange-500 mb-6" style={{ boxShadow: "3px 3px 0 hsl(16 100% 50%)" }}>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="h-5 w-5 text-orange-500" />
              <p className="font-bold text-orange-500">Event berakhir dalam:</p>
            </div>
            <div className="grid grid-cols-4 gap-4">
              {[
                { label: "Hari", value: timeLeft.days },
                { label: "Jam", value: timeLeft.hours },
                { label: "Menit", value: timeLeft.minutes },
                { label: "Detik", value: timeLeft.seconds }
              ].map(({ label, value }) => (
                <div key={label} className="text-center">
                  <div className="text-3xl font-bold text-orange-500">{value}</div>
                  <div className="text-sm text-muted-foreground">{label}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {isDeadlinePassed && (
        <Card className="border-2 border-muted mb-6">
          <CardContent className="p-6 text-center">
            <p className="text-muted-foreground font-medium">Event ini telah berakhir</p>
          </CardContent>
        </Card>
      )}

      {/* Event Info */}
      <Card className="border-2 border-border mb-6" style={{ boxShadow: "3px 3px 0 hsl(var(--border))" }}>
        <CardContent className="p-6 space-y-4">
          <div className="flex items-start gap-3">
            <Calendar className="h-5 w-5 text-secondary mt-1" />
            <div>
              <p className="text-sm text-muted-foreground mb-1">Tanggal Mulai</p>
              <p className="font-medium">{formatDate(event.eventDate)}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Clock className="h-5 w-5 text-secondary mt-1" />
            <div>
              <p className="text-sm text-muted-foreground mb-1">Tanggal Berakhir</p>
              <p className="font-medium">{formatDate(event.deadline)}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Eye className="h-5 w-5 text-secondary mt-1" />
            <div>
              <p className="text-sm text-muted-foreground mb-1">Views</p>
              <p className="font-medium">{event.views}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* WhatsApp Button */}
      {event.whatsappLink && !isDeadlinePassed && (
        <div className="mb-8">
          <a href={event.whatsappLink} target="_blank" rel="noopener noreferrer">
            <Button size="lg" className="w-full bg-green-600 hover:bg-green-700 text-white gap-2 h-14 text-lg">
              <MessageCircle className="h-6 w-6" />
              Join via WhatsApp Group
            </Button>
          </a>
        </div>
      )}

      {/* Content */}
      <Card className="border-2 border-border" style={{ boxShadow: "3px 3px 0 hsl(var(--border))" }}>
        <CardContent className="p-8">
          <div className="prose prose-slate dark:prose-invert max-w-none">
            <ReactMarkdown>{event.content}</ReactMarkdown>
          </div>
        </CardContent>
      </Card>

      {/* Author */}
      <Card className="border-2 border-border mt-8" style={{ boxShadow: "3px 3px 0 hsl(var(--border))" }}>
        <CardContent className="p-6">
          <p className="text-sm text-muted-foreground mb-3">Diselenggarakan oleh</p>
          <div className="flex items-center gap-3">
            {event.authorImage ? (
              <img
                src={event.authorImage}
                alt={event.authorName}
                className="w-12 h-12 rounded-full border-2 border-border"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-secondary border-2 border-border" />
            )}
            <div>
              <p className="font-bold">{event.authorName}</p>
              <p className="text-sm text-muted-foreground">@{event.authorUsername}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
