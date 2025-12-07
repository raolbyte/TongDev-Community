"use client"

import { useEffect, useState } from "react"
import { EventCard } from "@/components/event-card"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Calendar, Trophy, Users, Search, Sparkles } from "lucide-react"

interface Event {
  id: string
  slug: string
  title: string
  coverImage?: string
  eventDate: string
  deadline: string
  prize?: string
  authorId: string
  authorName: string
  authorUsername: string
  authorImage?: string
  views: number
  tags: string[]
}

export default function EventsPage() {
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([])
  const [pastEvents, setPastEvents] = useState<Event[]>([])
  const [allEvents, setAllEvents] = useState<Event[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("upcoming")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTag, setSelectedTag] = useState<string | null>(null)

  useEffect(() => {
    fetchAllEvents()
  }, [])

  useEffect(() => {
    fetchEvents()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab])

  const fetchAllEvents = async () => {
    try {
      const response = await fetch(`/api/events?limit=100`)
      const data = await response.json()
      setAllEvents(data.events || [])
    } catch (error) {
      console.error("Error fetching all events:", error)
    }
  }

  const fetchEvents = async () => {
    try {
      setIsLoading(true)
      const status = activeTab === "upcoming" ? "upcoming" : "past"
      const response = await fetch(`/api/events?status=${status}&limit=20`)
      const data = await response.json()

      if (activeTab === "upcoming") {
        setUpcomingEvents(data.events || [])
      } else {
        setPastEvents(data.events || [])
      }
    } catch (error) {
      console.error("Error fetching events:", error)
    } finally {
      setIsLoading(false)
    }
  }

  // Get all unique tags
  const allTags = Array.from(new Set(allEvents.flatMap(event => event.tags)))

  // Calculate stats
  const now = new Date()
  const stats = {
    total: allEvents.length,
    upcoming: allEvents.filter(e => new Date(e.deadline) > now).length,
    withPrize: allEvents.filter(e => e.prize).length,
  }

  // Filter events
  const filterEvents = (events: Event[]) => {
    return events.filter(event => {
      const matchSearch = event.title.toLowerCase().includes(searchQuery.toLowerCase())
      const matchTag = !selectedTag || event.tags.includes(selectedTag)
      return matchSearch && matchTag
    })
  }

  const renderEventsList = (events: Event[]) => {
    const filteredEvents = filterEvents(events)

    if (isLoading) {
      return (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground text-lg">Loading events...</p>
        </Card>
      )
    }

    if (filteredEvents.length === 0) {
      return (
        <Card className="p-12 text-center">
          <Calendar className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground text-lg mb-2">
            {searchQuery || selectedTag ? "Tidak ada event yang cocok dengan filter" :
             activeTab === "upcoming" ? "Belum ada event yang akan datang" : "Belum ada event yang telah berakhir"}
          </p>
          {(searchQuery || selectedTag) && (
            <p className="text-sm text-muted-foreground">
              Coba ubah pencarian atau filter Anda
            </p>
          )}
        </Card>
      )
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEvents.map((event) => (
          <EventCard
            key={event.id}
            slug={event.slug}
            title={event.title}
            coverImage={event.coverImage}
            eventDate={new Date(event.eventDate)}
            deadline={new Date(event.deadline)}
            prize={event.prize}
            author={{
              name: event.authorName,
              username: event.authorUsername,
              image: event.authorImage
            }}
            views={event.views}
            tags={event.tags}
          />
        ))}
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Hero Section */}
      <section className="relative text-center py-16 mb-12">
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

        <div className="inline-flex items-center gap-2 px-4 py-2 border-2 border-border bg-background mb-6" style={{
          boxShadow: "3px 3px 0 hsl(var(--border))"
        }}>
          <Sparkles className="h-4 w-4 text-secondary" />
          <span className="text-sm font-bold">EVENT TONGDEV</span>
        </div>

        <h1 className="text-5xl md:text-6xl font-bold mb-4 leading-tight">
          Event Komunitas<br />Developer
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Ikuti coding challenge, workshop, hackathon, dan event seru lainnya dari komunitas Tongdev.
          Asah skill, menangkan hadiah, dan bertemu dengan developer lainnya!
        </p>
      </section>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <Card className="p-6 bg-blue-500 text-white border-blue-600" style={{ boxShadow: "3px 3px 0 rgb(37,99,235)" }}>
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-bold text-blue-100">Total Events</p>
            <Calendar className="h-5 w-5 text-blue-100" />
          </div>
          <p className="text-4xl font-bold">{stats.total}</p>
        </Card>

        <Card className="p-6 bg-secondary text-secondary-foreground border-secondary" style={{ boxShadow: "3px 3px 0 rgb(153,27,27)" }}>
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-bold text-red-100">Upcoming</p>
            <Calendar className="h-5 w-5 text-red-100" />
          </div>
          <p className="text-4xl font-bold">{stats.upcoming}</p>
        </Card>

        <Card className="p-6 bg-blue-500 text-white border-blue-600" style={{ boxShadow: "3px 3px 0 rgb(37,99,235)" }}>
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-bold text-blue-100">Berhadiah</p>
            <Trophy className="h-5 w-5 text-blue-100" />
          </div>
          <p className="text-4xl font-bold">{stats.withPrize}</p>
        </Card>
      </div>

      {/* Search & Filter */}
      <Card className="p-6 mb-8">
        <div className="space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Cari event berdasarkan judul..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Tags Filter */}
          {allTags.length > 0 && (
            <div>
              <p className="text-sm font-bold mb-2 text-muted-foreground">Filter by Tag:</p>
              <div className="flex flex-wrap gap-2">
                <Badge
                  variant={selectedTag === null ? "default" : "outline"}
                  className="cursor-pointer"
                  onClick={() => setSelectedTag(null)}
                >
                  All
                </Badge>
                {allTags.map((tag) => (
                  <Badge
                    key={tag}
                    variant={selectedTag === tag ? "blue" : "outline"}
                    className="cursor-pointer"
                    onClick={() => setSelectedTag(tag)}
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Events Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full max-w-md grid-cols-2 mb-8 border-2 border-black" style={{ boxShadow: "3px 3px 0 black" }}>
          <TabsTrigger value="upcoming" className="font-bold">
            <Calendar className="h-4 w-4 mr-2" />
            Upcoming Events
          </TabsTrigger>
          <TabsTrigger value="past" className="font-bold">
            <Calendar className="h-4 w-4 mr-2" />
            Past Events
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming">
          {renderEventsList(upcomingEvents)}
        </TabsContent>

        <TabsContent value="past">
          {renderEventsList(pastEvents)}
        </TabsContent>
      </Tabs>
    </div>
  )
}
