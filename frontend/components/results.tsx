"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  CheckCircle,
  XCircle,
  AlertCircle,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Download,
  Filter,
} from "lucide-react"
import { cn } from "@/lib/utils"

export default function Results() {
  const [expanded, setExpanded] = useState<string[]>([])
  const [filter, setFilter] = useState<string>("all")

  const toggleExpand = (id: string) => {
    setExpanded((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  const testResults = [
    {
      id: "test-1",
      name: "Login Form Validation",
      status: "pass",
      description: "Verify that the login form validates email format correctly",
      details: "The login form correctly validates email format and shows appropriate error messages.",
    },
    {
      id: "test-2",
      name: "Color Contrast Ratio",
      status: "fail",
      description: "Check if text elements meet WCAG AA contrast requirements",
      details:
        "The button text (#FFFFFF) on background (#8A2BE2) has a contrast ratio of 2.94:1, which fails WCAG AA requirements of 4.5:1 for normal text.",
    },
    {
      id: "test-3",
      name: "Responsive Layout",
      status: "pass",
      description: "Verify that the layout adapts to different screen sizes",
      details: "The layout correctly adapts to mobile (320px), tablet (768px), and desktop (1280px) viewports.",
    },
    {
      id: "test-4",
      name: "Form Field Labels",
      status: "warning",
      description: "Check if all form fields have associated labels",
      details:
        "2 out of 5 form fields are missing explicit label associations. Consider adding proper label elements or aria-label attributes.",
    },
    {
      id: "test-5",
      name: "Navigation Menu",
      status: "pass",
      description: "Verify that navigation menu items match SRS requirements",
      details: "All required navigation items are present and correctly linked.",
    },
  ]

  const statusIcons = {
    pass: <CheckCircle className="h-4 w-4 text-[#4cc38a] shrink-0" strokeWidth={1.5} />,
    fail: <XCircle className="h-4 w-4 text-[#e5484d] shrink-0" strokeWidth={1.5} />,
    warning: <AlertCircle className="h-4 w-4 text-[#e5a00d] shrink-0" strokeWidth={1.5} />,
  }

  const statusDots = {
    pass: "bg-[#4cc38a]",
    fail: "bg-[#e5484d]",
    warning: "bg-[#e5a00d]",
  }

  const statusLabels = {
    pass: "Pass",
    fail: "Fail",
    warning: "Warning",
  }

  const filteredResults = filter === "all" ? testResults : testResults.filter((test) => test.status === filter)

  return (
    <section className="py-20">
      <div className="container px-6 mx-auto max-w-[1440px]">
        <div className="max-w-xl mb-10 space-y-2">
          <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-foreground">Test results</h2>
          <p className="text-sm sm:text-base text-muted-foreground">
            Inspect detailed test outcomes and requirement coverage.
          </p>
        </div>

        <div className="max-w-4xl">
          <div className="bg-card border border-border rounded-xl p-6 space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h3 className="text-base font-medium text-foreground">Test summary</h3>
                <p className="text-xs font-mono text-muted-foreground mt-0.5">figma.com/file/example-design</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  className="h-9 px-3 text-xs rounded-lg bg-foreground text-background hover:bg-foreground/90"
                  onClick={() => window.open("https://figma.com/file/example-design", "_blank")}
                >
                  <ExternalLink className="mr-1.5 h-3.5 w-3.5" strokeWidth={1.5} />
                  View live URL
                </Button>
                <Button variant="outline" size="sm" className="h-9 px-3 text-xs rounded-lg">
                  <Download className="mr-1.5 h-3.5 w-3.5 text-muted-foreground" strokeWidth={1.5} />
                  Download report
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-secondary/40 rounded-lg p-4 border border-border">
                <span className="text-xs text-muted-foreground">Total tests</span>
                <div className="text-2xl font-medium tabular-nums text-foreground mt-1">{testResults.length}</div>
              </div>
              <div className="bg-secondary/40 rounded-lg p-4 border border-border">
                <span className="text-xs text-muted-foreground">Passed</span>
                <div className="text-2xl font-medium tabular-nums text-[#4cc38a] mt-1">
                  {testResults.filter((test) => test.status === "pass").length}
                </div>
              </div>
              <div className="bg-secondary/40 rounded-lg p-4 border border-border">
                <span className="text-xs text-muted-foreground">Failed</span>
                <div className="text-2xl font-medium tabular-nums text-[#e5484d] mt-1">
                  {testResults.filter((test) => test.status === "fail").length}
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center">
              <h4 className="text-xs font-medium text-muted-foreground">Test cases</h4>
              <div className="flex items-center gap-2">
                <Filter className="h-3.5 w-3.5 text-muted-foreground" strokeWidth={1.5} />
                <select
                  className="bg-secondary border border-border rounded-md px-2 py-1 text-xs text-foreground focus:outline-none cursor-pointer"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  <option value="all">All results</option>
                  <option value="pass">Passed only</option>
                  <option value="fail">Failed only</option>
                  <option value="warning">Warnings only</option>
                </select>
              </div>
            </div>

            <div className="space-y-2.5">
              {filteredResults.map((test) => (
                <div key={test.id} className="border border-border rounded-lg overflow-hidden bg-card">
                  <div
                    className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-secondary/40 transition-colors duration-150"
                    onClick={() => toggleExpand(test.id)}
                  >
                    <div className="flex items-center gap-3">
                      {statusIcons[test.status as keyof typeof statusIcons]}
                      <span className="text-sm font-medium text-foreground">{test.name}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border border-border bg-secondary/50 text-xs font-mono text-muted-foreground">
                        <span className={cn("w-1.5 h-1.5 rounded-[1px]", statusDots[test.status as keyof typeof statusDots])} />
                        {statusLabels[test.status as keyof typeof statusLabels]}
                      </span>
                      {expanded.includes(test.id) ? (
                        <ChevronDown className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                      )}
                    </div>
                  </div>

                  {expanded.includes(test.id) && (
                    <div className="p-4 border-t border-border bg-secondary/20 space-y-2">
                      <p className="text-xs text-muted-foreground">{test.description}</p>
                      <div className="bg-card p-3 rounded-md border border-border text-xs font-mono text-foreground">
                        {test.details}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
