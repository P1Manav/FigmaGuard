import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/sonner"

export const metadata: Metadata = {
  title: "FigmaGuard — Automated SRS & UI Verification",
  description: "Validate live web applications and Figma designs against Software Requirements Specification documents",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <body className="font-sans antialiased bg-background text-foreground" suppressHydrationWarning>
        <ThemeProvider defaultTheme="dark" storageKey="figma-guard-theme">
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
