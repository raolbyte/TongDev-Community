import Link from "next/link"
import { Badge } from "./ui/badge"
import { Eye, Calendar, Clock, Award } from "lucide-react"
import { Button } from "./ui/button"

interface EventCardProps {
  slug: string
  title: string
  coverImage?: string
  eventDate: Date
  deadline: Date
  prize?: string
  author: {
    name: string
    username: string
    image?: string
  }
  views: number
  tags?: string[]
}

export function EventCard({
  slug,
  title,
  coverImage,
  eventDate,
  deadline,
  prize,
  author,
  views,
  tags = [],
}: EventCardProps) {
  const now = new Date()
  const isUpcoming = deadline > now
  const timeLeft = deadline.getTime() - now.getTime()
  const daysLeft = Math.max(0, Math.floor(timeLeft / (1000 * 60 * 60 * 24)))
  const hoursLeft = Math.max(0, Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)))

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(date)
  }

  return (
    <Link href={`/events/${slug}`}>
      <div className="group border-2 border-border bg-card hover:border-secondary transition-all duration-200"
           style={{ boxShadow: "3px 3px 0 hsl(var(--border))" }}>
        {/* Cover Image */}
        {coverImage ? (
          <div className="relative aspect-video overflow-hidden border-b-2 border-border">
            <img
              src={coverImage}
              alt={title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            {prize && (
              <div className="absolute top-3 right-3">
                <Badge variant="red" className="gap-1 px-3 py-1">
                  <Award className="h-3 w-3" />
                  BERHADIAH
                </Badge>
              </div>
            )}
            {!isUpcoming && (
              <div className="absolute top-3 left-3">
                <Badge variant="outline" className="px-3 py-1">
                  Berakhir
                </Badge>
              </div>
            )}
          </div>
        ) : (
          <div className="aspect-video bg-muted flex items-center justify-center border-b-2 border-border">
            <Calendar className="h-12 w-12 text-muted-foreground" />
          </div>
        )}

        <div className="p-5">
          {/* Prize */}
          {prize && (
            <div className="mb-3 p-2 bg-secondary/10 border-l-4 border-secondary">
              <p className="text-sm font-bold text-secondary flex items-center gap-2">
                <Award className="h-4 w-4" />
                {prize}
              </p>
            </div>
          )}

          {/* Title */}
          <h3 className="font-bold text-xl mb-3 group-hover:text-secondary transition-colors line-clamp-2">
            {title}
          </h3>

          {/* Tags */}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {tags.slice(0, 3).map((tag) => (
                <Badge key={tag} variant="blue" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          )}

          {/* Event Date */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <Calendar className="h-4 w-4" />
            <span>{formatDate(eventDate)}</span>
          </div>

          {/* Deadline Countdown */}
          {isUpcoming && (
            <div className="flex items-center gap-2 text-sm font-medium mb-4">
              <Clock className="h-4 w-4 text-orange-500" />
              <span className="text-orange-500">
                {daysLeft > 0 ? `${daysLeft} hari ${hoursLeft} jam lagi` : `${hoursLeft} jam lagi`}
              </span>
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-border">
            <div className="flex items-center gap-2">
              {author.image ? (
                <img
                  src={author.image}
                  alt={author.name}
                  className="w-6 h-6 rounded-full border-2 border-border"
                />
              ) : (
                <div className="w-6 h-6 rounded-full bg-secondary border-2 border-border" />
              )}
              <span className="text-sm text-muted-foreground">{author.name}</span>
            </div>
            <div className="flex items-center gap-1 text-muted-foreground text-sm">
              <Eye className="h-4 w-4" />
              <span>{views}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  )
}
