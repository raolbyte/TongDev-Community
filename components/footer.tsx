import Link from "next/link"
import Image from "next/image"

export function Footer() {
  return (
    <footer className="w-full border-t-2 border-border bg-background mt-auto">
      <div className="container mx-auto px-4 py-12">
        {/* Simple centered layout */}
        <div className="flex flex-col items-center text-center space-y-6">
          {/* Large Favicon */}
          <div className="flex items-center justify-center">
            <Image
              src="https://files.catbox.moe/5babxr.png"
              alt="Tongdev"
              width={200}
              height={200}
            />
          </div>

          {/* Tagline */}
          <p className="text-base text-foreground font-medium max-w-md">
            Komunitas saling berkembang, komunikasi dan cari hiburan
          </p>

          {/* Community Links - Professional Boxes */}
          <div className="flex flex-wrap gap-4 justify-center">
            <a
              href="https://chat.whatsapp.com/GCmAstx0XyLCPQNjaPe7qS?mode=wwt"
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 border-2 border-black bg-blue-500 text-white font-bold text-sm hover:bg-blue-600 transition-all"
              style={{ boxShadow: "3px 3px 0 black" }}
            >
              WhatsApp Group
            </a>
            <a
              href="https://whatsapp.com/channel/0029Vb4YsaX5kg70O6Hjxr0f"
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 border-2 border-black bg-secondary text-secondary-foreground font-bold text-sm hover:bg-secondary/80 transition-all"
              style={{ boxShadow: "3px 3px 0 black" }}
            >
              WhatsApp Channel
            </a>
          </div>

          {/* Credit */}
          <div className="flex flex-wrap gap-2 justify-center items-center text-xs">
            <span className="text-foreground">Made by</span>
            <a
              href="https://github.com/LT-SYAII"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-blue-500 hover:text-blue-600 transition-colors"
            >
              Bang_syaii
            </a>
          </div>

          {/* Copyright */}
          <p className="text-xs text-muted-foreground">
            Copyright © 2025 Tongdev. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
