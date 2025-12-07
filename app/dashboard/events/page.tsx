"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { PlusCircle, Eye, Calendar, Edit, Trash2, Award } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { useEffect, useState } from "react"
import { formatDate } from "@/lib/utils"

interface Event {
  id: string
  slug: string
  title: string
  eventDate: string
  deadline: string
  prize?: string
  views: number
  isPublished: boolean
  publishedAt: string | null
  createdAt: string
}

export default function EventsDashboardPage() {
  const router = useRouter()
  const { user, isLoading: authLoading } = useAuth()
  const [events, setEvents] = useState<Event[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter] = useState<"all" | "upcoming" | "past">("all")
  const [checkingAuth, setCheckingAuth] = useState(true)

  useEffect(() => {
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
      fetchEvents()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  const fetchEvents = async () => {
    try {
      const response = await fetch(`/api/events?authorId=${user?.userId}`)
      const data = await response.json()
      setEvents(data.events || [])
    } catch (error) {
      console.error("Failed to fetch events:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (eventId: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus event ini?")) {
      return
    }

    try {
      const response = await fetch(`/api/events/${eventId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        setEvents(events.filter((event) => event.id !== eventId))
      } else {
        const data = await response.json()
        alert(data.error || "Gagal menghapus event")
      }
    } catch (error) {
      console.error("Failed to delete event:", error)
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

  const now = new Date()
  const upcomingEvents = events.filter(e => new Date(e.deadline) > now)
  const pastEvents = events.filter(e => new Date(e.deadline) <= now)

  const filteredEvents =
    filter === "upcoming" ? upcomingEvents :
    filter === "past" ? pastEvents :
    events

  const stats = {
    totalEvents: events.length,
    totalViews: events.reduce((sum, event) => sum + event.views, 0),
    upcomingEvents: upcomingEvents.length,
    pastEvents: pastEvents.length,
  }

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-12">
        <div>
          <h1 className="text-5xl font-bold mb-2">Event Management</h1>
          <p className="text-xl text-muted-foreground">
            Kelola event dan lihat statistik
          </p>
        </div>
        <Link href="/dashboard/events/new">
          <Button variant="secondary" size="lg" className="gap-2">
            <PlusCircle className="h-5 w-5" />
            Create New Event
          </Button>
        </Link>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-muted-foreground font-bold">Total Events</p>
            <Calendar className="h-5 w-5 text-muted-foreground" />
          </div>
          <p className="text-4xl font-bold text-bold-color">{stats.totalEvents}</p>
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
            <p className="text-sm text-muted-foreground font-bold">Upcoming</p>
            <Calendar className="h-5 w-5 text-green-600" />
          </div>
          <p className="text-4xl font-bold text-bold-color">{stats.upcomingEvents}</p>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-muted-foreground font-bold">Past Events</p>
            <Calendar className="h-5 w-5 text-muted-foreground" />
          </div>
          <p className="text-4xl font-bold text-bold-color">{stats.pastEvents}</p>
        </Card>
      </div>

      {/* Events Table */}
      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold">Your Events</h2>
          <div className="flex gap-2">
            <Button
              variant={filter === "all" ? "default" : "ghost"}
              size="sm"
              onClick={() => setFilter("all")}
            >
              All
            </Button>
            <Button
              variant={filter === "upcoming" ? "default" : "ghost"}
              size="sm"
              onClick={() => setFilter("upcoming")}
            >
              Upcoming
            </Button>
            <Button
              variant={filter === "past" ? "default" : "ghost"}
              size="sm"
              onClick={() => setFilter("past")}
            >
              Past
            </Button>
          </div>
        </div>

        {isLoading ? (
          <Card className="p-12 text-center">
            <p className="text-muted-foreground">Loading events...</p>
          </Card>
        ) : filteredEvents.length === 0 ? (
          <Card className="p-12 text-center">
            <Calendar className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground text-lg mb-4">
              {filter === "all"
                ? "Belum ada event. Buat event pertama Anda!"
                : `Belum ada event ${filter}.`}
            </p>
            <Link href="/dashboard/events/new">
              <Button variant="secondary">
                <PlusCircle className="h-5 w-5 mr-2" />
                Create Your First Event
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
                    <th className="p-4 font-bold">Prize</th>
                    <th className="p-4 font-bold">Deadline</th>
                    <th className="p-4 font-bold">Status</th>
                    <th className="p-4 font-bold">Views</th>
                    <th className="p-4 font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEvents.map((event) => {
                    const isUpcoming = new Date(event.deadline) > now
                    return (
                      <tr key={event.id} className="border-b border-border">
                        <td className="p-4">
                          <Link
                            href={`/events/${event.slug}`}
                            className="font-bold hover:text-secondary"
                          >
                            {event.title}
                          </Link>
                        </td>
                        <td className="p-4">
                          {event.prize ? (
                            <div className="flex items-center gap-1 text-sm">
                              <Award className="h-4 w-4 text-secondary" />
                              <span className="font-medium">{event.prize}</span>
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-sm">-</span>
                          )}
                        </td>
                        <td className="p-4 text-sm text-muted-foreground">
                          {formatDate(new Date(event.deadline))}
                        </td>
                        <td className="p-4">
                          <Badge variant={isUpcoming ? "blue" : "outline"}>
                            {isUpcoming ? "Upcoming" : "Past"}
                          </Badge>
                        </td>
                        <td className="p-4 text-muted-foreground">{event.views}</td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <Link href={`/dashboard/events/${event.id}/edit`}>
                              <Button variant="ghost" size="icon">
                                <Edit className="h-4 w-4" />
                              </Button>
                            </Link>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(event.id)}
                            >
                              <Trash2 className="h-4 w-4 text-secondary" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
