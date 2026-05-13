import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Heart } from 'lucide-react'
import TypewriterText from '../UI/TypewriterText.jsx'

const MotionSparkles = motion.create(Heart)

function formatHex(color) {
  const s = String(color ?? '').trim()
  if (!s) return '#1e293b'
  return s.startsWith('#') ? s : `#${s}`
}

function colorTooltipLabel(hex) {
  const h = formatHex(hex).toUpperCase()
  const named = {
    '#FFFFFF': 'White',
    '#FFF': 'White',
    '#000000': 'Black',
    '#000': 'Black',
    '#1E3A8A': 'Navy',
    '#1E40AF': 'Royal blue',
    '#2563EB': 'Blue',
    '#3B82F6': 'Bright blue',
    '#60A5FA': 'Sky blue',
    '#93C5FD': 'Light blue',
    '#64748B': 'Slate',
    '#F8FAFC': 'Off white',
    '#F1F5F9': 'Mist white',
  }
  return named[h] ?? h
}

function ReasoningPanelLoaded({ reasoning, colorPalette, onTypingComplete }) {
  const [paletteVisible, setPaletteVisible] = useState(false)
  const swatches = Array.isArray(colorPalette) ? colorPalette.slice(0, 3) : []

  const handleTypingComplete = () => {
    setPaletteVisible(true)
    onTypingComplete?.()
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="reasoning-panel-surface rounded-2xl border border-fashion-800/70 bg-gradient-to-r from-slate-900 to-slate-800 p-6 md:p-8"
    >
      <div className="flex items-center justify-between gap-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-fashion-400">
        ♥ AI Style Analysis
        </p>
        <MotionSparkles
          className="h-5 w-5 shrink-0 text-fashion-300"
          aria-hidden
          animate={{
            opacity: [0.55, 1, 0.55],
            scale: [0.96, 1.12, 0.96],
          }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      <div className="mt-5">
        <TypewriterText
          text={reasoning}
          speed={18}
          onComplete={handleTypingComplete}
          className="text-base leading-relaxed text-slate-200"
        />
      </div>

      <AnimatePresence>
        {paletteVisible && swatches.length > 0 ? (
          <motion.div
            key="palette"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8"
          >
            <p className="mb-3 text-sm text-blue-300">Your Ideal Color Palette</p>
            <div className="flex flex-wrap items-center gap-4">
              {swatches.map((raw, i) => {
                const hex = formatHex(raw)
                return (
                  <motion.div
                    key={`${hex}-${i}`}
                    initial={{ opacity: 0, scale: 0.65, y: 6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{
                      delay: 0.08 + i * 0.12,
                      duration: 0.4,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="group relative"
                  >
                    <div
                      className="palette-swatch-pulse h-10 w-10 rounded-full border border-white/15 shadow-lg shadow-black/30 ring-2 ring-slate-900/80 transition-transform duration-200 group-hover:scale-105"
                      style={{ backgroundColor: hex }}
                      title={colorTooltipLabel(raw)}
                    />
                    <span className="pointer-events-none absolute -bottom-7 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-950/95 px-2 py-1 text-[10px] text-slate-200 opacity-0 shadow-md ring-1 ring-fashion-900/40 transition-opacity duration-150 group-hover:block group-hover:opacity-100">
                      {colorTooltipLabel(raw)}
                    </span>
                  </motion.div>
                )
              })}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div
        className="mt-10 h-px w-full bg-gradient-to-r from-fashion-800 via-transparent to-fashion-800"
        aria-hidden
      />
    </motion.div>
  )
}

/**
 * @param {{
 *   reasoning: string | null
 *   colorPalette?: string[]
 *   onTypingComplete?: () => void
 * }} props
 */
export default function ReasoningPanel({
  reasoning,
  colorPalette = [],
  onTypingComplete,
}) {
  const isWaiting = reasoning == null

  return (
    <div className="w-full">
      <AnimatePresence mode="wait">
        {isWaiting ? (
          <motion.div
            key="reasoning-loading"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="reasoning-panel-surface rounded-2xl border border-fashion-800/70 bg-gradient-to-r from-slate-900 to-slate-800 p-6 md:p-8"
          >
            <p className="text-center text-sm font-medium tracking-wide text-fashion-200">
              <span className="inline-flex items-center justify-center gap-2">
                <MotionSparkles
                  className="h-4 w-4 text-fashion-400"
                  aria-hidden
                  animate={{
                    opacity: [0.45, 1, 0.45],
                    scale: [0.92, 1.06, 0.92],
                  }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                />
                <span className="animate-pulse">Analyzing...</span>
              </span>
            </p>
          </motion.div>
        ) : (
          <ReasoningPanelLoaded
            key={reasoning}
            reasoning={reasoning}
            colorPalette={colorPalette}
            onTypingComplete={onTypingComplete}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
