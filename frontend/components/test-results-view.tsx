"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  CheckCircle,
  XCircle,
  AlertCircle,
  Download,
  ExternalLink,
  Calendar,
  ChevronDown,
  ChevronRight,
} from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { cn } from "@/lib/utils"

interface TestResultsViewProps {
  testReport: {
    id: string
    status: string
    report_data: any
    created_at: string
    test_requests: {
      target_url?: string
      generated_website_url?: string
      srs_document_url: string
      user_arguments?: string
    }
  }
}

export default function TestResultsView({ testReport }: TestResultsViewProps) {
  const [expandedTests, setExpandedTests] = useState<string[]>([])
  const [activeTab, setActiveTab] = useState("all")

  const toggleExpanded = (testId: string) => {
    setExpandedTests((prev) => (prev.includes(testId) ? prev.filter((id) => id !== testId) : [...prev, testId]))
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pass":
        return <CheckCircle className="h-4 w-4 text-[#4cc38a] shrink-0" strokeWidth={1.5} />
      case "fail":
        return <XCircle className="h-4 w-4 text-[#e5484d] shrink-0" strokeWidth={1.5} />
      case "warning":
        return <AlertCircle className="h-4 w-4 text-[#e5a00d] shrink-0" strokeWidth={1.5} />
      default:
        return <AlertCircle className="h-4 w-4 text-muted-foreground shrink-0" strokeWidth={1.5} />
    }
  }

  const getStatusTag = (status: string) => {
    const map: Record<string, { label: string; dot: string }> = {
      pass: { label: "Pass", dot: "bg-[#4cc38a]" },
      fail: { label: "Fail", dot: "bg-[#e5484d]" },
      warning: { label: "Warning", dot: "bg-[#e5a00d]" },
      completed: { label: "Completed", dot: "bg-[#4cc38a]" },
      running: { label: "Running", dot: "bg-primary" },
      pending: { label: "Pending", dot: "bg-[#e5a00d]" },
    }
    const item = map[status] || { label: status.charAt(0).toUpperCase() + status.slice(1), dot: "bg-muted-foreground" }
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border border-border bg-secondary/50 text-xs font-mono text-muted-foreground">
        <span className={cn("w-1.5 h-1.5 rounded-[1px]", item.dot)} />
        {item.label}
      </span>
    )
  }

  const downloadReport = () => {
    const reportData = {
      testId: testReport.id,
      url: testReport.test_requests.target_url || testReport.test_requests.generated_website_url,
      timestamp: testReport.created_at,
      results: testReport.report_data,
    }

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `test-report-${testReport.id}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const testUrl = testReport.test_requests.target_url || testReport.test_requests.generated_website_url
  const allTests: any[] = testReport.report_data?.all || []
  const functionalTests: any[] = testReport.report_data?.functional || []
  const uiuxTests: any[] = testReport.report_data?.uiux || []
  const accessibilityTests: any[] = testReport.report_data?.accessibility || []
  const compatibilityTests: any[] = testReport.report_data?.compatibility || []
  const performanceTests: any[] = testReport.report_data?.performance || []

  const renderTestList = (tests: any[]) => (
    <div className="space-y-3">
      {tests.map((test) => (
        <Card key={test.id} className="bg-card border-border rounded-xl overflow-hidden">
          <CardHeader
            className="cursor-pointer hover:bg-secondary/40 transition-colors duration-150 py-4"
            onClick={() => toggleExpanded(test.id)}
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                {getStatusIcon(test.status)}
                <div className="min-w-0">
                  <CardTitle className="text-sm font-medium text-foreground truncate">{test.name}</CardTitle>
                  <CardDescription className="text-xs truncate mt-0.5">{test.description}</CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                {getStatusTag(test.status)}
                {expandedTests.includes(test.id) ? (
                  <ChevronDown className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                ) : (
                  <ChevronRight className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                )}
              </div>
            </div>
          </CardHeader>
          {expandedTests.includes(test.id) && (
            <CardContent className="border-t border-border bg-secondary/20 pt-4">
              <div className="space-y-3">
                <div>
                  <h4 className="text-xs font-medium text-muted-foreground mb-1">Details</h4>
                  <p className="text-xs font-mono text-foreground leading-relaxed bg-card p-3 rounded-md border border-border">
                    {test.details}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-muted-foreground">
                  {test.srsReference && <span>SRS: {test.srsReference}</span>}
                  {test.type && <span>Suite: {test.type}</span>}
                </div>
              </div>
            </CardContent>
          )}
        </Card>
      ))}
    </div>
  )

  return (
    <section className="py-10">
      <div className="container px-6 mx-auto max-w-[1440px]">
        <div className="mb-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <h1 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-foreground">Test results</h1>
              <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground font-mono">
                {testUrl && (
                  <a
                    href={testUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-primary hover:underline truncate max-w-md"
                  >
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                    <span className="truncate">{testUrl}</span>
                  </a>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" strokeWidth={1.5} />
                  {formatDistanceToNow(new Date(testReport.created_at), { addSuffix: true })}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button onClick={downloadReport} variant="outline" size="sm" className="h-9 px-3 text-xs rounded-lg">
                <Download className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" strokeWidth={1.5} />
                Download JSON
              </Button>
              {testUrl && (
                <Button asChild size="sm" className="h-9 px-3 text-xs rounded-lg bg-foreground text-background hover:bg-foreground/90">
                  <a href={testUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-3.5 h-3.5 mr-1.5" strokeWidth={1.5} />
                    View live site
                  </a>
                </Button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <Card className="bg-card border-border rounded-xl">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground">Total tests</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-medium tabular-nums text-foreground">{allTests.length}</div>
              </CardContent>
            </Card>
            <Card className="bg-card border-border rounded-xl">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground">Passed</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-medium tabular-nums text-[#4cc38a]">
                  {allTests.filter((t: any) => t.status === "pass").length}
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card border-border rounded-xl">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground">Failed</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-medium tabular-nums text-[#e5484d]">
                  {allTests.filter((t: any) => t.status === "fail").length}
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card border-border rounded-xl">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground">Warnings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-medium tabular-nums text-[#e5a00d]">
                  {allTests.filter((t: any) => t.status === "warning").length}
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card border-border rounded-xl">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground">Run status</CardTitle>
              </CardHeader>
              <CardContent>{getStatusTag(testReport.status)}</CardContent>
            </Card>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="inline-flex h-10 bg-secondary/50 border border-border rounded-lg p-1 overflow-x-auto max-w-full">
            <TabsTrigger value="all" className="rounded-md text-xs px-3">
              All tests
            </TabsTrigger>
            <TabsTrigger value="functional" className="rounded-md text-xs px-3">
              Functional
            </TabsTrigger>
            <TabsTrigger value="uiux" className="rounded-md text-xs px-3">
              UI / UX
            </TabsTrigger>
            <TabsTrigger value="accessibility" className="rounded-md text-xs px-3">
              Accessibility
            </TabsTrigger>
            <TabsTrigger value="compatibility" className="rounded-md text-xs px-3">
              Compatibility
            </TabsTrigger>
            <TabsTrigger value="performance" className="rounded-md text-xs px-3">
              Performance
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-6">
            {allTests.length > 0 ? (
              renderTestList(allTests)
            ) : (
              <div className="text-center py-10 text-sm text-muted-foreground border border-border rounded-xl">
                No test results available
              </div>
            )}
          </TabsContent>

          <TabsContent value="functional" className="mt-6">
            {functionalTests.length > 0 ? (
              renderTestList(functionalTests)
            ) : (
              <div className="text-center py-10 text-sm text-muted-foreground border border-border rounded-xl">
                No functional test results available
              </div>
            )}
          </TabsContent>

          <TabsContent value="uiux" className="mt-6">
            {uiuxTests.length > 0 ? (
              renderTestList(uiuxTests)
            ) : (
              <div className="text-center py-10 text-sm text-muted-foreground border border-border rounded-xl">
                No UI/UX test results available
              </div>
            )}
          </TabsContent>

          <TabsContent value="accessibility" className="mt-6">
            {accessibilityTests.length > 0 ? (
              renderTestList(accessibilityTests)
            ) : (
              <div className="text-center py-10 text-sm text-muted-foreground border border-border rounded-xl">
                No accessibility test results available
              </div>
            )}
          </TabsContent>

          <TabsContent value="compatibility" className="mt-6">
            {compatibilityTests.length > 0 ? (
              renderTestList(compatibilityTests)
            ) : (
              <div className="text-center py-10 text-sm text-muted-foreground border border-border rounded-xl">
                No compatibility test results available
              </div>
            )}
          </TabsContent>

          <TabsContent value="performance" className="mt-6">
            {performanceTests.length > 0 ? (
              renderTestList(performanceTests)
            ) : (
              <div className="text-center py-10 text-sm text-muted-foreground border border-border rounded-xl">
                No performance test results available
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </section>
  )
}
