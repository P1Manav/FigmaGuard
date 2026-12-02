"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  CheckCircle,
  XCircle,
  AlertCircle,
  Code,
  Eye,
  FileText,
  Monitor,
  Terminal,
  Download,
  Filter,
  ChevronDown,
  ChevronRight,
} from "lucide-react"

type TestResult = {
  id: string
  name: string
  status: "pass" | "fail" | "warning"
  type: "functional" | "uiux" | "accessibility" | "compatibility" | "performance"
  description: string
  details: string
  srsReference: string
}

type TestResultsProps = {
  testData?: TestResult[]
  testType: "all" | TestResult["type"]
}

const TestResults = ({ testData = [], testType }: TestResultsProps) => {
  const [expanded, setExpanded] = useState<string[]>([])
  const [filter, setFilter] = useState<"all" | "pass" | "fail" | "warning">("all")

  const toggleExpand = (id: string) => {
    setExpanded((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  const currentResults = testData
  const filteredResults =
    filter === "all" ? currentResults : currentResults.filter((test) => test.status === filter)

  const statusIcons: Record<TestResult["status"], JSX.Element> = {
    pass: <CheckCircle className="h-4 w-4 text-[#4cc38a] shrink-0" strokeWidth={1.5} />,
    fail: <XCircle className="h-4 w-4 text-[#e5484d] shrink-0" strokeWidth={1.5} />,
    warning: <AlertCircle className="h-4 w-4 text-[#e5a00d] shrink-0" strokeWidth={1.5} />,
  }

  const statusDots: Record<TestResult["status"], string> = {
    pass: "bg-[#4cc38a]",
    fail: "bg-[#e5484d]",
    warning: "bg-[#e5a00d]",
  }

  const statusLabels: Record<TestResult["status"], string> = {
    pass: "Pass",
    fail: "Fail",
    warning: "Warning",
  }

  const typeIcons: Record<TestResult["type"], JSX.Element> = {
    functional: <Code className="h-3.5 w-3.5" strokeWidth={1.5} />,
    uiux: <Eye className="h-3.5 w-3.5" strokeWidth={1.5} />,
    accessibility: <FileText className="h-3.5 w-3.5" strokeWidth={1.5} />,
    compatibility: <Monitor className="h-3.5 w-3.5" strokeWidth={1.5} />,
    performance: <Terminal className="h-3.5 w-3.5" strokeWidth={1.5} />,
  }

  const totalTests = currentResults.length
  const passedTests = currentResults.filter((test) => test.status === "pass").length
  const failedTests = currentResults.filter((test) => test.status === "fail").length
  const warningTests = currentResults.filter((test) => test.status === "warning").length

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(currentResults, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `figmaguard-${testType}-results.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <h3 className="text-base font-medium text-foreground">
          {testType === "all"
            ? "All test results"
            : testType === "uiux"
              ? "UI / UX test results"
              : `${testType.charAt(0).toUpperCase() + testType.slice(1)} test results`}
        </h3>
        <Button variant="outline" size="sm" onClick={handleExport} className="h-8 px-3 text-xs rounded-md">
          <Download className="mr-1.5 h-3.5 w-3.5 text-muted-foreground" strokeWidth={1.5} />
          Export JSON
        </Button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-secondary/40 rounded-lg p-3 border border-border">
          <div className="text-xs text-muted-foreground">Total</div>
          <div className="text-xl font-medium tabular-nums text-foreground mt-1">{totalTests}</div>
        </div>
        <div className="bg-secondary/40 rounded-lg p-3 border border-border">
          <div className="text-xs text-muted-foreground">Passed</div>
          <div className="text-xl font-medium tabular-nums text-[#4cc38a] mt-1">{passedTests}</div>
        </div>
        <div className="bg-secondary/40 rounded-lg p-3 border border-border">
          <div className="text-xs text-muted-foreground">Failed</div>
          <div className="text-xl font-medium tabular-nums text-[#e5484d] mt-1">{failedTests}</div>
        </div>
        <div className="bg-secondary/40 rounded-lg p-3 border border-border">
          <div className="text-xs text-muted-foreground">Warnings</div>
          <div className="text-xl font-medium tabular-nums text-[#e5a00d] mt-1">{warningTests}</div>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <h4 className="text-xs font-medium text-muted-foreground">Test cases</h4>
        <div className="flex items-center gap-2">
          <Filter className="h-3.5 w-3.5 text-muted-foreground" strokeWidth={1.5} />
          <label htmlFor="filter" className="sr-only">
            Filter results
          </label>
          <select
            id="filter"
            className="bg-secondary border border-border rounded-md px-2 py-1 text-xs text-foreground focus:outline-none cursor-pointer"
            value={filter}
            onChange={(e) => setFilter(e.target.value as "all" | "pass" | "fail" | "warning")}
          >
            <option value="all">All results</option>
            <option value="pass">Passed only</option>
            <option value="fail">Failed only</option>
            <option value="warning">Warnings only</option>
          </select>
        </div>
      </div>

      <div className="space-y-2 max-h-[560px] overflow-y-auto pr-1">
        {filteredResults.length > 0 ? (
          filteredResults.map((test) => (
            <div
              key={test.id}
              className="border border-border rounded-lg overflow-hidden bg-card"
            >
              <div
                className="flex items-center justify-between gap-3 px-4 py-3 cursor-pointer hover:bg-secondary/40 transition-colors duration-150"
                onClick={() => toggleExpand(test.id)}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {statusIcons[test.status]}
                  <span className="text-sm font-medium text-foreground truncate">{test.name}</span>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {testType === "all" && (
                    <span className="hidden sm:flex items-center gap-1 text-xs text-muted-foreground">
                      {typeIcons[test.type]}
                      <span>{test.type === "uiux" ? "UI/UX" : test.type.charAt(0).toUpperCase() + test.type.slice(1)}</span>
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border border-border bg-secondary/50 text-xs font-mono text-muted-foreground">
                    <span className={cn("w-1.5 h-1.5 rounded-[1px]", statusDots[test.status])} />
                    {statusLabels[test.status]}
                  </span>
                  {expanded.includes(test.id) ? (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                  )}
                </div>
              </div>

              {expanded.includes(test.id) && (
                <div className="p-4 border-t border-border bg-secondary/20 space-y-3">
                  <p className="text-xs text-muted-foreground leading-relaxed">{test.description}</p>
                  <div className="bg-card p-3 rounded-md border border-border text-xs font-mono text-foreground leading-relaxed">
                    {test.details}
                  </div>
                  <div className="text-xs font-mono text-muted-foreground">
                    SRS reference: {test.srsReference}
                  </div>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="text-center py-10 text-sm text-muted-foreground border border-border rounded-lg">
            No test results match the current filter
          </div>
        )}
      </div>
    </div>
  )
}

export default TestResults
