"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import TestResults from "@/components/test-results"
import WebPreview from "@/components/web-preview"
import { Loader2 } from "lucide-react"
import { getBackendUrl } from "@/lib/utils"

export default function TestDashboard() {
  const [activeTab, setActiveTab] = useState("all")
  const [isLoading, setIsLoading] = useState(true)
  const [testData, setTestData] = useState<any>(null)
  const searchParams = useSearchParams()

  const url = searchParams.get("url") || "https://example.com"
  const documentName = searchParams.get("document") || "requirements.pdf"
  const testRunId = searchParams.get("testRunId")

  useEffect(() => {
    let isCancelled = false
    let timer: ReturnType<typeof setTimeout> | null = null

    const fetchTestData = async () => {
      if (!testRunId) {
        setIsLoading(false)
        return
      }

      try {
        const response = await fetch(`${getBackendUrl()}/api/test-results/${testRunId}`)
        if (!response.ok) {
          throw new Error("Failed to fetch test results")
        }
        const payload = await response.json()
        const report = payload?.data || payload
        const status = report?.status

        if (!isCancelled) {
          if (status === "pending" || status === "running") {
            timer = setTimeout(fetchTestData, 3000)
          } else {
            setTestData(report?.report_data || report)
            setIsLoading(false)
          }
        }
      } catch (error) {
        console.error("Error fetching test data:", error)
        if (!isCancelled) {
          setIsLoading(false)
        }
      }
    }

    fetchTestData()

    return () => {
      isCancelled = true
      if (timer) clearTimeout(timer)
    }
  }, [testRunId])

  return (
    <section className="py-10">
      <div className="container px-6 mx-auto max-w-[1440px]">
        <div className="mb-8 space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-foreground">Test results</h1>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 text-xs font-mono text-muted-foreground">
            <span>Target: {url}</span>
            <span className="hidden sm:inline">·</span>
            <span>SRS: {documentName}</span>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="border-b border-border bg-secondary/40 px-4 overflow-x-auto">
              <TabsList className="h-12 bg-transparent gap-1">
                <TabsTrigger
                  value="all"
                  className="data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:border-border border border-transparent rounded-md px-3 text-xs"
                >
                  All tests
                </TabsTrigger>
                <TabsTrigger
                  value="functional"
                  className="data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:border-border border border-transparent rounded-md px-3 text-xs"
                >
                  Functional
                </TabsTrigger>
                <TabsTrigger
                  value="uiux"
                  className="data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:border-border border border-transparent rounded-md px-3 text-xs"
                >
                  UI / UX
                </TabsTrigger>
                <TabsTrigger
                  value="accessibility"
                  className="data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:border-border border border-transparent rounded-md px-3 text-xs"
                >
                  Accessibility
                </TabsTrigger>
                <TabsTrigger
                  value="compatibility"
                  className="data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:border-border border border-transparent rounded-md px-3 text-xs"
                >
                  Compatibility
                </TabsTrigger>
                <TabsTrigger
                  value="performance"
                  className="data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:border-border border border-transparent rounded-md px-3 text-xs"
                >
                  Performance
                </TabsTrigger>
              </TabsList>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center p-20">
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="h-6 w-6 text-muted-foreground animate-spin" />
                  <p className="text-sm font-medium text-foreground">Running Playwright verification</p>
                  <p className="text-xs text-muted-foreground">Polling for completed suite results</p>
                </div>
              </div>
            ) : (
              <div className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                  <div className="lg:col-span-2">
                    <WebPreview url={url} />
                  </div>
                  <div className="lg:col-span-3">
                    <TabsContent value="all" className="mt-0">
                      <TestResults testType="all" testData={testData?.all} />
                    </TabsContent>
                    <TabsContent value="functional" className="mt-0">
                      <TestResults testType="functional" testData={testData?.functional} />
                    </TabsContent>
                    <TabsContent value="uiux" className="mt-0">
                      <TestResults testType="uiux" testData={testData?.uiux} />
                    </TabsContent>
                    <TabsContent value="accessibility" className="mt-0">
                      <TestResults testType="accessibility" testData={testData?.accessibility} />
                    </TabsContent>
                    <TabsContent value="compatibility" className="mt-0">
                      <TestResults testType="compatibility" testData={testData?.compatibility} />
                    </TabsContent>
                    <TabsContent value="performance" className="mt-0">
                      <TestResults testType="performance" testData={testData?.performance} />
                    </TabsContent>
                  </div>
                </div>
              </div>
            )}
          </Tabs>
        </div>
      </div>
    </section>
  )
}
