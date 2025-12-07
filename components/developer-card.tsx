import Link from "next/link"
import Image from "next/image"
import { Github, Linkedin, Twitter, Instagram, Award, Eye, BookOpen } from "lucide-react"
import { Button } from "./ui/button"
import { Badge } from "./ui/badge"

interface DeveloperCardProps {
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

export function DeveloperCard({
  username,
  name,
  bio,
  image,
  github,
  linkedin,
  twitter,
  instagram,
  totalBlogs,
  totalViews,
}: DeveloperCardProps) {
  const hasSocialLinks = github || linkedin || twitter || instagram

  return (
    <article className="developer-card group">
      <div className="flex flex-col">
        {/* Header with Badge */}
        <div className="flex items-start justify-between mb-4">
          {/* Profile Image */}
          <div className="w-20 h-20 border-2 border-black bg-muted flex-shrink-0 group-hover:border-blue-500 transition-colors overflow-hidden">
            <img
              src={image || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=1F72B6&color=fff&bold=true&size=128`}
              alt={name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Featured Badge if high stats */}
          {(totalBlogs >= 5 || totalViews >= 100) && (
            <Badge variant="blue" className="gap-1">
              <Award className="h-3 w-3" />
              Active
            </Badge>
          )}
        </div>

        {/* Name & Username */}
        <Link href={`/${username}`} className="hover:text-blue-500 transition-colors mb-1">
          <h3 className="text-xl font-bold text-bold-color group-hover:text-blue-500 transition-colors">{name}</h3>
        </Link>
        <p className="text-sm text-muted-foreground mb-3">@{username}</p>

        {/* Bio */}
        {bio ? (
          <p className="text-sm text-muted-foreground mb-4 line-clamp-3 min-h-[60px]">
            {bio}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground mb-4 italic min-h-[60px]">
            No bio available
          </p>
        )}

        {/* Stats Grid - More Prominent */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-blue-500 text-white p-3 border-2 border-black" style={{ boxShadow: "3px 3px 0 black" }}>
            <div className="flex items-center gap-2 mb-1">
              <BookOpen className="h-4 w-4" />
              <p className="text-xs font-bold">BLOGS</p>
            </div>
            <p className="text-2xl font-bold">{totalBlogs}</p>
          </div>
          <div className="bg-secondary text-white p-3 border-2 border-black" style={{ boxShadow: "3px 3px 0 black" }}>
            <div className="flex items-center gap-2 mb-1">
              <Eye className="h-4 w-4" />
              <p className="text-xs font-bold">VIEWS</p>
            </div>
            <p className="text-2xl font-bold">{totalViews}</p>
          </div>
        </div>

        {/* Social Links - If Available */}
        {hasSocialLinks && (
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            <p className="text-xs font-bold text-muted-foreground w-full mb-1">SOCIAL:</p>
            {github && (
              <a href={github} target="_blank" rel="noopener noreferrer" className="hover:scale-110 transition-transform">
                <div className="h-8 w-8 border-2 border-black bg-background flex items-center justify-center hover:bg-blue-500 hover:text-white transition-colors">
                  <Github className="h-4 w-4" />
                </div>
              </a>
            )}
            {linkedin && (
              <a href={linkedin} target="_blank" rel="noopener noreferrer" className="hover:scale-110 transition-transform">
                <div className="h-8 w-8 border-2 border-black bg-background flex items-center justify-center hover:bg-blue-500 hover:text-white transition-colors">
                  <Linkedin className="h-4 w-4" />
                </div>
              </a>
            )}
            {twitter && (
              <a href={twitter} target="_blank" rel="noopener noreferrer" className="hover:scale-110 transition-transform">
                <div className="h-8 w-8 border-2 border-black bg-background flex items-center justify-center hover:bg-blue-500 hover:text-white transition-colors">
                  <Twitter className="h-4 w-4" />
                </div>
              </a>
            )}
            {instagram && (
              <a href={instagram} target="_blank" rel="noopener noreferrer" className="hover:scale-110 transition-transform">
                <div className="h-8 w-8 border-2 border-black bg-background flex items-center justify-center hover:bg-secondary hover:text-white transition-colors">
                  <Instagram className="h-4 w-4" />
                </div>
              </a>
            )}
          </div>
        )}

        {/* View Profile Button */}
        <Link href={`/${username}`} className="w-full mt-auto">
          <Button variant="default" size="sm" className="w-full">
            View Profile
          </Button>
        </Link>
      </div>
    </article>
  )
}
