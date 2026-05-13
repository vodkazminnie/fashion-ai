import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { LightRays } from '@/components/UI/light-rays'
import InputForm from './components/InputForm/InputForm.jsx'
import ResultsGrid from './components/Results/ResultsGrid.jsx'
import { useFashionRecommendation } from './hooks/useFashionRecommendation.js'

const heroContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.12, delayChildren: 0.05 },
  },
}

const heroItem = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
}

function readApiKey() {
  const raw = import.meta.env.VITE_GEMINI_API_KEY
  return typeof raw === 'string' ? raw.trim() : ''
}

export default function App() {
  const { recommendations, loading, error, getRecommendations, reset } =
    useFashionRecommendation()
  const [errorDismissed, setErrorDismissed] = useState(false)
  const [successToastOpen, setSuccessToastOpen] = useState(false)
  const prevRecommendations = useRef(/** @type {typeof recommendations} */ (null))

  const apiKey = readApiKey()
  const showApiKeyBanner =
    apiKey === '' || apiKey === 'your_api_key_here'

  const handleSubmit = useCallback(
    (userProfile) => {
      setErrorDismissed(false)
      getRecommendations(userProfile)
    },
    [getRecommendations]
  )

  const handleStartOver = useCallback(() => {
    setErrorDismissed(false)
    reset()
  }, [reset])

  useEffect(() => {
    if (!recommendations) {
      prevRecommendations.current = null
      return
    }
    if (prevRecommendations.current === null) {
      setSuccessToastOpen(true)
      const t = window.setTimeout(() => setSuccessToastOpen(false), 3000)
      prevRecommendations.current = recommendations
      return () => window.clearTimeout(t)
    }
    prevRecommendations.current = recommendations
  }, [recommendations])

  const showErrorToast = Boolean(error) && !errorDismissed

  const mainPadTop = showApiKeyBanner
    ? 'pt-36 md:pt-40'
    : 'pt-24 md:pt-28'

  const formScrollClass = showApiKeyBanner
    ? 'scroll-mt-40 md:scroll-mt-44'
    : 'scroll-mt-28 md:scroll-mt-32'

  return (
    <div className="relative min-h-svh overflow-x-hidden font-sans text-fashion-100">
      {/* Background */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        aria-hidden
        style={{
          background:
            'linear-gradient(165deg, #020817 0%, #0a0f1e 42%, #0f172a 100%)',
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 120% 55% at 50% 0%, rgba(59, 130, 246, 0.15) 0%, transparent 60%)',
          }}
        />
        <LightRays
          className="rounded-none"
          count={8}
          color="rgba(96, 165, 250, 0.32)"
          blur={42}
          speed={16}
          length="130vh"
        />
      </div>

      <div className="relative z-10 flex min-h-svh flex-col">
        <header
          className="fixed inset-x-0 top-0 z-50 border-b border-slate-800/50 bg-slate-950/70 backdrop-blur-md"
          aria-label="Main navigation"
        >
          <div className="relative mx-auto flex h-20 max-w-6xl items-center justify-between px-4 md:px-6">
            <div className="flex items-center gap-0 font-display text-lg font-semibold tracking-tight text-white md:text-xl">
              <img
                src="/slimpickinslogo.png"
                alt=""
                className="h-16 w-16 object-contain"
                aria-hidden
              />
              <span className="-ml-2">SlimPickins AI</span>
            </div>
            <p className="hidden text-xs font-medium tracking-wide text-slate-500 sm:block">
             By Vamini Verma & Navya Yadav
            </p>
            {loading ? (
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-0.5 overflow-hidden bg-slate-800/60"
                aria-hidden
              >
                <motion.div
                  className="h-full w-full origin-left bg-gradient-to-r from-fashion-700 via-fashion-400 to-fashion-600"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                  style={{ transformOrigin: '0% 50%' }}
                />
              </div>
            ) : null}
          </div>

          {showApiKeyBanner ? (
            <div
              role="status"
              className="border-t border-amber-900/40 bg-amber-950/50 px-4 py-2 text-center text-xs font-medium leading-snug text-amber-100/95"
            >
              API key not configured. Add{' '}
              <span className="font-mono text-amber-50">VITE_GEMINI_API_KEY</span>{' '}
              to your <span className="font-mono">.env</span> file.
            </div>
          ) : null}
        </header>

        <main
          className={`mx-auto w-full max-w-4xl flex-1 px-4 pb-16 md:px-6 ${mainPadTop}`}
        >
          <motion.section
            className="mx-auto max-w-3xl pb-10 text-center md:pb-14"
            variants={heroContainer}
            initial="hidden"
            animate="show"
          >
            <motion.h1
              variants={heroItem}
              className="font-display text-4xl font-semibold leading-[1.1] tracking-tight text-white md:text-6xl"
            >
              Dress for{' '}
              <span className="italic text-fashion-400">who you are.</span>
            </motion.h1>
            <motion.p
              variants={heroItem}
              className="mx-auto mt-5 max-w-xl text-pretty text-lg leading-relaxed text-slate-400 md:text-xl md:leading-relaxed"
            >
              AI-powered fashion recommendations tailored to your body, style,
              and vibe.
            </motion.p>
          </motion.section>

          <div id="fashion-input-form" className={formScrollClass}>
            <InputForm onSubmit={handleSubmit} loading={loading} />
          </div>

          <div className="mt-14 md:mt-16">
            <ResultsGrid
              data={recommendations}
              loading={loading}
              onStartOver={handleStartOver}
            />
          </div>
        </main>

        <footer className="relative border-t border-slate-800/40 bg-slate-950/20 py-6 text-center text-xs text-slate-600">
          Made with ♥ by <a href="https://www.linkedin.com/in/vaminiverma/" target="_blank" rel="noopener noreferrer" className="text-fashion-400 hover:underline">Vamini</a>
        </footer>
      </div>

      <AnimatePresence>
        {showErrorToast ? (
          <motion.div
            key="error-toast"
            role="alert"
            initial={{ opacity: 0, x: 48 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className="fixed bottom-5 right-4 z-[60] flex max-w-sm items-start gap-3 rounded-xl border border-red-800/80 bg-red-950/95 px-4 py-3 shadow-2xl shadow-black/40 backdrop-blur-md md:bottom-8 md:right-8"
          >
            <p className="flex-1 text-sm leading-snug text-red-200">{error}</p>
            <button
              type="button"
              onClick={() => setErrorDismissed(true)}
              className="rounded-lg p-1 text-red-300/90 transition-colors hover:bg-red-900/60 hover:text-white"
              aria-label="Dismiss error notification"
            >
              <X className="h-4 w-4" strokeWidth={2.25} />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {successToastOpen ? (
          <motion.div
            key="success-toast"
            role="status"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 32 }}
            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
            className={`fixed right-4 z-[60] max-w-xs rounded-xl border border-emerald-800/70 bg-emerald-950/95 px-4 py-3 text-sm font-medium text-emerald-100 shadow-xl shadow-black/35 backdrop-blur-md md:right-8 ${
              showApiKeyBanner ? 'top-40 md:top-44' : 'top-24 md:top-28'
            }`}
          >
            ✦ Recommendations Ready
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
