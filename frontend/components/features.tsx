import { FileCheck, Layers, BarChart3, Zap, Fingerprint, Shield } from "lucide-react"

export default function Features() {
  const features = [
    {
      code: "01",
      icon: <FileCheck className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />,
      title: "Automated test case generation",
      description: "Extract structured test cases directly from PDF and DOCX requirement specifications.",
    },
    {
      code: "02",
      icon: <Layers className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />,
      title: "SRS compliance check",
      description: "Verify that implemented flows and UI elements match every requirement in your specification.",
    },
    {
      code: "03",
      icon: <BarChart3 className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />,
      title: "Structured JSON reports",
      description: "Inspect pass, fail, and warning breakdowns per suite and export raw JSON reports.",
    },
    {
      code: "04",
      icon: <Zap className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />,
      title: "UI and responsive checks",
      description: "Validate typography, element placement, and layout behavior across desktop and mobile viewports.",
    },
    {
      code: "05",
      icon: <Fingerprint className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />,
      title: "Accessibility validation",
      description: "Audit image alt text, heading hierarchy, form label associations, and color contrast.",
    },
    {
      code: "06",
      icon: <Shield className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />,
      title: "Cross-browser compatibility",
      description: "Run headless Playwright checks to catch rendering and script regressions before release.",
    },
  ]

  return (
    <section id="features" className="py-20 border-t border-border">
      <div className="container px-6 mx-auto max-w-[1440px]">
        <div className="max-w-xl mb-12 space-y-2">
          <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-foreground">
            Verification coverage
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground">
            Five automated Playwright suites mapped directly to your specification requirements.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => (
            <div
              key={feature.code}
              className="bg-card border border-border rounded-xl p-6 flex flex-col justify-between gap-4"
            >
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center border border-border">
                  {feature.icon}
                </div>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">{feature.code}</span>
              </div>
              <div className="space-y-1.5">
                <h3 className="text-base font-medium text-foreground">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
