"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle, AlertIcon } from "@/components/ui/alert"
import { Checkbox } from "@/components/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"

export default function ComponentsDemoPage() {
  const [checked, setChecked] = useState(false)
  const [switched, setSwitched] = useState(false)
  const [progress, setProgress] = useState(33)
  const [selectedFruit, setSelectedFruit] = useState("apple")

  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      <div className="mb-12">
        <h1 className="text-5xl md:text-6xl font-bold mb-4">
          Komponen UI Tongdev
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl">
          Kumpulan komponen browser dengan design neobrutalism yang konsisten dengan tema website Tongdev
        </p>
      </div>

      <div className="space-y-12">
        {/* Alerts Section */}
        <section>
          <h2 className="text-3xl font-bold mb-6">Alerts</h2>
          <div className="space-y-4">
            <Alert>
              <AlertIcon.Default />
              <AlertTitle>Default Alert</AlertTitle>
              <AlertDescription>
                Ini adalah alert default dengan design neobrutalism.
              </AlertDescription>
            </Alert>

            <Alert variant="info">
              <AlertIcon.Info />
              <AlertTitle>Info</AlertTitle>
              <AlertDescription>
                Alert informasi untuk memberitahu pengguna tentang sesuatu yang perlu diketahui.
              </AlertDescription>
            </Alert>

            <Alert variant="success">
              <AlertIcon.Success />
              <AlertTitle>Success!</AlertTitle>
              <AlertDescription>
                Operasi berhasil dilakukan. Data sudah tersimpan ke database.
              </AlertDescription>
            </Alert>

            <Alert variant="warning">
              <AlertIcon.Warning />
              <AlertTitle>Warning</AlertTitle>
              <AlertDescription>
                Peringatan: Tindakan ini tidak dapat dibatalkan. Pastikan Anda yakin sebelum melanjutkan.
              </AlertDescription>
            </Alert>

            <Alert variant="error">
              <AlertIcon.Error />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>
                Terjadi kesalahan saat memproses data. Silakan coba lagi atau hubungi admin.
              </AlertDescription>
            </Alert>
          </div>
        </section>

        {/* Checkbox Section */}
        <section>
          <h2 className="text-3xl font-bold mb-6">Checkbox</h2>
          <Card>
            <CardHeader>
              <CardTitle>Checkbox Examples</CardTitle>
              <CardDescription>Checkbox dengan shadow neobrutalism</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <Checkbox id="terms" checked={checked} onCheckedChange={(c) => setChecked(c as boolean)} />
                <Label htmlFor="terms" className="cursor-pointer">
                  Saya setuju dengan syarat dan ketentuan
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="marketing" />
                <Label htmlFor="marketing" className="cursor-pointer">
                  Kirim email marketing ke saya
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="disabled" disabled />
                <Label htmlFor="disabled" className="opacity-50">
                  Checkbox disabled
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="checked-disabled" checked disabled />
                <Label htmlFor="checked-disabled" className="opacity-50">
                  Checkbox checked & disabled
                </Label>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Radio Group Section */}
        <section>
          <h2 className="text-3xl font-bold mb-6">Radio Group</h2>
          <Card>
            <CardHeader>
              <CardTitle>Pilih Buah Favorit</CardTitle>
              <CardDescription>Radio group dengan design neobrutalism</CardDescription>
            </CardHeader>
            <CardContent>
              <RadioGroup value={selectedFruit} onValueChange={setSelectedFruit}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="apple" id="apple" />
                  <Label htmlFor="apple" className="cursor-pointer">Apel</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="banana" id="banana" />
                  <Label htmlFor="banana" className="cursor-pointer">Pisang</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="orange" id="orange" />
                  <Label htmlFor="orange" className="cursor-pointer">Jeruk</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="grape" id="grape" />
                  <Label htmlFor="grape" className="cursor-pointer">Anggur</Label>
                </div>
              </RadioGroup>
              <p className="mt-4 text-sm text-muted-foreground">
                Pilihan Anda: <strong>{selectedFruit}</strong>
              </p>
            </CardContent>
          </Card>
        </section>

        {/* Select Section */}
        <section>
          <h2 className="text-3xl font-bold mb-6">Select</h2>
          <Card>
            <CardHeader>
              <CardTitle>Select Dropdown</CardTitle>
              <CardDescription>Dropdown dengan shadow neobrutalism</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Pilih Framework</Label>
                <Select defaultValue="nextjs">
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih framework" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="nextjs">Next.js</SelectItem>
                    <SelectItem value="react">React</SelectItem>
                    <SelectItem value="vue">Vue.js</SelectItem>
                    <SelectItem value="svelte">Svelte</SelectItem>
                    <SelectItem value="astro">Astro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Pilih Bahasa Pemrograman</Label>
                <Select defaultValue="typescript">
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih bahasa" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="javascript">JavaScript</SelectItem>
                    <SelectItem value="typescript">TypeScript</SelectItem>
                    <SelectItem value="python">Python</SelectItem>
                    <SelectItem value="go">Go</SelectItem>
                    <SelectItem value="rust">Rust</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Switch Section */}
        <section>
          <h2 className="text-3xl font-bold mb-6">Switch</h2>
          <Card>
            <CardHeader>
              <CardTitle>Toggle Switch</CardTitle>
              <CardDescription>Switch dengan design neobrutalism</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="airplane-mode">Airplane Mode</Label>
                  <p className="text-sm text-muted-foreground">
                    Matikan semua koneksi nirkabel
                  </p>
                </div>
                <Switch id="airplane-mode" checked={switched} onCheckedChange={setSwitched} />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="notifications">Notifikasi</Label>
                  <p className="text-sm text-muted-foreground">
                    Terima notifikasi push
                  </p>
                </div>
                <Switch id="notifications" />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="disabled-switch" className="opacity-50">Disabled</Label>
                  <p className="text-sm text-muted-foreground opacity-50">
                    Switch yang disabled
                  </p>
                </div>
                <Switch id="disabled-switch" disabled />
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Progress Section */}
        <section>
          <h2 className="text-3xl font-bold mb-6">Progress</h2>
          <Card>
            <CardHeader>
              <CardTitle>Progress Bar</CardTitle>
              <CardDescription>Progress bar dengan design neobrutalism</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Upload Progress</span>
                  <span className="font-bold">{progress}%</span>
                </div>
                <Progress value={progress} />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Completed</span>
                  <span className="font-bold">100%</span>
                </div>
                <Progress value={100} />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Just Started</span>
                  <span className="font-bold">10%</span>
                </div>
                <Progress value={10} />
              </div>
              <div className="flex gap-2">
                <Button onClick={() => setProgress(Math.max(0, progress - 10))} size="sm">
                  -10%
                </Button>
                <Button onClick={() => setProgress(Math.min(100, progress + 10))} size="sm">
                  +10%
                </Button>
                <Button onClick={() => setProgress(0)} variant="outline" size="sm">
                  Reset
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Dialog Section */}
        <section>
          <h2 className="text-3xl font-bold mb-6">Dialog</h2>
          <Card>
            <CardHeader>
              <CardTitle>Dialog Modal</CardTitle>
              <CardDescription>Modal dialog dengan design neobrutalism</CardDescription>
            </CardHeader>
            <CardContent>
              <Dialog>
                <DialogTrigger asChild>
                  <Button>Buka Dialog</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Konfirmasi Aksi</DialogTitle>
                    <DialogDescription>
                      Apakah Anda yakin ingin melanjutkan? Tindakan ini tidak dapat dibatalkan.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <Alert variant="warning">
                      <AlertIcon.Warning />
                      <AlertTitle>Perhatian</AlertTitle>
                      <AlertDescription>
                        Data yang sudah dihapus tidak dapat dikembalikan.
                      </AlertDescription>
                    </Alert>
                  </div>
                  <div className="flex justify-end gap-2">
                    <DialogTrigger asChild>
                      <Button variant="outline">Batal</Button>
                    </DialogTrigger>
                    <Button variant="secondary">Lanjutkan</Button>
                  </div>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        </section>

        {/* Combined Example */}
        <section>
          <h2 className="text-3xl font-bold mb-6">Kombinasi Komponen</h2>
          <Card>
            <CardHeader>
              <CardTitle>Form Pendaftaran Event</CardTitle>
              <CardDescription>Contoh penggunaan beberapa komponen sekaligus</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Pilih Event</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih event yang ingin diikuti" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hackathon">Hackathon Tongdev 2025</SelectItem>
                    <SelectItem value="workshop">Workshop Next.js</SelectItem>
                    <SelectItem value="webinar">Webinar Astro</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <Label>Kategori Tim</Label>
                <RadioGroup defaultValue="professional">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="student" id="student" />
                    <Label htmlFor="student" className="cursor-pointer">Pelajar/Mahasiswa</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="professional" id="professional" />
                    <Label htmlFor="professional" className="cursor-pointer">Professional</Label>
                  </div>
                </RadioGroup>
              </div>

              <div className="space-y-3">
                <Label>Preferensi</Label>
                <div className="flex items-center space-x-2">
                  <Checkbox id="newsletter" />
                  <Label htmlFor="newsletter" className="cursor-pointer">
                    Subscribe newsletter Tongdev
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="updates" />
                  <Label htmlFor="updates" className="cursor-pointer">
                    Terima update event mendatang
                  </Label>
                </div>
              </div>

              <div className="flex items-center justify-between border-2 border-border p-4">
                <div>
                  <Label htmlFor="public-profile">Profil Publik</Label>
                  <p className="text-sm text-muted-foreground">
                    Tampilkan profil Anda di halaman peserta
                  </p>
                </div>
                <Switch id="public-profile" />
              </div>

              <Alert variant="info">
                <AlertIcon.Info />
                <AlertTitle>Info Penting</AlertTitle>
                <AlertDescription>
                  Pastikan semua data yang Anda masukkan sudah benar sebelum submit.
                </AlertDescription>
              </Alert>

              <div className="flex gap-2">
                <Button className="flex-1" variant="outline">Reset Form</Button>
                <Button className="flex-1" variant="secondary">Submit Pendaftaran</Button>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  )
}
