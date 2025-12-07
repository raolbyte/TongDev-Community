"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { useState, useEffect, useRef } from "react"
import { Save, AlertTriangle, Upload, Loader2, User } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { useRouter } from "next/navigation"

export default function AccountPage() {
  const router = useRouter()
  const { user } = useAuth()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [activeTab, setActiveTab] = useState<"profile" | "security">("profile")
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const [profileData, setProfileData] = useState({
    name: "",
    username: "",
    bio: "",
    image: "",
    github: "",
    linkedin: "",
    twitter: "",
    instagram: "",
  })

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })

  const [deleteAccountData, setDeleteAccountData] = useState({
    password: "",
    confirmation: "",
  })
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    fetchUserData()
  }, [])

  const fetchUserData = async () => {
    try {
      const response = await fetch("/api/auth/me")
      const data = await response.json()

      if (response.ok) {
        setProfileData({
          name: data.user.name || "",
          username: data.user.username || "",
          bio: data.user.bio || "",
          image: data.user.image || "",
          github: data.user.github || "",
          linkedin: data.user.linkedin || "",
          twitter: data.user.twitter || "",
          instagram: data.user.instagram || "",
        })
      }
    } catch (err) {
      setError("Gagal memuat data profile")
    } finally {
      setIsLoading(false)
    }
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

      setProfileData({ ...profileData, image: data.url })
      setSuccess("Profile picture uploaded!")
      setTimeout(() => setSuccess(""), 3000)
      setIsUploading(false)
    } catch (err) {
      setError("Failed to upload image. Please try again.")
      setIsUploading(false)
    }
  }

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")
    setIsSaving(true)

    try {
      const response = await fetch("/api/users/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileData),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Gagal mengupdate profile")
        setIsSaving(false)
        return
      }

      setSuccess("Profile berhasil diupdate! Mengalihkan ke profil...")

      setTimeout(() => {
        router.push(`/${profileData.username}`)
        window.location.href = `/${profileData.username}` // Hard redirect untuk refresh auth
      }, 1500)
    } catch (err) {
      setError("Terjadi kesalahan. Silakan coba lagi.")
      setIsSaving(false)
    }
  }

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")

    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      setError("Semua field password harus diisi")
      return
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError("Password baru dan konfirmasi tidak cocok")
      return
    }

    if (passwordData.newPassword.length < 8) {
      setError("Password minimal 8 karakter")
      return
    }

    setIsSaving(true)

    try {
      const response = await fetch("/api/auth/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(passwordData),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Gagal mengubah password")
        setIsSaving(false)
        return
      }

      setSuccess("Password berhasil diubah!")
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      })
      setTimeout(() => setSuccess(""), 3000)
      setIsSaving(false)
    } catch (err) {
      setError("Terjadi kesalahan. Silakan coba lagi.")
      setIsSaving(false)
    }
  }

  const handleDeleteAccount = async () => {
    setError("")
    setSuccess("")

    if (!deleteAccountData.password) {
      setError("Password diperlukan untuk menghapus akun")
      return
    }

    if (deleteAccountData.confirmation !== "DELETE") {
      setError("Ketik DELETE untuk konfirmasi penghapusan akun")
      return
    }

    setIsDeleting(true)

    try {
      const response = await fetch("/api/auth/delete-account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(deleteAccountData),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Gagal menghapus akun")
        setIsDeleting(false)
        return
      }

      setSuccess("Akun berhasil dihapus. Mengalihkan...")
      setTimeout(() => {
        window.location.href = "/"
      }, 1500)
    } catch (err) {
      setError("Terjadi kesalahan. Silakan coba lagi.")
      setIsDeleting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto text-blue-500" />
        <p className="text-muted-foreground mt-4">Loading...</p>
      </div>
    )
  }

  if (!user) {
    router.push("/auth/login")
    return null
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <h1 className="text-5xl font-bold mb-8 text-bold-color">Account Settings</h1>

      {success && (
        <div className="mb-6 p-4 border-2 border-blue-500 bg-blue-500/10 text-blue-500">
          {success}
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 border-2 border-secondary bg-secondary/10 text-secondary">
          {error}
        </div>
      )}

      <div className="flex gap-2 mb-8 border-b-2 border-border">
        <button
          onClick={() => setActiveTab("profile")}
          className={`px-4 py-2 font-bold border-b-2 -mb-0.5 ${
            activeTab === "profile"
              ? "border-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Profile
        </button>
        <button
          onClick={() => setActiveTab("security")}
          className={`px-4 py-2 font-bold border-b-2 -mb-0.5 ${
            activeTab === "security"
              ? "border-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Security
        </button>
      </div>

      {activeTab === "profile" && (
        <form onSubmit={handleProfileSubmit} className="space-y-6">
          <Card>
            <CardHeader className="bg-blue-500 text-white border-b-2 border-black">
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Profile Picture
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="flex flex-col md:flex-row gap-6 items-start">
                <div className="w-32 h-32 border-2 border-black bg-muted flex-shrink-0 overflow-hidden">
                  <img
                    src={profileData.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(profileData.name || "User")}&background=1F72B6&color=fff&bold=true&size=256`}
                    alt={profileData.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 space-y-3">
                  <div className="flex gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="default"
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploading}
                      className="gap-2"
                    >
                      {isUploading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Uploading...
                        </>
                      ) : (
                        <>
                          <Upload className="h-4 w-4" />
                          Upload New Picture
                        </>
                      )}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    JPG, PNG, or GIF. Max size 20MB.
                  </p>
                  {profileData.image && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setProfileData({ ...profileData, image: "" })}
                    >
                      Remove Picture
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="bg-secondary text-white border-b-2 border-black">
              <CardTitle>Profile Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="space-y-2">
                <Label htmlFor="name">Nama Lengkap *</Label>
                <Input
                  id="name"
                  value={profileData.name}
                  onChange={(e) =>
                    setProfileData({ ...profileData, name: e.target.value })
                  }
                  maxLength={50}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  {profileData.name.length}/50 karakter
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="username">Username *</Label>
                <Input
                  id="username"
                  value={profileData.username}
                  onChange={(e) =>
                    setProfileData({ ...profileData, username: e.target.value })
                  }
                  maxLength={20}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  {profileData.username.length}/20 karakter - Hanya huruf, angka, dan underscore
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  value={profileData.bio}
                  onChange={(e) =>
                    setProfileData({ ...profileData, bio: e.target.value })
                  }
                  maxLength={160}
                  rows={3}
                />
                <p className="text-xs text-muted-foreground">
                  {profileData.bio.length}/160 karakter
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="bg-blue-500 text-white border-b-2 border-black">
              <CardTitle>Social Links</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="space-y-2">
                <Label htmlFor="github">GitHub URL</Label>
                <Input
                  id="github"
                  type="url"
                  placeholder="https://github.com/username"
                  value={profileData.github}
                  onChange={(e) =>
                    setProfileData({ ...profileData, github: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="linkedin">LinkedIn URL</Label>
                <Input
                  id="linkedin"
                  type="url"
                  placeholder="https://linkedin.com/in/username"
                  value={profileData.linkedin}
                  onChange={(e) =>
                    setProfileData({ ...profileData, linkedin: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="twitter">Twitter/X URL</Label>
                <Input
                  id="twitter"
                  type="url"
                  placeholder="https://twitter.com/username"
                  value={profileData.twitter}
                  onChange={(e) =>
                    setProfileData({ ...profileData, twitter: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="instagram">Instagram URL</Label>
                <Input
                  id="instagram"
                  type="url"
                  placeholder="https://instagram.com/username"
                  value={profileData.instagram}
                  onChange={(e) =>
                    setProfileData({ ...profileData, instagram: e.target.value })
                  }
                />
              </div>
            </CardContent>
          </Card>

          <Button type="submit" variant="secondary" className="gap-2" disabled={isSaving}>
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Changes
              </>
            )}
          </Button>
        </form>
      )}

      {/* Security Tab */}
      {activeTab === "security" && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Change Password</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Current Password</Label>
                  <Input
                    id="currentPassword"
                    type="password"
                    value={passwordData.currentPassword}
                    onChange={(e) =>
                      setPasswordData({
                        ...passwordData,
                        currentPassword: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="newPassword">New Password</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={passwordData.newPassword}
                    onChange={(e) =>
                      setPasswordData({
                        ...passwordData,
                        newPassword: e.target.value,
                      })
                    }
                  />
                  <p className="text-xs text-muted-foreground">
                    Min 8 karakter, 1 huruf besar, 1 angka
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm New Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) =>
                      setPasswordData({
                        ...passwordData,
                        confirmPassword: e.target.value,
                      })
                    }
                  />
                </div>

                <Button type="submit" variant="secondary" disabled={isSaving}>
                  {isSaving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Updating...
                    </>
                  ) : (
                    "Update Password"
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="border-secondary">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-secondary">
                <AlertTriangle className="h-5 w-5" />
                Danger Zone
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Menghapus akun akan menghapus semua data Anda secara permanen. Tindakan ini tidak dapat dibatalkan.
              </p>
              <Button
                variant="outline"
                className="border-secondary text-secondary hover:bg-secondary hover:text-white"
                onClick={() => setShowDeleteDialog(true)}
              >
                Delete Account
              </Button>

              {showDeleteDialog && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                  <Card className="max-w-md w-full border-2 border-secondary">
                    <CardHeader className="bg-secondary text-white border-b-2 border-black">
                      <CardTitle className="flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5" />
                        Konfirmasi Penghapusan Akun
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6 space-y-4">
                      <p className="text-sm">
                        <strong className="text-secondary">PERINGATAN:</strong> Tindakan ini tidak dapat dibatalkan.
                        Semua blog dan data Anda akan dihapus secara permanen.
                      </p>

                      <div className="space-y-2">
                        <Label htmlFor="deletePassword">Password Anda</Label>
                        <Input
                          id="deletePassword"
                          type="password"
                          placeholder="Masukkan password"
                          value={deleteAccountData.password}
                          onChange={(e) =>
                            setDeleteAccountData({ ...deleteAccountData, password: e.target.value })
                          }
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="deleteConfirmation">
                          Ketik <strong className="text-secondary">DELETE</strong> untuk konfirmasi
                        </Label>
                        <Input
                          id="deleteConfirmation"
                          placeholder="DELETE"
                          value={deleteAccountData.confirmation}
                          onChange={(e) =>
                            setDeleteAccountData({ ...deleteAccountData, confirmation: e.target.value })
                          }
                        />
                      </div>

                      <div className="flex gap-3 pt-4">
                        <Button
                          variant="outline"
                          onClick={() => {
                            setShowDeleteDialog(false)
                            setDeleteAccountData({ password: "", confirmation: "" })
                          }}
                          className="flex-1"
                          disabled={isDeleting}
                        >
                          Batal
                        </Button>
                        <Button
                          variant="secondary"
                          onClick={handleDeleteAccount}
                          className="flex-1"
                          disabled={isDeleting}
                        >
                          {isDeleting ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin mr-2" />
                              Menghapus...
                            </>
                          ) : (
                            "Hapus Akun"
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
