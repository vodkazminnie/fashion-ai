import { memo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'

const PIECE_EMOJI = {
  tshirt: '👕',
  shirt: '👔',
  jeans: '👖',
  pants: '👖',
  sneakers: '👟',
  shoes: '👟',
  watch: '⌚',
  jacket: '🧥',
  coat: '🧥',
  dress: '👗',
  skirt: '👗',
  shorts: '🩳',
  hat: '🧢',
  bag: '👜',
  default: '✨',
}

function normalizeKey(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

const PIECE_DISPLAY = {
  tshirt: 'T-Shirt',
}

function formatPieceLabel(piece) {
  const raw = String(piece || 'Item').trim()
  const key = normalizeKey(raw)
  const emoji = PIECE_EMOJI[key] ?? PIECE_EMOJI.default
  if (PIECE_DISPLAY[key]) {
    return { emoji, label: PIECE_DISPLAY[key] }
  }
  const words = raw
    .replace(/[-_]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
  const label = words.length ? words.join(' ') : 'Item'
  return { emoji, label }
}

function ProductCard({ product, index }) {
  const [whyOpen, setWhyOpen] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 767px)').matches
      : false
  )
  const { emoji, label } = formatPieceLabel(product.piece)

  const availability =
    typeof product.availabilityNote === 'string'
      ? product.availabilityNote.trim()
      : ''

  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.45,
        delay: index * 0.1,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{
        scale: 1.01,
        borderLeftColor: '#60a5fa',
        boxShadow:
          '0 10px 15px -3px rgba(30, 58, 138, 0.35), 0 4px 6px -4px rgba(30, 58, 138, 0.2)',
      }}
      className="flex flex-col gap-3 rounded-2xl border border-slate-700/50 border-l-4 border-l-fashion-300 bg-slate-800/70 p-5 shadow-sm transition-shadow duration-200"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-fashion-950 px-3 py-1 text-xs font-medium text-fashion-300">
          <span aria-hidden>{emoji}</span>
          {label}
        </span>
        <span className="shrink-0 text-right text-sm font-semibold text-fashion-400">
          {product.priceRange}
        </span>
      </div>

      {availability ? (
        <p className="text-xs leading-relaxed text-emerald-300/90">{availability}</p>
      ) : null}

      <div>
        <h3 className="font-display text-lg font-semibold leading-snug text-white">
          {product.productName}
        </h3>
        <p className="mt-0.5 text-sm text-blue-400">{product.brand}</p>
      </div>

      <dl className="grid grid-cols-1 gap-x-3 gap-y-2 text-xs md:grid-cols-2">
        <div>
          <dt className="text-slate-400">Material</dt>
          <dd className="text-slate-200">{product.material}</dd>
        </div>
        <div>
          <dt className="text-slate-400">Fit</dt>
          <dd className="text-slate-200">{product.fit}</dd>
        </div>
      </dl>

      <div className="border-t border-slate-700/50 pt-1">
        <button
          type="button"
          onClick={() => setWhyOpen((o) => !o)}
          className="flex w-full items-center justify-between gap-2 py-1 text-left text-xs font-medium text-fashion-400 transition-colors hover:text-fashion-300"
          aria-expanded={whyOpen}
          aria-controls={`why-suits-${index}`}
          aria-label="Toggle why this outfit works for you"
        >
          <span>✦ Why this works for you</span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
              whyOpen ? 'rotate-180' : ''
            }`}
            aria-hidden
          />
        </button>
        <AnimatePresence initial={false}>
          {whyOpen ? (
            <motion.div
              key="why-body"
              id={`why-suits-${index}`}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <p className="pt-2 text-sm italic leading-relaxed text-slate-300">
                {product.whySuitsYou}
              </p>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <p className="text-xs italic leading-relaxed text-slate-400">
        <span aria-hidden>💡 </span>
        {product.styleNote}
      </p>

      <a
        href={product.buyLink}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Shop ${product.productName} on retailer site`}
        className="mt-auto block w-full rounded-xl border border-fashion-600 bg-transparent py-2.5 text-center text-sm font-semibold text-fashion-400 transition-colors duration-200 hover:bg-fashion-600 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fashion-500"
      >
        Shop Now →
      </a>
    </motion.article>
  )
}

export default memo(ProductCard)
