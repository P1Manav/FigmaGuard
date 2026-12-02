"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs"
import Header from "@/components/header"
import Footer from "@/components/footer"
import TestResultsView from "@/components/test-results-view"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function TestResultsPage() {
  const [testReport, setTestReport] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const params = useParams()
  const router = useRouter()
  const supabase = createClientComponentClient()

  useEffect(() => {
    fetchTestReport()
  }, [params.id])

  const fetchTestReport = async () => {
    try {
      const { data, error } = await supabase
        .from("test_reports")
        .select(`
          *,
          test_requests (*)
        `)
        .eq("id", params.id)
        .single()

      if (error) throw error
      if (!data) throw new Error("Test report not found")

      setTestReport(data)
    } catch (error: any) {
      console.error("Error fetching test report:", error)
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-6 w-6 text-muted-foreground animate-spin" />
          <p className="text-sm text-muted-foreground">Loading test results</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-6">
        <div className="text-center max-w-md space-y-3">
          <h1 className="text-xl font-medium">Unable to load report</h1>
          <p className="text-sm text-muted-foreground">{error}</p>
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            Go back
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Header />
      <main className="flex-1 pt-16">
        <TestResultsView testReport={testReport} />
      </main>
      <Footer />
    </div>
  )
}
