export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-6 text-xs text-muted">
        <span>Runs entirely in your browser. Files are never uploaded.</span>
        <span>
          MIT licensed ·{' '}
          <a
            className="underline underline-offset-2 transition-colors hover:text-fg"
            href="https://github.com/DaveSimoes/scrubtrace"
            target="_blank"
            rel="noreferrer"
          >
            Source
          </a>
        </span>
      </div>
    </footer>
  )
}