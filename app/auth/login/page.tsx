"use client"

import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { useState } from "react"
import { useAuth } from "@/contexts/auth-context"

export default function LoginPage() {
  const { login } = useAuth()
  const [formData, setFormData] = useState({
    emailOrUsername: "",
    password: "",
    rememberMe: false,
  })

  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    try {
      await login(formData.emailOrUsername, formData.password, formData.rememberMe)
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan")
      setIsLoading(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-12 flex items-center justify-center min-h-[calc(100vh-200px)]">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 border-2 border-border bg-background mb-4" style={{
            boxShadow: "3px 3px 0 hsl(var(--border))"
          }}>
            <span className="text-sm font-bold">TONGDEV ACCOUNT</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-2">Login</h1>
          <p className="text-muted-foreground">
            Masuk ke akun Tongdev Anda
          </p>
        </div>

        <Card className="w-full">
          <CardHeader>
            <CardTitle className="text-xl">Masuk ke Dashboard</CardTitle>
            <CardDescription>
              Kelola blog dan event Anda
            </CardDescription>
          </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="emailOrUsername">Email atau Username</Label>
              <Input
                id="emailOrUsername"
                type="text"
                placeholder="email@example.com atau username"
                value={formData.emailOrUsername}
                onChange={(e) =>
                  setFormData({ ...formData, emailOrUsername: e.target.value })
                }
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                required
              />
            </div>

            <div className="flex items-center gap-2">
              <Checkbox
                id="rememberMe"
                checked={formData.rememberMe}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, rememberMe: checked as boolean })
                }
              />
              <Label htmlFor="rememberMe" className="font-normal cursor-pointer">
                Remember me
              </Label>
            </div>

            {error && (
              <div className="p-3 border-2 border-secondary bg-background text-secondary text-sm">
                {error}
              </div>
            )}

            <Button type="submit" variant="secondary" className="w-full" disabled={isLoading}>
              {isLoading ? "Loading..." : "Login"}
            </Button>

            <div className="text-center space-y-2 text-sm">
              <Link href="/auth/forgot-password" className="text-secondary hover:underline block">
                Lupa password?
              </Link>
              <p className="text-muted-foreground">
                Belum punya akun?{" "}
                <Link href="/auth/register" className="text-secondary hover:underline font-bold">
                  Register
                </Link>
              </p>
            </div>
          </form>
        </CardContent>
        </Card>
      </div>
    </div>
  )
}
