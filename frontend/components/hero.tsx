"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Upload, LinkIcon, Play, ExternalLink, Code2, Github, Cloud, Loader2 } from "lucide-react"
import { cn, getBackendUrl } from "@/lib/utils"
import { useRouter } from "next/navigation"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs"
import { Checkbox } from "@/components/ui/checkbox"
import { toast } from "sonner"

export default function Hero() {
  const [url, setUrl] = useState("")
  const [file, setFile] = useState<File | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [testMode, setTestMode] = useState<"existing" | "generate">("existing")
  const [userArguments, setUserArguments] = useState("")
  const [githubToken, setGithubToken] = useState("")
  const [vercelToken, setVercelToken] = useState("")
  const [selectedTestTypes, setSelectedTestTypes] = useState<string[]>([
    "functional",
    "uiux",
    "accessibility",
    "compatibility",
    "performance",
  ])

  const router = useRouter()
  const supabase = createClientComponentClient()

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
    }
  }

  const handleTestTypeChange = (type: string, checked: boolean) => {
    setSelectedTestTypes((prev) => (checked ? [...prev, type] : prev.filter((t) => t !== type)))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    if (!file) {
      toast.error("Please upload an SRS document")
      setIsLoading(false)
      return
    }

    if (selectedTestTypes.length === 0) {
      toast.error("Select at least one test suite")
      setIsLoading(false)
      return
    }

    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      toast.error("Sign in with Google to run tests")
      setIsLoading(false)
      return
    }

    const backendUrl = getBackendUrl()
    const formData = new FormData()
    formData.append("srs_document", file)
    selectedTestTypes.forEach((type) => formData.append("test_types[]", type))

    let endpoint = ""
    let redirectUrl = ""

    if (testMode === "existing") {
      if (!url) {
        toast.error("Enter a Figma or website URL")
        setIsLoading(false)
        return
      }
      formData.append("target_url", url)
      endpoint = `${backendUrl}/api/test`
      redirectUrl = `/dashboard?url=${encodeURIComponent(url)}&document=${encodeURIComponent(file.name)}`
    } else {
      if (!userArguments) {
        toast.error("Provide generation instructions for the website")
        setIsLoading(false)
        return
      }
      if (!githubToken || !vercelToken) {
        toast.error("Provide both GitHub and Vercel tokens")
        setIsLoading(false)
        return
      }
      formData.append("user_arguments", userArguments)
      formData.append("github_token", githubToken)
      formData.append("vercel_token", vercelToken)
      endpoint = `${backendUrl}/api/generate-and-test`
      redirectUrl = `/dashboard?document=${encodeURIComponent(file.name)}`
    }

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.message || `Request failed with status ${response.status}`)
      }

      const result = await response.json()

      if (result.success) {
        const finalUrl = result.deployed_url || url
        router.push(`${redirectUrl}&url=${encodeURIComponent(finalUrl)}&testRunId=${result.test_run_id}`)
      } else {
        toast.error(result.message || "Failed to start test run")
      }
    } catch (error: any) {
      console.error("Failed to submit test run:", error)
      toast.error(error.message || `Could not reach backend at ${backendUrl}`)
    } finally {
      setIsLoading(false)
    }
  }

  const testTypesOptions = [
    { id: "functional", label: "Functional", code: "FN-01" },
    { id: "uiux", label: "UI / UX", code: "UX-02" },
    { id: "accessibility", label: "Accessibility", code: "A11Y-03" },
    { id: "compatibility", label: "Compatibility", code: "CB-04" },
    { id: "performance", label: "Performance", code: "PF-05" },
  ]

  const sampleChecks = [
    { req: "REQ-1.1", name: "Login form email validation", suite: "Functional", status: "pass" },
    { req: "REQ-2.4", name: "Primary button contrast >= 4.5:1", suite: "Accessibility", status: "pass" },
    { req: "REQ-3.1", name: "Responsive grid at 375px and 1280px", suite: "UI / UX", status: "pass" },
    { req: "REQ-4.2", name: "First Contentful Paint under 1.8s", suite: "Performance", status: "warn" },
  ]

  return (
    <section className="pt-28 pb-20 md:pt-32 md:pb-24">
      <div className="container px-6 mx-auto max-w-[1440px]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start animate-enter">
          <div className="lg:col-span-5 lg:pt-4 space-y-8">
            <div className="space-y-4">
              <h1 className="text-4xl sm:text-5xl font-medium tracking-[-0.03em] leading-[1.06] text-foreground">
                Validate designs against requirements
              </h1>
              <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-[34rem]">
                Upload an SRS document and point FigmaGuard at a live URL or Figma design. Automated Playwright suites
                verify functional, accessibility, and layout compliance.
              </p>
            </div>

            <div className="border border-border rounded-xl bg-card overflow-hidden">
              <div className="px-4 py-3 border-b border-border flex items-center justify-between bg-secondary/40">
                <span className="text-xs font-mono text-muted-foreground">Verification matrix</span>
                <span className="text-xs font-mono text-muted-foreground tabular-nums">4 checks</span>
              </div>
              <div className="divide-y divide-border">
                {sampleChecks.map((item) => (
                  <div key={item.req} className="px-4 py-3 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={cn(
                          "w-1.5 h-1.5 rounded-[1px] shrink-0",
                          item.status === "pass" ? "bg-[#4cc38a]" : "bg-[#e5a00d]",
                        )}
                      />
                      <span className="font-mono text-xs text-muted-foreground tabular-nums shrink-0">{item.req}</span>
                      <span className="text-sm text-foreground truncate">{item.name}</span>
                    </div>
                    <span className="text-xs font-mono text-muted-foreground shrink-0">{item.suite}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="bg-card border border-border rounded-xl p-6">
              <div className="flex items-center justify-between pb-5 mb-5 border-b border-border">
                <div>
                  <h2 className="text-base font-medium text-foreground">New verification run</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Attach an SRS file and select the suites to execute
                  </p>
                </div>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  {selectedTestTypes.length}/5 suites
                </span>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <Label htmlFor="srs-upload" className="text-sm font-medium mb-2 block text-foreground">
                    SRS document
                  </Label>
                  <div
                    className={cn(
                      "border border-dashed rounded-lg p-5 text-center transition-colors duration-150",
                      file ? "border-primary bg-primary/5" : "border-border hover:border-foreground/25 bg-secondary/30",
                    )}
                  >
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Upload className="h-5 w-5 text-muted-foreground" strokeWidth={1.5} />
                      <div className="text-sm text-muted-foreground">
                        {file ? (
                          <p className="font-medium text-foreground font-mono text-xs">{file.name}</p>
                        ) : (
                          <p className="text-xs">PDF or DOCX specification document</p>
                        )}
                      </div>
                      <input
                        id="srs-upload"
                        type="file"
                        className="hidden"
                        accept=".pdf,.docx"
                        onChange={handleFileChange}
                        aria-label="Upload SRS"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => document.getElementById("srs-upload")?.click()}
                        className="h-8 px-3 text-xs rounded-md"
                      >
                        {file ? "Change file" : "Select file"}
                      </Button>
                    </div>
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium mb-2 block text-foreground">Testing mode</Label>
                  <RadioGroup
                    defaultValue="existing"
                    value={testMode}
                    onValueChange={(value: "existing" | "generate") => setTestMode(value)}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                  >
                    <label
                      htmlFor="mode-existing"
                      className={cn(
                        "flex items-center gap-2.5 p-3 rounded-lg border cursor-pointer transition-colors duration-150",
                        testMode === "existing"
                          ? "border-primary bg-primary/5 text-foreground"
                          : "border-border bg-secondary/30 text-muted-foreground hover:text-foreground",
                      )}
                    >
                      <RadioGroupItem value="existing" id="mode-existing" />
                      <span className="text-sm font-medium">Test existing URL</span>
                    </label>
                    <label
                      htmlFor="mode-generate"
                      className={cn(
                        "flex items-center gap-2.5 p-3 rounded-lg border cursor-pointer transition-colors duration-150",
                        testMode === "generate"
                          ? "border-primary bg-primary/5 text-foreground"
                          : "border-border bg-secondary/30 text-muted-foreground hover:text-foreground",
                      )}
                    >
                      <RadioGroupItem value="generate" id="mode-generate" />
                      <span className="text-sm font-medium">Generate website from SRS</span>
                    </label>
                  </RadioGroup>
                </div>

                {testMode === "existing" && (
                  <div>
                    <Label htmlFor="url-input" className="text-sm font-medium mb-2 block text-foreground">
                      Figma or website URL
                    </Label>
                    <div className="relative">
                      <LinkIcon
                        className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
                        strokeWidth={1.5}
                      />
                      <Input
                        id="url-input"
                        type="url"
                        placeholder="https://example.com"
                        className="pl-9 h-10 rounded-lg bg-secondary/40 border-border font-mono text-sm"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                      />
                    </div>
                  </div>
                )}

                {testMode === "generate" && (
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="user-arguments" className="text-sm font-medium mb-2 block text-foreground">
                        Generation prompt
                      </Label>
                      <Input
                        id="user-arguments"
                        type="text"
                        placeholder="Describe layout, theme, and required pages"
                        className="h-10 rounded-lg bg-secondary/40 border-border text-sm"
                        value={userArguments}
                        onChange={(e) => setUserArguments(e.target.value)}
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="github-token" className="text-sm font-medium mb-2 block text-foreground">
                          GitHub token
                        </Label>
                        <div className="relative">
                          <Github
                            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
                            strokeWidth={1.5}
                          />
                          <Input
                            id="github-token"
                            type="password"
                            placeholder="ghp_..."
                            className="pl-9 h-10 rounded-lg bg-secondary/40 border-border font-mono text-sm"
                            value={githubToken}
                            onChange={(e) => setGithubToken(e.target.value)}
                          />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="vercel-token" className="text-sm font-medium mb-2 block text-foreground">
                          Vercel token
                        </Label>
                        <div className="relative">
                          <Cloud
                            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
                            strokeWidth={1.5}
                          />
                          <Input
                            id="vercel-token"
                            type="password"
                            placeholder="Vercel API token"
                            className="pl-9 h-10 rounded-lg bg-secondary/40 border-border font-mono text-sm"
                            value={vercelToken}
                            onChange={(e) => setVercelToken(e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <Label className="text-sm font-medium mb-2 block text-foreground">Test suites</Label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {testTypesOptions.map((option) => (
                      <label
                        key={option.id}
                        htmlFor={`test-type-${option.id}`}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-border bg-secondary/30 cursor-pointer hover:bg-secondary/60 transition-colors duration-150"
                      >
                        <div className="flex items-center gap-2">
                          <Checkbox
                            id={`test-type-${option.id}`}
                            checked={selectedTestTypes.includes(option.id)}
                            onCheckedChange={(checked) => handleTestTypeChange(option.id, checked as boolean)}
                          />
                          <span className="text-xs font-medium text-foreground">{option.label}</span>
                        </div>
                        <span className="text-[11px] font-mono text-muted-foreground">{option.code}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <Button
                    type="submit"
                    className="flex-1 h-11 rounded-lg bg-foreground text-background hover:bg-foreground/90 font-medium transition-colors duration-150"
                    disabled={
                      isLoading ||
                      !file ||
                      selectedTestTypes.length === 0 ||
                      (testMode === "existing" && !url) ||
                      (testMode === "generate" && (!userArguments || !githubToken || !vercelToken))
                    }
                  >
                    {isLoading ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
                        {testMode === "existing" ? "Running tests" : "Generating and deploying"}
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        {testMode === "existing" ? (
                          <Play className="h-4 w-4" strokeWidth={1.5} />
                        ) : (
                          <Code2 className="h-4 w-4" strokeWidth={1.5} />
                        )}
                        {testMode === "existing" ? "Run test" : "Generate and test"}
                      </span>
                    )}
                  </Button>

                  {url && testMode === "existing" && (
                    <Button
                      type="button"
                      variant="outline"
                      className="h-11 px-4 rounded-lg"
                      onClick={() => window.open(url, "_blank")}
                    >
                      <ExternalLink className="mr-2 h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                      Open URL
                    </Button>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
