import { startTransition, useEffect, useRef, useState } from 'react'

const CURSOR_HIDE_DELAY_MS = 300

/**
 * @param {{
 *   text: string
 *   speed?: number
 *   onComplete?: () => void
 *   className?: string
 * }} props
 */
export default function TypewriterText({
  text,
  speed = 18,
  onComplete,
  className = '',
}) {
  const [displayedText, setDisplayedText] = useState('')
  const [showCursor, setShowCursor] = useState(true)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  useEffect(() => {
    let intervalId
    let hideCursorTimeoutId
    let cancelled = false

    const safeSpeed = Math.max(Number(speed) || 0, 1)

    const finish = () => {
      clearTimeout(hideCursorTimeoutId)
      onCompleteRef.current?.()
      hideCursorTimeoutId = window.setTimeout(() => {
        if (!cancelled) setShowCursor(false)
      }, CURSOR_HIDE_DELAY_MS)
    }

    if (typeof text !== 'string' || text.length === 0) {
      startTransition(() => {
        setDisplayedText('')
        setShowCursor(false)
        onCompleteRef.current?.()
      })
      return () => {
        cancelled = true
      }
    }

    startTransition(() => {
      setDisplayedText('')
      setShowCursor(true)
    })

    let index = 0
    intervalId = window.setInterval(() => {
      if (cancelled) return
      index += 1
      const next = text.slice(0, index)
      setDisplayedText(next)
      if (index >= text.length) {
        clearInterval(intervalId)
        intervalId = undefined
        finish()
      }
    }, safeSpeed)

    return () => {
      cancelled = true
      if (intervalId !== undefined) clearInterval(intervalId)
      clearTimeout(hideCursorTimeoutId)
    }
  }, [text, speed])

  return (
    <p className={className}>
      {displayedText}
      {showCursor ? (
        <span className="typewriter-cursor ml-px select-none" aria-hidden>
          |
        </span>
      ) : null}
    </p>
  )
}
