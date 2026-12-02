"use client"

import { useState, useEffect } from "react"
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  FileText,
  ExternalLink,
  Calendar,
  Download,
  Eye,
  Trash2,
  Plus,
} from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import Link from "next/link"
import { cn } from "@/lib/utils"

interface TestRequest {
  id: string
  srs_document_url: string
  target_url?: string
  generated_website_url?: string
  github_repo_url?: string
  vercel_deployment_url?: string
  user_arguments?: string
  created_at: string
  test_reports?: TestReport[]
}

interface TestReport {
  id: string
  status: string
  report_data: any
  created_at: string
}

export default function UserDashboard({ user }: { user: any }) {
  const [testRequests, setTestRequests] = useState<TestRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("overview")
  const supabase = createClientComponentClient()

  useEffect(() => {
    fetchTestRequests()
  }, [])

  const fetchTestRequests = async () => {
    try {
      const { data, error } = await supabase
        .from("test_requests")
        .select(`
          *,
          test_reports (*)
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })

      if (error) throw error
      setTestRequests(data || [])
    } catch (error) {
      console.error("Error fetching test requests:", error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusTag = (status: string) => {
    const config: Record<string, { label: string; dot: string }> = {
      completed: { label: "Completed", dot: "bg-[#4cc38a]" },
      running: { label: "Running", dot: "bg-primary" },
      pending: { label: "Pending", dot: "bg-[#e5a00d]" },
      failed: { label: "Failed", dot: "bg-[#e5484d]" },
    }
    const item = config[status] || { label: "Unknown", dot: "bg-muted-foreground" }
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border border-border bg-secondary/50 text-xs font-mono text-muted-foreground">
        <span className={cn("w-1.5 h-1.5 rounded-[1px]", item.dot)} />
        {item.label}
      </span>
    )
  }

  const downloadReport = async (reportId: string) => {
    try {
      const testReport = testRequests.flatMap((req) => req.test_reports || []).find((report) => report.id === reportId)
      if (!testReport) return

      const reportData = {
        testId: testReport.id,
        timestamp: testReport.created_at,
        status: testReport.status,
        results: testReport.report_data,
      }

      const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: "application/json" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `test-report-${reportId}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Error downloading report:", error)
    }
  }

  const deleteTestRequest = async (requestId: string) => {
    try {
      const { error } = await supabase.from("test_requests").delete().eq("id", requestId)
      if (error) throw error
      fetchTestRequests()
    } catch (error) {
      console.error("Error deleting test request:", error)
    }
  }

  const completedTests = testRequests.filter((req) =>
    req.test_reports?.some((report) => report.status === "completed"),
  ).length

  const pendingTests = testRequests.filter((req) =>
    req.test_reports?.some((report) => report.status === "pending" || report.status === "running"),
  ).length

  const failedTests = testRequests.filter((req) =>
    req.test_reports?.some((report) => report.status === "failed"),
  ).length

  return (
    <section className="py-10">
      <div className="container px-6 mx-auto max-w-[1440px]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-foreground">Dashboard</h1>
            <p className="text-sm text-muted-foreground mt-1 font-mono">{user.email}</p>
          </div>
          <Link href="/">
            <Button className="h-9 px-4 rounded-lg bg-foreground text-background hover:bg-foreground/90 font-medium">
              <Plus className="w-4 h-4 mr-2" strokeWidth={1.5} />
              New test run
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card className="bg-card border-border rounded-xl">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">Total runs</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-medium tabular-nums text-foreground">{testRequests.length}</div>
            </CardContent>
          </Card>
          <Card className="bg-card border-border rounded-xl">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">Completed</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-medium tabular-nums text-[#4cc38a]">{completedTests}</div>
            </CardContent>
          </Card>
          <Card className="bg-card border-border rounded-xl">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">Pending</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-medium tabular-nums text-[#e5a00d]">{pendingTests}</div>
            </CardContent>
          </Card>
          <Card className="bg-card border-border rounded-xl">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">Failed</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-medium tabular-nums text-[#e5484d]">{failedTests}</div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="inline-flex h-10 bg-secondary/50 border border-border rounded-lg p-1 mb-6">
            <TabsTrigger value="overview" className="rounded-md text-xs px-4">
              Overview
            </TabsTrigger>
            <TabsTrigger value="tests" className="rounded-md text-xs px-4">
              Test history
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6 mt-0">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-2 bg-card border-border rounded-xl">
                <CardHeader>
                  <CardTitle className="text-base font-medium">Recent runs</CardTitle>
                  <CardDescription className="text-xs">Latest verification jobs and report status</CardDescription>
                </CardHeader>
                <CardContent>
                  {testRequests.length === 0 ? (
                    <div className="py-8 text-center text-sm text-muted-foreground">
                      No test runs recorded yet
                    </div>
                  ) : (
                    <div className="divide-y divide-border border border-border rounded-lg">
                      {testRequests.slice(0, 5).map((request) => (
                        <div
                          key={request.id}
                          className="flex items-center justify-between gap-4 px-4 py-3"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-mono text-foreground truncate">
                              {request.target_url || request.generated_website_url || "Generated website"}
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {formatDistanceToNow(new Date(request.created_at), { addSuffix: true })}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {request.test_reports?.[0] && getStatusTag(request.test_reports[0].status)}
                            {request.test_reports?.[0]?.status === "completed" && (
                              <Link href={`/test-results/${request.test_reports[0].id}`}>
                                <Button size="sm" variant="outline" className="h-8 px-2.5 text-xs rounded-md">
                                  <Eye className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" strokeWidth={1.5} />
                                  View
                                </Button>
                              </Link>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="bg-card border-border rounded-xl">
                <CardHeader>
                  <CardTitle className="text-base font-medium">Quick actions</CardTitle>
                  <CardDescription className="text-xs">Launch a new verification run</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Link href="/" className="block">
                    <Button className="w-full h-10 rounded-lg bg-foreground text-background hover:bg-foreground/90 font-medium">
                      <Plus className="w-4 h-4 mr-2" strokeWidth={1.5} />
                      Start new test
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    className="w-full h-10 rounded-lg"
                    onClick={() => setActiveTab("tests")}
                  >
                    Browse all history
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="tests" className="space-y-4 mt-0">
            {loading ? (
              <div className="text-center py-12 text-sm text-muted-foreground">Loading test history</div>
            ) : testRequests.length === 0 ? (
              <Card className="bg-card border-border rounded-xl">
                <CardContent className="py-12 text-center space-y-3">
                  <FileText className="w-8 h-8 text-muted-foreground mx-auto" strokeWidth={1.5} />
                  <p className="text-base font-medium">No tests yet</p>
                  <p className="text-sm text-muted-foreground">Start your first test run to see results here</p>
                  <Link href="/" className="inline-block pt-2">
                    <Button className="h-9 px-4 rounded-lg bg-foreground text-background hover:bg-foreground/90">
                      <Plus className="w-4 h-4 mr-2" strokeWidth={1.5} />
                      Start new test
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              testRequests.map((request) => (
                <Card key={request.id} className="bg-card border-border rounded-xl">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <CardTitle className="text-base font-medium">
                          {request.target_url ? "Existing URL test" : "Generated website test"}
                        </CardTitle>
                        <CardDescription className="text-xs mt-0.5">
                          Created {formatDistanceToNow(new Date(request.created_at), { addSuffix: true })}
                        </CardDescription>
                      </div>
                      {request.test_reports?.[0] && getStatusTag(request.test_reports[0].status)}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <FileText className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                        <span>SRS document attached</span>
                      </div>
                      {request.target_url && (
                        <div className="flex items-center gap-2 min-w-0">
                          <ExternalLink className="w-4 h-4 text-muted-foreground shrink-0" strokeWidth={1.5} />
                          <a
                            href={request.target_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-mono text-primary hover:underline truncate"
                          >
                            {request.target_url}
                          </a>
                        </div>
                      )}
                      {request.generated_website_url && (
                        <div className="flex items-center gap-2 min-w-0">
                          <ExternalLink className="w-4 h-4 text-muted-foreground shrink-0" strokeWidth={1.5} />
                          <a
                            href={request.generated_website_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-mono text-primary hover:underline truncate"
                          >
                            {request.generated_website_url}
                          </a>
                        </div>
                      )}
                      {request.user_arguments && (
                        <div className="text-xs text-muted-foreground">
                          <span className="font-medium text-foreground">Prompt:</span> {request.user_arguments}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-border">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono tabular-nums">
                        <Calendar className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>{new Date(request.created_at).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {request.test_reports?.[0]?.status === "completed" && (
                          <>
                            <Link href={`/test-results/${request.test_reports[0].id}`}>
                              <Button size="sm" variant="outline" className="h-8 px-3 text-xs rounded-md">
                                <Eye className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" strokeWidth={1.5} />
                                View results
                              </Button>
                            </Link>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 px-3 text-xs rounded-md"
                              onClick={() => downloadReport(request.test_reports![0].id)}
                            >
                              <Download className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" strokeWidth={1.5} />
                              Download
                            </Button>
                          </>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => deleteTestRequest(request.id)}
                          className="h-8 w-8 p-0 rounded-md text-muted-foreground hover:text-[#e5484d]"
                          aria-label="Delete test request"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>
    </section>
  )
}
