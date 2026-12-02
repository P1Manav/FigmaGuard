"use client"

import { FileText, LinkIcon, Code, CheckCircle } from "lucide-react"

export default function TestingProcess() {
  const steps = [
    {
      number: "01",
      icon: <FileText className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />,
      title: "Upload SRS document",
      description: "Attach your Software Requirements Specification in PDF or DOCX format.",
    },
    {
      number: "02",
      icon: <LinkIcon className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />,
      title: "Target URL or generate",
      description: "Point to a Figma design or live site, or generate and deploy one from the SRS.",
    },
    {
      number: "03",
      icon: <Code className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />,
      title: "Automated execution",
      description: "Playwright runs functional, UI, accessibility, compatibility, and performance suites.",
    },
    {
      number: "04",
      icon: <CheckCircle className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />,
      title: "Inspect results",
      description: "Review requirement-level pass and fail details in the dashboard or export JSON.",
    },
  ]

  return (
    <section id="how-it-works" className="py-20 border-t border-border bg-card/30">
      <div className="container px-6 mx-auto max-w-[1440px]">
        <div className="max-w-xl mb-12 space-y-2">
          <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-foreground">
            How it works
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground">
            Four steps from requirement specification to verified report.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step) => (
            <div key={step.number} className="bg-card border border-border rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-muted-foreground tabular-nums">Step {step.number}</span>
                <div className="w-8 h-8 rounded-lg bg-secondary border border-border flex items-center justify-center">
                  {step.icon}
                </div>
              </div>
              <div className="space-y-1.5">
                <h3 className="text-base font-medium text-foreground">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
