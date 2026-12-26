import { useState } from 'react'

interface Props {
  onFile: (text: string, name: string) => void
  onError: (message: string) => void
}

const MAX_BYTES = 5 * 1024 * 1024

export function DropZone({ onFile, onError }: Props) {
  const [dragging, setDragging] = useState(false)

  async function handleFile(file: File | undefined) {
    if (!file) return
    if (file.size > MAX_BYTES) {
      onError(`${file.name}: the file is larger than 5 MB.`)
      return
    }
    try {
      onFile(await file.text(), file.name)
    } catch {
      onError(`${file.name}: the file could not be read.`)
    }
  }

  return (
    <label
      onDragOver={(e) => {
        e.preventDefault()
        setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragging(false)
        void handleFile(e.dataTransfer.files[0])
      }}
      className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border border-dashed px-6 py-14 text-center transition-colors focus-within:ring-2 focus-within:ring-fg/40 ${
        dragging
          ? 'border-fg bg-subtle'
          : 'border-line bg-surface hover:border-muted'
      }`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-6 text-muted"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 16V4m0 0l-4 4m4-4l4 4" />
        <path d="M4 16v3a1 1 0 001 1h14a1 1 0 001-1v-3" />
      </svg>
      <span className="text-sm font-medium">Drop a trace .json file here</span>
      <span className="text-xs text-muted">
        or click to browse. Opens scrubtrace and OpenTelemetry (OTLP/JSON)
        traces. Nothing is uploaded.
      </span>
      <input
        type="file"
        accept=".json,application/json"
        className="sr-only"
        onChange={(e) => {
          void handleFile(e.target.files?.[0])
          e.target.value = ''
        }}
      />
    </label>
  )
}