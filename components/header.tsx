"use client"

import Link from "next/link"
import Image from "next/image"
import { Menu, LogOut, Settings, User, LayoutDashboard, X, BookOpen, Calendar } from "lucide-react"
import { ThemeToggle } from "./theme-toggle"
import { Button } from "./ui/button"
import { useState } from "react"
import { useAuth } from "@/contexts/auth-context"

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { user, logout } = useAuth()
  const isAuthenticated = !!user
  const username = user?.username || "user"

  const handleLogout = async () => {
    await logout()
    setMobileMenuOpen(false)
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b-4 border-black bg-background" style={{ boxShadow: "0 4px 0 black" }}>
      <div className="container mx-auto px-4 py-1">
        <div className="flex items-center justify-between">
          {/* Logo & Brand */}
          <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity group">
            <Image
              src="https://files.catbox.moe/5babxr.png"
              alt="Tongdev"
              width={400}
              height={400}
              className="h-16 w-auto"
            />
            <div className="hidden sm:block">
              <h1 className="text-xl font-bold leading-none">TONGDEV</h1>
              <p className="text-xs text-muted-foreground">Developer Community</p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-2">
            {/* Main Navigation */}
            <div className="flex items-center gap-2 mr-3">
              <Link href="/blog">
                <button className="px-4 py-2 font-bold text-sm border-2 border-black bg-background hover:bg-blue-500 hover:text-white transition-all flex items-center gap-2" style={{ boxShadow: "2px 2px 0 black" }}>
                  <BookOpen className="h-4 w-4" />
                  Blog
                </button>
              </Link>

              <Link href="/events">
                <button className="px-4 py-2 font-bold text-sm border-2 border-black bg-background hover:bg-secondary hover:text-white transition-all flex items-center gap-2" style={{ boxShadow: "2px 2px 0 black" }}>
                  <Calendar className="h-4 w-4" />
                  Events
                </button>
              </Link>
            </div>

            {/* Divider */}
            <div className="w-px h-8 bg-border mx-2"></div>

            {/* Theme Toggle */}
            <ThemeToggle />

            {/* User Actions */}
            {isAuthenticated ? (
              <div className="flex items-center gap-2 ml-2">
                <Link href="/dashboard">
                  <button className="px-4 py-2 font-bold text-sm border-2 border-black bg-blue-500 text-white hover:bg-blue-600 transition-all flex items-center gap-2" style={{ boxShadow: "2px 2px 0 black" }}>
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </button>
                </Link>

                <Link href="/account">
                  <button className="px-3 py-2 font-bold text-sm border-2 border-black bg-background hover:bg-foreground hover:text-background transition-all flex items-center gap-2" style={{ boxShadow: "2px 2px 0 black" }}>
                    <Settings className="h-4 w-4" />
                  </button>
                </Link>

                <Link href={`/${username}`}>
                  <button className="px-4 py-2 font-bold text-sm border-2 border-black bg-background hover:bg-foreground hover:text-background transition-all flex items-center gap-2" style={{ boxShadow: "2px 2px 0 black" }}>
                    <User className="h-4 w-4" />
                    @{username}
                  </button>
                </Link>

                <button
                  onClick={handleLogout}
                  className="px-3 py-2 font-bold text-sm border-2 border-black bg-secondary text-white hover:bg-secondary/80 transition-all"
                  style={{ boxShadow: "2px 2px 0 black" }}
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : null}
          </nav>

          {/* Mobile Menu Button */}
          <div className="flex lg:hidden items-center gap-2">
            <ThemeToggle />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="px-3 py-2 border-2 border-black bg-blue-500 text-white font-bold transition-all"
              style={{ boxShadow: "2px 2px 0 black" }}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t-2 border-black bg-background">
          <nav className="container mx-auto px-4 py-4">
            <div className="flex flex-col gap-3">
              {/* Navigation Links */}
              <Link href="/blog" onClick={() => setMobileMenuOpen(false)}>
                <button className="w-full px-4 py-3 font-bold text-left border-2 border-black bg-background hover:bg-blue-500 hover:text-white transition-all flex items-center gap-2" style={{ boxShadow: "2px 2px 0 black" }}>
                  <BookOpen className="h-4 w-4" />
                  Blog
                </button>
              </Link>

              <Link href="/events" onClick={() => setMobileMenuOpen(false)}>
                <button className="w-full px-4 py-3 font-bold text-left border-2 border-black bg-background hover:bg-secondary hover:text-white transition-all flex items-center gap-2" style={{ boxShadow: "2px 2px 0 black" }}>
                  <Calendar className="h-4 w-4" />
                  Events
                </button>
              </Link>

              {/* Divider */}
              <div className="h-px bg-border my-2"></div>

              {isAuthenticated ? (
                <>
                  <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                    <button className="w-full px-4 py-3 font-bold text-left border-2 border-black bg-blue-500 text-white hover:bg-blue-600 transition-all flex items-center gap-2" style={{ boxShadow: "2px 2px 0 black" }}>
                      <LayoutDashboard className="h-4 w-4" />
                      Dashboard
                    </button>
                  </Link>

                  <Link href="/account" onClick={() => setMobileMenuOpen(false)}>
                    <button className="w-full px-4 py-3 font-bold text-left border-2 border-black bg-background hover:bg-foreground hover:text-background transition-all flex items-center gap-2" style={{ boxShadow: "2px 2px 0 black" }}>
                      <Settings className="h-4 w-4" />
                      Account Settings
                    </button>
                  </Link>

                  <Link href={`/${username}`} onClick={() => setMobileMenuOpen(false)}>
                    <button className="w-full px-4 py-3 font-bold text-left border-2 border-black bg-background hover:bg-foreground hover:text-background transition-all flex items-center gap-2" style={{ boxShadow: "2px 2px 0 black" }}>
                      <User className="h-4 w-4" />
                      @{username}
                    </button>
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="w-full px-4 py-3 font-bold text-left border-2 border-black bg-secondary text-white hover:bg-secondary/80 transition-all flex items-center gap-2"
                    style={{ boxShadow: "2px 2px 0 black" }}
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </>
              ) : null}
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
