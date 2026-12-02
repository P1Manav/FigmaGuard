import Link from "next/link"
import { Linkedin, Mail, Github } from "lucide-react"

export default function Footer() {
  const currentYear = new Date().getFullYear()
  const githubRepoUrl = "https://github.com/P1Manav/FigmaGuard"
  const linkedinUrl = "https://www.linkedin.com/in/manavdprajapati/"
  const gmailUrl = "mailto:maxprajapati606@gmail.com"

  return (
    <footer className="border-t border-border bg-background py-10">
      <div className="container px-6 mx-auto max-w-[1440px]">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-md bg-foreground text-background flex items-center justify-center">
                <span className="font-mono font-medium text-xs tracking-tight">FG</span>
              </div>
              <span className="font-medium text-base tracking-tight text-foreground">FigmaGuard</span>
            </Link>
            <p className="text-xs text-muted-foreground">
              Automated verification for Figma designs and web applications against SRS documents.
            </p>
          </div>

          <ul className="flex items-center gap-5">
            <li>
              <Link
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-colors duration-150"
                aria-label="LinkedIn Profile"
              >
                <Linkedin className="h-4 w-4" strokeWidth={1.5} />
              </Link>
            </li>
            <li>
              <Link
                href={gmailUrl}
                className="text-muted-foreground hover:text-foreground transition-colors duration-150"
                aria-label="Send an Email"
              >
                <Mail className="h-4 w-4" strokeWidth={1.5} />
              </Link>
            </li>
            <li>
              <Link
                href={githubRepoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-colors duration-150"
                aria-label="GitHub Repository"
              >
                <Github className="h-4 w-4" strokeWidth={1.5} />
              </Link>
            </li>
          </ul>
        </div>

        <div className="border-t border-border mt-8 pt-6 flex items-center justify-between text-xs text-muted-foreground">
          <span>&copy; {currentYear} FigmaGuard</span>
          <span className="font-mono">SRS · Playwright</span>
        </div>
      </div>
    </footer>
  )
}
