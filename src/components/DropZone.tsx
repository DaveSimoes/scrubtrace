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
      className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed p-10 text-center focus-within:ring-2 focus-within:ring-violet-400 ${
        dragging
          ? 'border-violet-400 bg-violet-500/10'
          : 'border-slate-700 bg-slate-900 hover:border-slate-500'
      }`}
    >
      <span className="text-sm font-semibold text-slate-100">
        Drop a trace .json file here
      </span>
      <span className="text-xs text-slate-400">
        or click to choose a file. It never leaves your browser.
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