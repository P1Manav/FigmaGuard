"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Menu, X, LogIn, User, LogOut, LayoutDashboard } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { usePathname, useRouter } from "next/navigation"
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import ProfileModal from "@/components/profile-modal"

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [profileModalOpen, setProfileModalOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClientComponentClient()

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 8)
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      setUser(user)
      setLoading(false)
    }

    getUser()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [supabase.auth])

  const handleSignIn = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${location.origin}/auth/callback`,
      },
    })
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push("/")
  }

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Features", href: "/#features" },
    { name: "How it works", href: "/#how-it-works" },
  ]

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 h-16 transition-colors duration-150",
          isScrolled ? "bg-background/95 backdrop-blur-sm border-b border-border" : "bg-background border-b border-border/50",
        )}
      >
        <div className="container mx-auto h-full px-6 flex items-center justify-between max-w-[1440px]">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-foreground text-background flex items-center justify-center">
              <span className="font-mono font-medium text-xs tracking-tight">FG</span>
            </div>
            <span className="font-medium text-base tracking-tight text-foreground">FigmaGuard</span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className={cn(
                  "text-sm transition-colors duration-150 hover:text-foreground",
                  pathname === link.href ? "text-foreground font-medium" : "text-muted-foreground",
                )}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {loading ? (
              <div className="w-8 h-8 rounded-full bg-secondary" />
            ) : user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-9 w-9 rounded-full p-0">
                    <Avatar className="h-8 w-8 border border-border">
                      <AvatarImage src={user.user_metadata?.avatar_url || "/placeholder.svg"} alt={user.email} />
                      <AvatarFallback className="bg-secondary text-foreground text-xs font-medium">
                        {user.email?.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <div className="flex items-center justify-start gap-2 p-2">
                    <div className="flex flex-col space-y-0.5 leading-none">
                      <p className="text-sm font-medium">{user.user_metadata?.full_name || user.email}</p>
                      <p className="w-[200px] truncate text-xs text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard" className="cursor-pointer">
                      <LayoutDashboard className="mr-2 h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                      Dashboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setProfileModalOpen(true)} className="cursor-pointer">
                    <User className="mr-2 h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer">
                    <LogOut className="mr-2 h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                onClick={handleSignIn}
                size="sm"
                className="h-9 px-4 rounded-lg bg-foreground text-background hover:bg-foreground/90 font-medium transition-colors duration-150"
              >
                <LogIn className="mr-2 h-4 w-4" strokeWidth={1.5} />
                Sign in
              </Button>
            )}
          </div>

          <div className="flex items-center md:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Toggle Menu"
              className="h-9 w-9"
            >
              {isMenuOpen ? <X className="h-5 w-5" strokeWidth={1.5} /> : <Menu className="h-5 w-5" strokeWidth={1.5} />}
            </Button>
          </div>
        </div>

        {isMenuOpen && (
          <div className="md:hidden bg-background border-b border-border px-6 py-4">
            <nav className="flex flex-col space-y-3">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className={cn(
                    "text-sm py-1.5 transition-colors duration-150 hover:text-foreground",
                    pathname === link.href ? "text-foreground font-medium" : "text-muted-foreground",
                  )}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.name}
                </Link>
              ))}
              {user ? (
                <div className="flex flex-col space-y-2 pt-3 border-t border-border">
                  <Link
                    href="/dashboard"
                    className="text-sm text-muted-foreground hover:text-foreground py-1.5"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Dashboard
                  </Link>
                  <Button
                    onClick={() => {
                      setProfileModalOpen(true)
                      setIsMenuOpen(false)
                    }}
                    variant="outline"
                    size="sm"
                    className="w-full justify-start"
                  >
                    <User className="mr-2 h-4 w-4" strokeWidth={1.5} />
                    Profile
                  </Button>
                  <Button onClick={handleSignOut} variant="outline" size="sm" className="w-full justify-start">
                    <LogOut className="mr-2 h-4 w-4" strokeWidth={1.5} />
                    Sign out
                  </Button>
                </div>
              ) : (
                <Button
                  onClick={handleSignIn}
                  size="sm"
                  className="w-full mt-2 bg-foreground text-background hover:bg-foreground/90"
                >
                  <LogIn className="mr-2 h-4 w-4" strokeWidth={1.5} />
                  Sign in
                </Button>
              )}
            </nav>
          </div>
        )}
      </header>

      {user && <ProfileModal user={user} open={profileModalOpen} onOpenChange={setProfileModalOpen} />}
    </>
  )
}
