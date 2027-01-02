import { ThemeToggle } from './ThemeToggle'

export function Header() {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <a
          href="/"
          className="flex items-center gap-2 font-mono text-sm font-semibold tracking-tight"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="size-5"
            fill="currentColor"
          >
            <rect x="1" y="9" width="18" height="2" rx="1" opacity="0.35" />
            <rect x="1" y="9" width="11" height="2" rx="1" />
            <circle cx="12" cy="10" r="3.5" />
          </svg>
          scrubtrace
        </a>
        <nav className="flex items-center gap-4 text-sm text-muted sm:gap-5">
          <a
            className="hidden transition-colors hover:text-fg sm:inline"
            href="https://github.com/DaveSimoes/scrubtrace#trace-format"
            target="_blank"
            rel="noreferrer"
          >
            Trace format
          </a>
          <a
            className="transition-colors hover:text-fg"
            href="https://github.com/DaveSimoes/scrubtrace"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  )
}