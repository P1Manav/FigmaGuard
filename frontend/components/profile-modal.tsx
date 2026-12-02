"use client"

import { useState, useEffect } from "react"
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Loader2, User, Mail, Calendar } from "lucide-react"
import { toast } from "sonner"

interface ProfileModalProps {
  user: any
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function ProfileModal({ user, open, onOpenChange }: ProfileModalProps) {
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [profile, setProfile] = useState({
    full_name: "",
    avatar_url: "",
  })
  const [stats, setStats] = useState({
    testsCompleted: 0,
    srsDocuments: 0,
  })

  const supabase = createClientComponentClient()

  useEffect(() => {
    if (open && user) {
      loadProfileData()
    }
  }, [open, user])

  const loadProfileData = async () => {
    setLoading(true)
    try {
      const { data: profileData } = await supabase.from("user_profiles").select("*").eq("id", user.id).single()

      if (profileData) {
        setProfile({
          full_name: profileData.full_name || "",
          avatar_url: profileData.avatar_url || "",
        })
      }

      const { data: testRequests } = await supabase
        .from("test_requests")
        .select(`
          *,
          test_reports (*)
        `)
        .eq("user_id", user.id)

      if (testRequests) {
        const completedTests = testRequests.filter((req: any) =>
          req.test_reports?.some((report: any) => report.status === "completed"),
        ).length

        setStats({
          testsCompleted: completedTests,
          srsDocuments: testRequests.length,
        })
      }
    } catch (error) {
      console.error("Error loading profile data:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveProfile = async () => {
    if (!user) return

    setSaving(true)
    try {
      const { error } = await supabase.from("user_profiles").upsert({
        id: user.id,
        full_name: profile.full_name,
        avatar_url: profile.avatar_url,
        updated_at: new Date().toISOString(),
      })

      if (error) throw error

      toast.success("Profile updated")
      onOpenChange(false)
    } catch (error) {
      console.error("Error updating profile:", error)
      toast.error("Failed to update profile")
    } finally {
      setSaving(false)
    }
  }

  const memberSince = new Date(user?.created_at).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-base font-medium">Account profile</DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="flex flex-col items-center py-8 gap-3">
            <Loader2 className="h-5 w-5 text-muted-foreground animate-spin" />
            <p className="text-xs text-muted-foreground">Loading profile</p>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <Avatar className="h-14 w-14 border border-border">
                <AvatarImage src={profile.avatar_url || user?.user_metadata?.avatar_url} />
                <AvatarFallback className="bg-secondary text-foreground text-base font-medium">
                  {user?.email?.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <h2 className="text-base font-medium truncate">{profile.full_name || user?.email}</h2>
                <p className="text-xs text-muted-foreground font-mono truncate">{user?.email}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="display_name" className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <User className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Display name
                </Label>
                <Input
                  id="display_name"
                  value={profile.full_name}
                  onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                  placeholder="Enter display name"
                  className="h-9 rounded-lg bg-secondary/40 border-border text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 pt-1">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Mail className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Email</span>
                  </div>
                  <div className="text-xs font-mono text-foreground truncate">{user?.email}</div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Calendar className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Member since</span>
                  </div>
                  <div className="text-xs font-mono text-foreground">{memberSince}</div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border">
              <div className="bg-secondary/40 border border-border rounded-lg p-3">
                <div className="text-xs text-muted-foreground">Tests completed</div>
                <div className="text-xl font-medium tabular-nums text-foreground mt-1">{stats.testsCompleted}</div>
              </div>
              <div className="bg-secondary/40 border border-border rounded-lg p-3">
                <div className="text-xs text-muted-foreground">SRS documents</div>
                <div className="text-xl font-medium tabular-nums text-foreground mt-1">{stats.srsDocuments}</div>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                onClick={handleSaveProfile}
                disabled={saving}
                className="flex-1 h-9 rounded-lg bg-foreground text-background hover:bg-foreground/90 text-sm"
              >
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                    Saving
                  </>
                ) : (
                  "Save changes"
                )}
              </Button>
              <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1 h-9 rounded-lg text-sm">
                Cancel
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
