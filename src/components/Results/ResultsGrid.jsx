import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import ProductCard from './ProductCard.jsx'
import ReasoningPanel from './ReasoningPanel.jsx'
import SkeletonGrid from './SkeletonGrid.jsx'

/** @type {string} Scroll target when `onRefineSearch` is omitted */
const DEFAULT_FORM_ANCHOR_ID = 'fashion-input-form'

/**
 * @typedef {Object} Recommendation
 * @property {string} piece
 * @property {string} productName
 * @property {string} brand
 * @property {string} priceRange
 * @property {string[]} colors
 * @property {string} material
 * @property {string} fit
 * @property {string} buyLink
 * @property {string} [imageUrl]
 * @property {string} [availabilityNote]
 * @property {string} styleNote
 * @property {string} whySuitsYou
 */

/**
 * @typedef {Object} FashionResultData
 * @property {string} reasoning
 * @property {string[]} colorPalette
 * @property {Recommendation[]} recommendations
 */

/**
 * @param {{
 *   data: FashionResultData | null
 *   loading: boolean
 *   onStartOver?: () => void
 *   onRefineSearch?: () => void
 * }} props
 */
export default function ResultsGrid({
  data,
  loading,
  onStartOver,
  onRefineSearch,
}) {
  if (loading) {
    return <SkeletonGrid />
  }

  if (data == null) {
    return null
  }

  return (
    <AnimatePresence mode="wait">
      <ResultsSection
        key={stableResultsKey(data)}
        data={data}
        onStartOver={onStartOver}
        onRefineSearch={onRefineSearch}
      />
    </AnimatePresence>
  )
}

/**
 * @param {FashionResultData} data
 */
function stableResultsKey(data) {
  const n = Array.isArray(data.recommendations) ? data.recommendations.length : 0
  const head = String(data.reasoning ?? '').slice(0, 48)
  return `${head}::${n}`
}

/**
 * @param {{
 *   data: FashionResultData
 *   onStartOver?: () => void
 *   onRefineSearch?: () => void
 * }} props
 */
function ResultsSection({ data, onStartOver, onRefineSearch }) {
  const [showCards, setShowCards] = useState(false)

  const handleRefine = () => {
    if (onRefineSearch) {
      onRefineSearch()
      return
    }
    document
      .getElementById(DEFAULT_FORM_ANCHOR_ID)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto w-full max-w-6xl space-y-8 px-4 pb-14 pt-2 md:px-6"
    >
      <header className="space-y-3 text-center md:text-left">
        <div>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-white">
            Your Style Picks
          </h2>
          <p className="mt-1 text-sm text-fashion-400">
            Curated by AI · Personalized for you
          </p>
        </div>
        <div
          className="mx-auto h-px w-full max-w-2xl bg-gradient-to-r from-transparent via-fashion-500/70 to-transparent md:mx-0"
          aria-hidden
        />
      </header>

      <ReasoningPanel
        reasoning={data.reasoning}
        colorPalette={data.colorPalette}
        onTypingComplete={() => setShowCards(true)}
      />

      <AnimatePresence>
        {showCards ? (
          <motion.div
            key="product-grid"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-2"
          >
            {(data.recommendations ?? []).map((product, index) => (
              <ProductCard
                key={`${index}-${product.buyLink ?? ''}`}
                product={product}
                index={index}
              />
            ))}
          </motion.div>
        ) : null}
      </AnimatePresence>

      {showCards ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.35 }}
          className="flex flex-col gap-3 border-t border-slate-800/80 pt-8 sm:flex-row sm:items-center sm:justify-center sm:gap-4"
        >
          <button
            type="button"
            onClick={() => onStartOver?.()}
            className="rounded-xl border border-slate-600/80 bg-transparent px-5 py-2.5 text-sm font-semibold text-slate-200 transition-all duration-200 hover:border-slate-500 hover:bg-slate-800/60 hover:text-white"
            aria-label="Start over and clear recommendations"
          >
            Start Over
          </button>
          <button
            type="button"
            onClick={handleRefine}
            className="rounded-xl border border-fashion-600 bg-transparent px-5 py-2.5 text-sm font-semibold text-fashion-300 transition-all duration-200 hover:border-fashion-500 hover:bg-fashion-950/40 hover:text-fashion-100"
            aria-label="Refine search and scroll to form"
          >
            Refine Search
          </button>
        </motion.div>
      ) : null}
    </motion.section>
  )
}
