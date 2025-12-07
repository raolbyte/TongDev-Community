"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { DeveloperCard } from "@/components/developer-card"
import { BlogCard } from "@/components/blog-card"
import { EventCard } from "@/components/event-card"
import Link from "next/link"
import {
  MessageCircle,
  Users,
  Sparkles,
  Award,
  BookOpen,
  TrendingUp,
  Heart,
  Lock,
  CheckCircle2,
  ArrowRight,
  Bot,
  Code,
  Cloud,
  Shield,
  Server,
  Settings
} from "lucide-react"

interface Developer {
  id: string
  username: string
  name: string
  bio?: string
  image?: string
  github?: string
  linkedin?: string
  twitter?: string
  instagram?: string
  totalBlogs: number
  totalViews: number
}

interface Stats {
  totalUsers: number
  totalBlogs: number
  totalViews: number
}

interface Blog {
  id: string
  slug: string
  title: string
  excerpt: string
  coverImage?: string
  authorId: string
  authorName: string
  authorUsername: string
  authorImage?: string
  views: number
  readingTime: number
  publishedAt: string
  tags: string[]
}

interface Event {
  id: string
  slug: string
  title: string
  coverImage?: string
  eventDate: string
  deadline: string
  prize?: string
  authorName: string
  authorUsername: string
  authorImage?: string
  views: number
  tags: string[]
}

export default function HomePage() {
  const [featuredDevelopers, setFeaturedDevelopers] = useState<Developer[]>([])
  const [latestBlogs, setLatestBlogs] = useState<Blog[]>([])
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([])
  const [stats, setStats] = useState<Stats>({ totalUsers: 0, totalBlogs: 0, totalViews: 0 })
  const [isLoading, setIsLoading] = useState(true)
  const [isBlogsLoading, setIsBlogsLoading] = useState(true)
  const [isEventsLoading, setIsEventsLoading] = useState(true)

  useEffect(() => {
    fetchDevelopers()
    fetchStats()
    fetchLatestBlogs()
    fetchUpcomingEvents()
  }, [])

  const fetchDevelopers = async () => {
    try {
      setIsLoading(true)
      const response = await fetch("/api/users/featured?limit=6")
      const data = await response.json()
      setFeaturedDevelopers(data.users || [])
    } catch (error) {
      console.error("Error fetching developers:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchStats = async () => {
    try {
      const response = await fetch("/api/stats")
      const data = await response.json()
      if (data.stats) {
        setStats(data.stats)
      }
    } catch (error) {
      console.error("Error fetching stats:", error)
    }
  }

  const fetchLatestBlogs = async () => {
    try {
      setIsBlogsLoading(true)
      const response = await fetch("/api/blogs?limit=6&sort=latest")
      const data = await response.json()
      setLatestBlogs(data.blogs || [])
    } catch (error) {
      console.error("Error fetching latest blogs:", error)
    } finally {
      setIsBlogsLoading(false)
    }
  }

  const fetchUpcomingEvents = async () => {
    try {
      setIsEventsLoading(true)
      const response = await fetch("/api/events?status=upcoming&limit=3")
      const data = await response.json()
      setUpcomingEvents(data.events || [])
    } catch (error) {
      console.error("Error fetching upcoming events:", error)
    } finally {
      setIsEventsLoading(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <section className="relative text-center py-20 mb-16">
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
          <span className="text-sm font-bold">KOMUNITAS DEVELOPER INDONESIA</span>
        </div>

        <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold mb-6 leading-tight">
          TONGKRONGAN<br />DEVELOPER
        </h1>
        <p className="text-xl md:text-2xl font-bold mb-4 max-w-3xl mx-auto">
          Tingkatkan Skill Programming Bersama Komunitas TongDev
        </p>
        <p className="text-lg text-muted-foreground mb-10 max-w-2xl mx-auto">
          Tempat developer Indonesia belajar, diskusi, dan kolaborasi. Dari junior sampai senior, semua welcome!
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href="https://chat.whatsapp.com/GCmAstx0XyLCPQNjaPe7qS?mode=wwt"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="default" size="lg" className="gap-2">
              <MessageCircle className="h-5 w-5" />
              Gabung Sekarang - Gratis!
            </Button>
          </a>
        </div>

        <div className="flex flex-wrap justify-center gap-8 mt-12 text-sm">
          <div className="text-center">
            <div className="text-3xl font-bold text-bold-color">
               800+
            </div>
            <div className="text-muted-foreground">Active Members</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-bold-color">
              {stats.totalBlogs > 0 ? (
                stats.totalBlogs >= 1000
                  ? `${(stats.totalBlogs / 1000).toFixed(1)}K+`
                  : `${stats.totalBlogs}+`
              ) : "—"}
            </div>
            <div className="text-muted-foreground">Blog Articles</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-bold-color">24/7</div>
            <div className="text-muted-foreground">Active Group</div>
          </div>
        </div>
      </section>

      <section className="mb-16">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">Tech Stack yang Dibahas</h2>
          <p className="text-lg text-muted-foreground">
            Teknologi yang sering didiskusikan di komunitas
          </p>
        </div>

        <div className="grid grid-cols-3 md:grid-cols-6 lg:grid-cols-9 gap-6 max-w-7xl mx-auto">
          <a href="https://react.dev" target="_blank" rel="noopener noreferrer" title="React" className="tech-icon tech-icon-react">
            <i className="devicon-react-original colored text-6xl"></i>
          </a>
          <a href="https://nextjs.org" target="_blank" rel="noopener noreferrer" title="Next.js" className="tech-icon tech-icon-next">
            <i className="devicon-nextjs-plain text-6xl"></i>
          </a>
          <a href="https://astro.build" target="_blank" rel="noopener noreferrer" title="Astro" className="tech-icon tech-icon-astro">
            <i className="devicon-astro-plain colored text-6xl"></i>
          </a>
          <a href="https://vuejs.org" target="_blank" rel="noopener noreferrer" title="Vue.js" className="tech-icon tech-icon-vue">
            <i className="devicon-vuejs-plain colored text-6xl"></i>
          </a>
          <a href="https://www.typescriptlang.org" target="_blank" rel="noopener noreferrer" title="TypeScript" className="tech-icon tech-icon-ts">
            <i className="devicon-typescript-plain colored text-6xl"></i>
          </a>
          <a href="https://tailwindcss.com" target="_blank" rel="noopener noreferrer" title="Tailwind CSS" className="tech-icon tech-icon-tailwind">
            <i className="devicon-tailwindcss-plain colored text-6xl"></i>
          </a>
          <a href="https://developer.mozilla.org/en-US/docs/Web/HTML" target="_blank" rel="noopener noreferrer" title="HTML/CSS" className="tech-icon tech-icon-html">
            <i className="devicon-html5-plain colored text-6xl"></i>
          </a>
          <a href="https://nodejs.org" target="_blank" rel="noopener noreferrer" title="Node.js" className="tech-icon tech-icon-node">
            <i className="devicon-nodejs-plain colored text-6xl"></i>
          </a>
          <a href="https://expressjs.com" target="_blank" rel="noopener noreferrer" title="Express.js" className="tech-icon tech-icon-express">
            <i className="devicon-express-original text-6xl"></i>
          </a>
          <a href="https://www.python.org" target="_blank" rel="noopener noreferrer" title="Python" className="tech-icon tech-icon-python">
            <i className="devicon-python-plain colored text-6xl"></i>
          </a>
          <a href="https://go.dev" target="_blank" rel="noopener noreferrer" title="Go" className="tech-icon tech-icon-go">
            <i className="devicon-go-original-wordmark colored text-6xl"></i>
          </a>
          <a href="https://www.php.net" target="_blank" rel="noopener noreferrer" title="PHP" className="tech-icon tech-icon-php">
            <i className="devicon-php-plain colored text-6xl"></i>
          </a>
          <a href="https://www.java.com" target="_blank" rel="noopener noreferrer" title="Java" className="tech-icon tech-icon-java">
            <i className="devicon-java-plain colored text-6xl"></i>
          </a>
          <a href="https://www.postgresql.org" target="_blank" rel="noopener noreferrer" title="PostgreSQL" className="tech-icon tech-icon-postgres">
            <i className="devicon-postgresql-plain colored text-6xl"></i>
          </a>
          <a href="https://www.mysql.com" target="_blank" rel="noopener noreferrer" title="MySQL" className="tech-icon tech-icon-mysql">
            <i className="devicon-mysql-plain colored text-6xl"></i>
          </a>
          <a href="https://www.mongodb.com" target="_blank" rel="noopener noreferrer" title="MongoDB" className="tech-icon tech-icon-mongo">
            <i className="devicon-mongodb-plain colored text-6xl"></i>
          </a>
          <a href="https://redis.io" target="_blank" rel="noopener noreferrer" title="Redis" className="tech-icon tech-icon-redis">
            <i className="devicon-redis-plain colored text-6xl"></i>
          </a>
          <a href="https://www.docker.com" target="_blank" rel="noopener noreferrer" title="Docker" className="tech-icon tech-icon-docker">
            <i className="devicon-docker-plain colored text-6xl"></i>
          </a>
          <a href="https://git-scm.com" target="_blank" rel="noopener noreferrer" title="Git" className="tech-icon tech-icon-git">
            <i className="devicon-git-plain colored text-6xl"></i>
          </a>
        </div>
      </section>

      <section className="mb-16">
        <Card className="border-2 border-border" style={{ boxShadow: "4px 4px 0 hsl(var(--border))" }}>
          <div className="bg-blue-500 p-6 border-b-2 border-black">
            <h2 className="text-3xl font-bold text-white text-center">Tentang Tongdev</h2>
          </div>
          <CardContent className="p-8">
            <div className="max-w-3xl mx-auto space-y-6">
              <p className="text-lg text-center">
                Tongdev adalah <strong>komunitas developer Indonesia</strong> yang fokus pada learning, sharing, dan networking.
              </p>

              <div className="grid md:grid-cols-2 gap-4 mt-8">
                <div className="p-4 border-2 border-border bg-muted">
                  <div className="flex items-start gap-3">
                    <MessageCircle className="h-6 w-6 text-secondary flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-bold mb-2">BERBAGI ILMU</h3>
                      <p className="text-sm text-muted-foreground">
                        Sharing knowledge, experience, dan insights melalui internal blog platform & diskusi WhatsApp
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-4 border-2 border-border bg-muted">
                  <div className="flex items-start gap-3">
                    <Heart className="h-6 w-6 text-secondary flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-bold mb-2">SALING SUPPORT</h3>
                      <p className="text-sm text-muted-foreground">
                        Help each other solve problems, review code, dan grow together sebagai developer
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-4 border-2 border-border bg-muted">
                  <div className="flex items-start gap-3">
                    <Users className="h-6 w-6 text-secondary flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-bold mb-2">NETWORKING</h3>
                      <p className="text-sm text-muted-foreground">
                        Kenalan dengan developer lain, bangun koneksi, dan kolaborasi dalam project
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-4 border-2 border-border bg-muted">
                  <div className="flex items-start gap-3">
                    <TrendingUp className="h-6 w-6 text-secondary flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-bold mb-2">TUMBUH BERSAMA</h3>
                      <p className="text-sm text-muted-foreground">
                        Dari junior sampai senior, semua belajar dan berkembang bareng dalam komunitas
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 p-4 border-2 border-secondary bg-background">
                <div className="flex items-start gap-3">
                  <Lock className="h-5 w-5 text-secondary flex-shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <strong className="text-secondary">Kenapa Private Community?</strong>
                    <p className="text-muted-foreground mt-1">
                      Karena kami percaya pada quality over quantity. Blog platform & konten eksklusif untuk member,
                      biar diskusi lebih genuine, honest, dan safe space untuk sharing (termasuk hal sensitif seperti salary, company culture, dll).
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="mb-16">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">Kenapa Harus Join Tongdev?</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Apa yang kamu dapat dari komunitas Tongdev
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="border-2 border-border" style={{ boxShadow: "3px 3px 0 hsl(var(--border))" }}>
            <div className="bg-blue-500 p-4 border-b-2 border-black">
              <MessageCircle className="h-8 w-8 text-white" />
            </div>
            <CardContent className="p-6">
              <h3 className="text-xl font-bold mb-3">Diskusi & Problem Solving</h3>
              <p className="text-muted-foreground text-sm mb-4">
                WhatsApp Group aktif 24/7 untuk diskusi teknikal, code review, dan bantuan real-time dari sesama member
              </p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary flex-shrink-0 mt-0.5" />
                  <span>Stuck coding? Tanya langsung</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary flex-shrink-0 mt-0.5" />
                  <span>Architecture advice & best practices</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary flex-shrink-0 mt-0.5" />
                  <span>Career & tech discussions</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-2 border-border" style={{ boxShadow: "3px 3px 0 hsl(var(--border))" }}>
            <div className="bg-blue-500 p-4 border-b-2 border-black">
              <Users className="h-8 w-8 text-white" />
            </div>
            <CardContent className="p-6">
              <h3 className="text-xl font-bold mb-3">Networking & Collaboration</h3>
              <p className="text-muted-foreground text-sm mb-4">
                Build real connections dengan sesama developer, bukan cuma follower count
              </p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary flex-shrink-0 mt-0.5" />
                  <span>Teman diskusi teknikal</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary flex-shrink-0 mt-0.5" />
                  <span>Partner untuk kolaborasi</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary flex-shrink-0 mt-0.5" />
                  <span>Info lowongan kerja dari member</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-2 border-border" style={{ boxShadow: "3px 3px 0 hsl(var(--border))" }}>
            <div className="bg-secondary p-4 border-b-2 border-black">
              <TrendingUp className="h-8 w-8 text-white" />
            </div>
            <CardContent className="p-6">
              <h3 className="text-xl font-bold mb-3">Personal Growth</h3>
              <p className="text-muted-foreground text-sm mb-4">
                Develop yourself dengan belajar dari peer experiences dan feedback
              </p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary flex-shrink-0 mt-0.5" />
                  <span>Learn from real experiences</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary flex-shrink-0 mt-0.5" />
                  <span>Nulis blog untuk portfolio</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary flex-shrink-0 mt-0.5" />
                  <span>Feedback dari sesama developer</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-2 border-border" style={{ boxShadow: "3px 3px 0 hsl(var(--border))" }}>
            <div className="bg-blue-500 p-4 border-b-2 border-black">
              <Sparkles className="h-8 w-8 text-white" />
            </div>
            <CardContent className="p-6">
              <h3 className="text-xl font-bold mb-3">Fun & Entertainment</h3>
              <p className="text-muted-foreground text-sm mb-4">
                Gak cuma diskusi serius, ada juga waktu santai dan ngobrol ringan
              </p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary flex-shrink-0 mt-0.5" />
                  <span>Memes & jokes developer</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary flex-shrink-0 mt-0.5" />
                  <span>Obrolan santai</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary flex-shrink-0 mt-0.5" />
                  <span>Ngobrol soal tech & startup</span>
                </li>
              </ul>
            </CardContent>
          </Card>

        </div>
      </section>

      <section className="mb-16">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">Apa yang Member Lakukan?</h2>
          <p className="text-lg text-muted-foreground">
            Daily activities di komunitas Tongdev
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="border-2 border-border" style={{ boxShadow: "3px 3px 0 hsl(var(--border))" }}>
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-blue-500 border-2 border-black flex items-center justify-center">
                  <MessageCircle className="h-6 w-6 text-white" />
                </div>
                <div>
                  <div className="font-bold">Diskusi Teknikal</div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                Tanya jawab seputar coding, architecture, debugging, dan best practices.
                Dari hal simple sampai yang complex, semua bisa didiskusikan.
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 border-border" style={{ boxShadow: "3px 3px 0 hsl(var(--border))" }}>
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-blue-500 border-2 border-black flex items-center justify-center">
                  <Users className="h-6 w-6 text-white" />
                </div>
                <div>
                  <div className="font-bold">Networking</div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                Kenalan sama developer lain, sharing info lowongan kerja,
                kolaborasi project, atau sekedar ngobrol santai soal tech.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="mb-16">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">Topik yang Sering Dibahas</h2>
          <p className="text-lg text-muted-foreground">
            Berbagai topik teknikal yang didiskusikan di komunitas
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="border-2 border-border hover:shadow-lg transition-shadow" style={{ boxShadow: "3px 3px 0 hsl(var(--border))" }}>
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 bg-blue-500 border-2 border-black flex items-center justify-center">
                  <Bot className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-bold">WhatsApp Bot</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Bikin bot WhatsApp dengan Baileys, WhatsApp Web API, automation, dan integrasi.
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 border-border hover:shadow-lg transition-shadow" style={{ boxShadow: "3px 3px 0 hsl(var(--border))" }}>
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 bg-secondary border-2 border-black flex items-center justify-center">
                  <Code className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-bold">API Development</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                REST API, GraphQL, authentication, rate limiting, dan best practices API design.
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 border-border hover:shadow-lg transition-shadow" style={{ boxShadow: "3px 3px 0 hsl(var(--border))" }}>
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 bg-blue-500 border-2 border-black flex items-center justify-center">
                  <Cloud className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-bold">Cloud & Deployment</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Deploy ke VPS, AWS, GCP, Vercel, hosting management, dan performance optimization.
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 border-border hover:shadow-lg transition-shadow" style={{ boxShadow: "3px 3px 0 hsl(var(--border))" }}>
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 bg-secondary border-2 border-black flex items-center justify-center">
                  <Shield className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-bold">Security</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Authentication, authorization, encryption, OWASP Top 10, dan secure coding practices.
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 border-border hover:shadow-lg transition-shadow" style={{ boxShadow: "3px 3px 0 hsl(var(--border))" }}>
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 bg-blue-500 border-2 border-black flex items-center justify-center">
                  <Server className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-bold">Backend Architecture</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Database design, microservices, caching, message queues, dan scalable architecture.
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 border-border hover:shadow-lg transition-shadow" style={{ boxShadow: "3px 3px 0 hsl(var(--border))" }}>
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 bg-secondary border-2 border-black flex items-center justify-center">
                  <Settings className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-bold">DevOps & Tools</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Docker, CI/CD, monitoring, Git workflow, automation, dan infrastructure as code.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="mb-16">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <h2 className="text-4xl font-bold">Admin Website</h2>
            <Award className="h-8 w-8 text-secondary" />
          </div>
          <p className="text-lg text-muted-foreground">
            Admin yang mengelola platform Tongdev
          </p>
        </div>

        {isLoading ? (
          <Card className="p-12 text-center">
            <p className="text-muted-foreground text-lg">Loading members...</p>
          </Card>
        ) : featuredDevelopers.length === 0 ? (
          <Card className="p-12 text-center">
            <p className="text-muted-foreground text-lg">
              Member akan muncul di sini
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredDevelopers.map((developer) => (
              <DeveloperCard
                key={developer.id}
                username={developer.username}
                name={developer.name}
                bio={developer.bio}
                image={developer.image}
                github={developer.github}
                linkedin={developer.linkedin}
                twitter={developer.twitter}
                instagram={developer.instagram}
                totalBlogs={developer.totalBlogs}
                totalViews={developer.totalViews}
              />
            ))}
          </div>
        )}
      </section>

      <section className="mb-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-4xl font-bold mb-2">Blog Terbaru Tongdev</h2>
            <p className="text-lg text-muted-foreground">
              Artikel dan tulisan terbaru dari komunitas
            </p>
          </div>
          <Link href="/blog">
            <Button variant="outline" className="gap-2">
              Lihat Semua
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {isBlogsLoading ? (
          <Card className="p-12 text-center">
            <p className="text-muted-foreground text-lg">Loading blogs...</p>
          </Card>
        ) : latestBlogs.length === 0 ? (
          <Card className="p-12 text-center">
            <p className="text-muted-foreground text-lg">
              Belum ada blog yang dipublikasikan
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {latestBlogs.map((blog) => (
              <BlogCard
                key={blog.id}
                slug={blog.slug}
                title={blog.title}
                excerpt={blog.excerpt}
                coverImage={blog.coverImage}
                author={{
                  name: blog.authorName,
                  username: blog.authorUsername,
                  image: blog.authorImage
                }}
                views={blog.views}
                readingTime={blog.readingTime}
                publishedAt={new Date(blog.publishedAt)}
                tags={blog.tags}
              />
            ))}
          </div>
        )}
      </section>

      <section className="mb-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-4xl font-bold mb-2">Event Mendatang</h2>
            <p className="text-lg text-muted-foreground">
              Coding challenge & event seru dari Tongdev
            </p>
          </div>
          <Link href="/events">
            <Button variant="outline" className="gap-2">
              Lihat Semua
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {isEventsLoading ? (
          <Card className="p-12 text-center">
            <p className="text-muted-foreground text-lg">Loading events...</p>
          </Card>
        ) : upcomingEvents.length === 0 ? (
          <Card className="p-12 text-center">
            <p className="text-muted-foreground text-lg">
              Belum ada event yang akan datang
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcomingEvents.map((event) => (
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
        )}
      </section>

      <section className="mb-16">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">Gimana Cara Join?</h2>
          <p className="text-lg text-muted-foreground">
            Prosesnya simpel banget!
          </p>
        </div>

        <div className="max-w-4xl mx-auto space-y-6">
          <Card className="border-2 border-border" style={{ boxShadow: "3px 3px 0 hsl(var(--border))" }}>
            <div className="bg-blue-500 p-4 border-b-2 border-black">
              <div className="flex items-center gap-3 text-white">
                <div className="w-10 h-10 border-2 border-white flex items-center justify-center font-bold text-xl">
                  1
                </div>
                <h3 className="text-xl font-bold">JOIN WHATSAPP GROUP</h3>
              </div>
            </div>
            <CardContent className="p-6">
              <p className="mb-4">
                Click link → Join → Introduce diri
              </p>
              <a
                href="https://chat.whatsapp.com/GCmAstx0XyLCPQNjaPe7qS?mode=wwt"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="default" className="gap-2">
                  <MessageCircle className="h-4 w-4" />
                  Join WhatsApp Group
                </Button>
              </a>
              <p className="text-sm text-muted-foreground mt-4">
                Itu aja! Gampang banget kan? Setelah join, perkenalkan diri kamu (nama, lokasi, background, tech stack).
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 border-border" style={{ boxShadow: "3px 3px 0 hsl(var(--border))" }}>
            <div className="bg-secondary p-4 border-b-2 border-black">
              <div className="flex items-center gap-3 text-white">
                <div className="w-10 h-10 border-2 border-white flex items-center justify-center font-bold text-xl">
                  2
                </div>
                <h3 className="text-xl font-bold">AKTIF DI WHATSAPP</h3>
              </div>
            </div>
            <CardContent className="p-6">
              <p className="mb-3">Join diskusi & contribute:</p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary flex-shrink-0 mt-0.5" />
                  <span>Tanya jawab teknikal</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary flex-shrink-0 mt-0.5" />
                  <span>Share experience & insights</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary flex-shrink-0 mt-0.5" />
                  <span>Help member lain yang butuh</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary flex-shrink-0 mt-0.5" />
                  <span>Kenalan sama member lain</span>
                </li>
              </ul>
              <p className="text-sm text-muted-foreground mt-4">
                Kita cari member yang genuine mau contribute, bukan cuma consume.
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 border-border" style={{ boxShadow: "3px 3px 0 hsl(var(--border))" }}>
            <div className="bg-secondary p-4 border-b-2 border-black">
              <div className="flex items-center gap-3 text-white">
                <div className="w-10 h-10 border-2 border-white flex items-center justify-center font-bold text-xl">
                  3
                </div>
                <h3 className="text-xl font-bold">GROW BARENG!</h3>
              </div>
            </div>
            <CardContent className="p-6">
              <p className="mb-3">Enjoy the community:</p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary flex-shrink-0 mt-0.5" />
                  <span>Keep contributing</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary flex-shrink-0 mt-0.5" />
                  <span>Build relationships</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary flex-shrink-0 mt-0.5" />
                  <span>Learn & share</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary flex-shrink-0 mt-0.5" />
                  <span>Have fun! 🎉</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 max-w-2xl mx-auto p-6 border-2 border-border bg-muted">
          <h4 className="font-bold mb-4">FAQ Singkat:</h4>
          <div className="space-y-3 text-sm">
            <div>
              <strong>Q: Ada interview/test?</strong>
              <p className="text-muted-foreground">Gak ada! Cuma perkenalan di group.</p>
            </div>
            <div>
              <strong>Q: Harus jago dulu?</strong>
              <p className="text-muted-foreground">Enggak! Junior developer & career switcher welcome.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="relative border-2 border-border bg-blue-500 p-12 overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 border-l-2 border-b-2 border-white opacity-20"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 border-r-2 border-t-2 border-white opacity-20"></div>

        <div className="relative text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 border-2 border-white bg-background mb-6">
            <span className="w-2 h-2 bg-secondary animate-pulse"></span>
            <span className="text-xs font-bold text-secondary">SIAP MULAI JOURNEY KAMU?</span>
          </div>

          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-white">
            {stats.totalUsers > 0 ? `Join ${stats.totalUsers}+ Developer` : "Join Komunitas Developer"}<br />yang Grow Bareng di Tongdev
          </h2>

          <p className="text-lg text-white/90 mb-8">
            Langkah pertama: Join WhatsApp Group. Kenalan, ngobrol, dan mulai kontribusi.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <a
              href="https://chat.whatsapp.com/GCmAstx0XyLCPQNjaPe7qS?mode=wwt"
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 border-2 border-black bg-white text-black font-bold text-base hover:bg-gray-100 transition-all inline-flex items-center justify-center gap-2"
              style={{ boxShadow: "4px 4px 0 black" }}
            >
              <MessageCircle className="h-5 w-5" />
              Gabung Sekarang
              <ArrowRight className="h-5 w-5" />
            </a>
            <a
              href="https://whatsapp.com/channel/0029Vb4YsaX5kg70O6Hjxr0f"
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 border-2 border-black bg-secondary text-white font-bold text-base hover:bg-secondary/80 transition-all inline-flex items-center justify-center gap-2"
              style={{ boxShadow: "4px 4px 0 black" }}
            >
              <Users className="h-5 w-5" />
              WhatsApp Channel
            </a>
          </div>

          <p className="text-sm text-white/80">
            (Channel = broadcast only, Group = diskusi aktif)
          </p>

          <div className="mt-8 pt-8 border-t-2 border-white/20">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-white">
              <div>
                <div className="text-2xl font-bold">✅</div>
                <div className="text-sm">Gratis selamanya</div>
              </div>
              <div>
                <div className="text-2xl font-bold">✅</div>
                <div className="text-sm">Komunitas supportif</div>
              </div>
              <div>
                <div className="text-2xl font-bold">✅</div>
                <div className="text-sm">Networking sesama dev</div>
              </div>
              <div>
                <div className="text-2xl font-bold">✅</div>
                <div className="text-sm">Internal blog</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
