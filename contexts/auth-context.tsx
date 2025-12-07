"use client"

import { createContext, useContext, useEffect, useState } from "react"
import { useRouter } from "next/navigation"

interface User {
  userId: string
  username: string
  email: string
  name: string
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (emailOrUsername: string, password: string, rememberMe?: boolean) => Promise<void>
  register: (data: RegisterData) => Promise<void>
  logout: () => Promise<void>
  refreshSession: () => Promise<void>
}

interface RegisterData {
  username: string
  email: string
  name: string
  password: string
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  const refreshSession = async () => {
    try {
      const response = await fetch("/api/auth/me")
      const data = await response.json()

      if (data.user) {
        setUser(data.user)
        setIsLoading(false)
        return data.user
      } else {
        setUser(null)
        setIsLoading(false)
        return null
      }
    } catch (error) {
      setUser(null)
      setIsLoading(false)
      return null
    }
  }

  useEffect(() => {
    refreshSession()
  }, [])

  const login = async (emailOrUsername: string, password: string, rememberMe: boolean = false) => {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ emailOrUsername, password, rememberMe }),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || "Login failed")
    }

    // Refresh session and wait for state update
    await refreshSession()

    // Small delay to ensure state is fully updated before navigation
    await new Promise(resolve => setTimeout(resolve, 100))

    router.push("/dashboard")
  }

  const register = async (registerData: RegisterData) => {
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(registerData),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || "Registration failed")
    }

    // Refresh session and wait for state update
    await refreshSession()

    // Small delay to ensure state is fully updated before navigation
    await new Promise(resolve => setTimeout(resolve, 100))

    router.push("/dashboard")
  }

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    setUser(null)
    router.push("/")
  }

  return (
    <AuthContext.Provider
      value={{ user, isLoading, login, register, logout, refreshSession }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
