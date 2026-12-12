import { useCallback, useEffect, useRef, useState } from 'react'

export function usePlayback(durationMs: number) {
  const [currentMs, setCurrentMs] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const timeRef = useRef(0)

  useEffect(() => {
    if (!playing) return

    let frame = 0
    let last = performance.now()

    const tick = (now: number) => {
      const next = Math.min(durationMs, timeRef.current + (now - last) * speed)
      last = now
      timeRef.current = next
      setCurrentMs(next)

      if (next >= durationMs) {
        setPlaying(false)
        return
      }
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, speed, durationMs])

  const seek = useCallback(
    (ms: number) => {
      const clamped = Math.max(0, Math.min(durationMs, ms))
      timeRef.current = clamped
      setCurrentMs(clamped)
    },
    [durationMs],
  )

  const toggle = useCallback(() => {
    if (!playing && timeRef.current >= durationMs) {
      timeRef.current = 0
      setCurrentMs(0)
    }
    setPlaying((p) => !p)
  }, [playing, durationMs])

  return { currentMs, playing, speed, setSpeed, seek, toggle }
}