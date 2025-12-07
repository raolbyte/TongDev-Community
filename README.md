# 🚀 Tongdev - Tongkrongan Developer

<div align="center">

[![Next.js](https://img.shields.io/badge/Next.js-15.5.6-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.0-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

**Platform komunitas developer Indonesia untuk berbagi, belajar, dan berkembang bersama.**

[Live Demo](http://104.234.124.204:3000) · [Report Bug](https://github.com/LT-SYAII/tongdev/issues) · [Request Feature](https://github.com/LT-SYAII/tongdev/issues)

</div>

---

## 📖 Tentang Project

**Tongdev** adalah platform komunitas developer Indonesia yang menyediakan:
- 📝 **Internal Blog Platform** - Share artikel, tutorial, dan pengalaman
- 🎉 **Event Management** - Coding challenge, hackathon, workshop
- 👥 **Developer Profiles** - Showcase portfolio dan koneksi
- 💬 **Community Integration** - Link ke WhatsApp Group & Channel

Platform ini didesain dengan **Neobrutalism** aesthetic untuk memberikan pengalaman yang bold, raw, dan functional.

---

## ✨ Features

### 🎯 Implemented Features

#### **Authentication & User Management**
- ✅ User registration & login dengan session-based auth
- ✅ Remember me functionality (24h / 30 days session)
- ✅ Role-based access control (Admin/User)
- ✅ Account settings & profile management
- ✅ Password change & account deletion
- ✅ User profiles dengan social links

#### **Blog System**
- ✅ Create, Read, Update, Delete blogs (Admin/Author only)
- ✅ Markdown editor dengan live preview & split view
- ✅ Markdown toolbar (Bold, Italic, Code, Headings, Lists, etc)
- ✅ Cover image upload & URL support
- ✅ Tag system dengan filter
- ✅ Search functionality (title & content)
- ✅ Sorting (Latest, Oldest, Most Popular)
- ✅ View counter
- ✅ Reading time calculator
- ✅ Draft & publish system
- ✅ Share functionality (Web Share API + Copy Link fallback)
- ✅ Responsive markdown renderer

#### **Event Management**
- ✅ Event CRUD (Admin only)
- ✅ Event listing dengan filter (Upcoming/Past)
- ✅ Event detail dengan countdown timer
- ✅ Prize & deadline management
- ✅ WhatsApp Group integration
- ✅ Cover image support
- ✅ Tag system

#### **UI/UX**
- ✅ Neobrutalism design system
- ✅ Dark/Light theme toggle
- ✅ Fully responsive layout
- ✅ Custom UI components (Alert, Checkbox, Radio, Select, Switch, Dialog, Progress)
- ✅ Loading states & error handling
- ✅ Consistent color scheme & shadows

#### **Developer Features**
- ✅ Featured developers showcase
- ✅ Developer profile pages
- ✅ Stats dashboard (Total blogs, views, etc)
- ✅ Social media links integration

---

## 🛠️ Tech Stack

### **Frontend**
- **Framework:** Next.js 15.5.6 (App Router)
- **Language:** TypeScript 5.0
- **Styling:** Tailwind CSS 3.0
- **UI Components:** Radix UI (Headless components)
- **Icons:** Lucide React
- **Markdown:** react-markdown

### **Backend**
- **Runtime:** Bun (fast JavaScript runtime)
- **Database:** SQLite
- **ORM:** Drizzle ORM
- **Authentication:** Session-based (cookie)
- **File Upload:** Built-in upload API

### **Development Tools**
- **Linting:** ESLint (Next.js config)
- **Type Checking:** TypeScript strict mode
- **Process Manager:** PM2

---

## 📋 Prerequisites

Sebelum memulai, pastikan Anda sudah install:

- **Bun** >= 1.0.0 ([Install Bun](https://bun.sh))
- **Node.js** >= 18.0.0 (untuk better-sqlite3)
- **Git** (untuk clone repository)

---

## 🚀 Installation

### 1️⃣ Clone Repository

```bash
git clone https://github.com/LT-SYAII/tongdev.git
cd tongdev
```

### 2️⃣ Install Dependencies

```bash
bun install
```

### 3️⃣ Setup Environment Variables

```bash
cp .env.example .env
```

Edit `.env` file:

```env
# Database
DATABASE_URL="file:./sqlite.db"

# App
NEXT_PUBLIC_BASE_URL="http://localhost:3000"

# Session (generate random string)
SESSION_SECRET="your-super-secret-key-here"

# Upload (optional)
UPLOAD_DIR="./public/uploads"
```

**Generate Session Secret:**
```bash
openssl rand -base64 32
```

### 4️⃣ Database Setup

```bash
# Generate database schema
bun run db:generate

# Push schema to database
bun run db:push

# (Optional) Open Drizzle Studio to view database
bun run db:studio
```

### 5️⃣ Create Admin User (Manual)

Untuk membuat user pertama sebagai admin, register melalui UI lalu update database:

```bash
# Open drizzle studio
bun run db:studio

# Update role di table users:
# role: "user" → "admin"
```

### 6️⃣ Run Development Server

```bash
bun run dev
```

Open [http://localhost:3000](http://localhost:3000) di browser.

---

## 📜 Available Scripts

| Command | Description |
|---------|-------------|
| `bun run dev` | Start development server (port 3000) |
| `bun run build` | Build for production |
| `bun run start` | Start production server |
| `bun run lint` | Run ESLint |
| `bun run db:generate` | Generate database migrations |
| `bun run db:push` | Push schema to database |
| `bun run db:studio` | Open Drizzle Studio (database GUI) |

---

## 🗂️ Project Structure

```
tongdev/
├── app/                        # Next.js App Router
│   ├── (routes)/
│   │   ├── [username]/        # User profile pages
│   │   ├── account/           # Account settings
│   │   ├── auth/              # Login & Register
│   │   ├── blog/              # Blog listing & detail
│   │   ├── dashboard/         # Dashboard & CRUD
│   │   │   ├── blog/          # Blog management
│   │   │   └── events/        # Event management
│   │   └── events/            # Event listing & detail
│   ├── api/                   # API Routes
│   │   ├── auth/              # Authentication endpoints
│   │   ├── blogs/             # Blog CRUD API
│   │   ├── events/            # Event CRUD API
│   │   ├── users/             # User API
│   │   ├── upload/            # File upload
│   │   └── stats/             # Statistics
│   ├── layout.tsx             # Root layout
│   └── page.tsx               # Homepage
│
├── components/                 # React Components
│   ├── ui/                    # Reusable UI components
│   │   ├── alert.tsx          # Alert component (5 variants)
│   │   ├── badge.tsx          # Badge component
│   │   ├── button.tsx         # Button component
│   │   ├── card.tsx           # Card component
│   │   ├── checkbox.tsx       # Checkbox component
│   │   ├── dialog.tsx         # Modal dialog
│   │   ├── input.tsx          # Input field
│   │   ├── label.tsx          # Form label
│   │   ├── progress.tsx       # Progress bar
│   │   ├── radio-group.tsx    # Radio buttons
│   │   ├── select.tsx         # Dropdown select
│   │   ├── switch.tsx         # Toggle switch
│   │   ├── tabs.tsx           # Tab component
│   │   └── textarea.tsx       # Textarea field
│   ├── blog-card.tsx          # Blog card component
│   ├── developer-card.tsx     # Developer card component
│   ├── event-card.tsx         # Event card component
│   ├── footer.tsx             # Footer component
│   ├── header.tsx             # Navigation header
│   ├── markdown-renderer.tsx  # Markdown renderer
│   ├── share-button.tsx       # Share button with Web Share API
│   └── theme-provider.tsx     # Theme context provider
│
├── contexts/                   # React Contexts
│   └── auth-context.tsx       # Authentication context
│
├── db/                        # Database
│   ├── schema.ts              # Drizzle ORM schema
│   └── index.ts               # Database connection
│
├── lib/                       # Utilities
│   ├── utils.ts               # General utilities
│   └── session.ts             # Session management
│
├── public/                    # Static files
│   └── uploads/               # User uploaded files
│
├── .env.example               # Environment variables template
├── .eslintrc.json             # ESLint configuration
├── .gitignore                 # Git ignore rules
├── drizzle.config.ts          # Drizzle ORM config
├── next.config.js             # Next.js configuration
├── package.json               # Dependencies
├── postcss.config.js          # PostCSS config
├── tailwind.config.ts         # Tailwind CSS config
└── tsconfig.json              # TypeScript config
```

---

## 🗄️ Database Schema

### **Users Table**
```typescript
{
  id: string (uuid)
  username: string (unique)
  email: string (unique)
  password: string (hashed)
  name: string
  bio?: string
  image?: string
  role: "user" | "admin"
  github?: string
  linkedin?: string
  twitter?: string
  instagram?: string
  createdAt: Date
}
```

### **Blogs Table**
```typescript
{
  id: string (uuid)
  slug: string (unique)
  title: string
  excerpt: string
  content: string (markdown)
  coverImage?: string
  authorId: string (FK -> users)
  isPublished: boolean
  views: number
  publishedAt?: Date
  createdAt: Date
  updatedAt: Date
}
```

### **Events Table**
```typescript
{
  id: string (uuid)
  slug: string (unique)
  title: string
  content: string (markdown)
  coverImage?: string
  eventDate: Date
  deadline: Date
  prize?: string
  whatsappLink?: string
  authorId: string (FK -> users)
  isPublished: boolean
  views: number
  createdAt: Date
  updatedAt: Date
}
```

### **Tags & Relations**
- Blog tags (many-to-many)
- Event tags (many-to-many)

---

## 🔌 API Documentation

### **Authentication**

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "emailOrUsername": "john@example.com",
  "password": "password123",
  "rememberMe": true
}
```

#### Logout
```http
POST /api/auth/logout
```

#### Get Current User
```http
GET /api/auth/me
```

### **Blogs**

#### Get All Blogs
```http
GET /api/blogs?limit=12&sort=latest&search=keyword&tag=javascript
```

#### Get Blog by Slug
```http
GET /api/blogs/slug/:slug
```

#### Create Blog (Authenticated)
```http
POST /api/blogs
Content-Type: application/json

{
  "title": "My First Blog",
  "slug": "my-first-blog",
  "excerpt": "Short description",
  "content": "# Markdown content here",
  "coverImage": "https://example.com/image.jpg",
  "tags": "javascript,react,nextjs",
  "isPublished": true
}
```

#### Update Blog
```http
PUT /api/blogs/:id
```

#### Delete Blog
```http
DELETE /api/blogs/:id
```

### **Events**

Similar structure to Blogs API.

### **File Upload**

```http
POST /api/upload
Content-Type: multipart/form-data

file: [image file]
```

---

## 🎨 Design System

### **Colors**
```css
Primary: #000000 (Black)
Secondary: #C90000 (Red)
Accent: #1F72B6 (Blue)
Text Bold: #FFCBA2 (Orange)
Background: #FFFFFF / #0A0A0A (Light/Dark)
Muted: #F5F5F5 / #262626
```

### **Shadows (Neobrutalism)**
```css
Cards: 3px 3px 0 black
Buttons: 2px 2px 0 black
Large Elements: 4px 4px 0 black
Active State: 1px 1px 0 black
```

### **Typography**
- All bold (`font-bold`)
- No font-weight variations
- Clear hierarchy with size only

---

## 🚀 Deployment

### **Production Build**

```bash
# Build the application
bun run build

# Start production server
bun run start
```

### **Deploy with PM2**

```bash
# Install PM2
bun add -g pm2

# Start app with PM2
pm2 start "bun run start" --name tongdev

# Save PM2 config
pm2 save

# Setup auto-start on reboot
pm2 startup
```

### **Environment Variables (Production)**

```env
DATABASE_URL="file:/path/to/production/sqlite.db"
NEXT_PUBLIC_BASE_URL="https://yourdomain.com"
SESSION_SECRET="your-secure-production-secret"
NODE_ENV="production"
```

### **Deploy to VPS**

1. Clone repository di VPS
2. Install dependencies: `bun install`
3. Setup `.env` untuk production
4. Build: `bun run build`
5. Run dengan PM2: `pm2 start "bun run start" --name tongdev`
6. Setup Nginx sebagai reverse proxy

**Nginx Config Example:**
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## 🤝 Contributing

Contributions are welcome! Silakan:

1. Fork repository ini
2. Buat branch baru (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push ke branch (`git push origin feature/AmazingFeature`)
5. Buat Pull Request

---

## 🔗 Community Links

- **WhatsApp Group (Diskusi):** [Join Group](https://chat.whatsapp.com/GCmAstx0XyLCPQNjaPe7qS?mode=wwt)
- **WhatsApp Channel (Broadcast):** [Follow Channel](https://whatsapp.com/channel/0029Vb4YsaX5kg70O6Hjxr0f)
- **Live Demo:** [http://104.234.124.204:3000](http://104.234.124.204:3000)

---

## 👨‍💻 Developer

**Created by:** [Bang_syaii](https://github.com/LT-SYAII)

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - React Framework
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS
- [Drizzle ORM](https://orm.drizzle.team/) - TypeScript ORM
- [Radix UI](https://www.radix-ui.com/) - Headless UI components
- [Lucide](https://lucide.dev/) - Icon library
- [Bun](https://bun.sh/) - Fast JavaScript runtime

---

<div align="center">

**⭐ Star this repo if you find it useful!**

Made with ❤️ by the Tongdev Community

</div>
