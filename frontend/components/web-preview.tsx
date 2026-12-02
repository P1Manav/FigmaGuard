"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Maximize2, Minimize2, RefreshCw, Smartphone, Tablet, Monitor } from "lucide-react"
import { cn } from "@/lib/utils"

interface WebPreviewProps {
  url: string
}

export default function WebPreview({ url }: WebPreviewProps) {
  const [viewMode, setViewMode] = useState<"desktop" | "tablet" | "mobile">("desktop")
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  const handleRefresh = () => {
    setIsLoading(true)
    setReloadKey((k) => k + 1)
    setTimeout(() => setIsLoading(false), 600)
  }

  return (
    <div
      className={cn(
        "bg-card border border-border rounded-xl overflow-hidden flex flex-col",
        isFullscreen ? "fixed inset-4 z-50" : "h-full",
      )}
    >
      <div className="border-b border-border bg-secondary/40 px-4 py-2.5 flex items-center justify-between">
        <span className="text-xs font-medium text-foreground">Web preview</span>
        <div className="flex items-center gap-1">
          <div className="hidden sm:flex items-center gap-1 mr-1">
            <Button
              variant="ghost"
              size="icon"
              className={cn("h-7 w-7 rounded-md", viewMode === "mobile" && "bg-secondary text-foreground")}
              onClick={() => setViewMode("mobile")}
              aria-label="Mobile View"
            >
              <Smartphone className="h-3.5 w-3.5" strokeWidth={1.5} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className={cn("h-7 w-7 rounded-md", viewMode === "tablet" && "bg-secondary text-foreground")}
              onClick={() => setViewMode("tablet")}
              aria-label="Tablet View"
            >
              <Tablet className="h-3.5 w-3.5" strokeWidth={1.5} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className={cn("h-7 w-7 rounded-md", viewMode === "desktop" && "bg-secondary text-foreground")}
              onClick={() => setViewMode("desktop")}
              aria-label="Desktop View"
            >
              <Monitor className="h-3.5 w-3.5" strokeWidth={1.5} />
            </Button>
          </div>
          <Button variant="ghost" size="icon" className="h-7 w-7 rounded-md" onClick={handleRefresh} aria-label="Refresh">
            <RefreshCw className={cn("h-3.5 w-3.5", isLoading && "animate-spin")} strokeWidth={1.5} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 rounded-md"
            onClick={() => setIsFullscreen(!isFullscreen)}
            aria-label="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" strokeWidth={1.5} /> : <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.5} />}
          </Button>
        </div>
      </div>
      <div className="relative bg-background h-[500px] overflow-hidden flex-1">
        <div
          className={cn(
            "absolute inset-0 flex items-center justify-center",
            viewMode === "mobile" && "w-[375px] mx-auto border-x border-border",
            viewMode === "tablet" && "w-[768px] mx-auto border-x border-border",
          )}
        >
          <iframe
            key={reloadKey}
            src={url}
            className="w-full h-full border-0 bg-white"
            title="Web Preview"
            sandbox="allow-same-origin allow-scripts"
            loading="lazy"
          />
        </div>
        {isLoading && (
          <div className="absolute inset-0 bg-background/70 flex items-center justify-center">
            <RefreshCw className="h-5 w-5 text-muted-foreground animate-spin" strokeWidth={1.5} />
          </div>
        )}
      </div>
    </div>
  )
}
