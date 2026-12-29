import { useEffect, useRef } from 'react'

interface Handlers {
  onToggle: () => void
  onPrev: () => void
  onNext: () => void
}

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return (
    target.isContentEditable ||
    ['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName)
  )
}

function isPressable(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement && ['BUTTON', 'A'].includes(target.tagName)
  )
}

export function useShortcuts(handlers: Handlers) {
  const latest = useRef(handlers)

  useEffect(() => {
    latest.current = handlers
  })

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      if (isTyping(event.target)) return

      switch (event.key) {
        case ' ':
          if (isPressable(event.target)) return
          event.preventDefault()
          latest.current.onToggle()
          break
        case 'k':
        case 'K':
          latest.current.onToggle()
          break
        case 'ArrowLeft':
        case 'j':
        case 'J':
          event.preventDefault()
          latest.current.onPrev()
          break
        case 'ArrowRight':
        case 'l':
        case 'L':
          event.preventDefault()
          latest.current.onNext()
          break
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])
}