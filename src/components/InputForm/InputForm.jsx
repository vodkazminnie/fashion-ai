import { memo, useCallback, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Loader2 } from 'lucide-react'

const GENDERS = ['Male', 'Female', 'Non-binary', 'Prefer not to say']

const SKIN_OPTIONS = [
  { label: 'Fair', swatch: '#fce7d4' },
  { label: 'Light', swatch: '#e8c4a8' },
  { label: 'Medium', swatch: '#c68642' },
  { label: 'Tan', swatch: '#a5653c' },
  { label: 'Dark', swatch: '#6b3a1f' },
  { label: 'Deep', swatch: '#3d2317' },
]

const OUTFIT_TYPES = [
  'Casual',
  'Formal',
  'Smart Casual',
  'Streetwear',
  'Traditional',
  'Party',
  'Office',
  'Gym',
]

function parseClothingPieces(raw) {
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
}

/**
 * @param {{ onSubmit: (profile: { gender: string, skinComplexion: string, height: string, age: string, outfitType: string, clothingPieces: string[], extraInfo: string }) => void, loading: boolean }} props
 */
function InputForm({ onSubmit, loading }) {
  const [gender, setGender] = useState('')
  const [skinComplexion, setSkinComplexion] = useState('')
  const [height, setHeight] = useState('')
  const [age, setAge] = useState('')
  const [outfitType, setOutfitType] = useState('')
  const [clothingRaw, setClothingRaw] = useState('')
  const [extraInfo, setExtraInfo] = useState('')
  const [formError, setFormError] = useState('')
  const [clothingFieldError, setClothingFieldError] = useState('')

  const genderRefs = useRef(/** @type {(HTMLButtonElement | null)[]} */ ([]))
  const skinRefs = useRef(/** @type {(HTMLButtonElement | null)[]} */ ([]))

  const focusGenderIndex = useCallback((nextIndex) => {
    const len = GENDERS.length
    const i = ((nextIndex % len) + len) % len
    setGender(GENDERS[i])
    genderRefs.current[i]?.focus()
  }, [])

  const focusSkinIndex = useCallback((nextIndex) => {
    const len = SKIN_OPTIONS.length
    const i = ((nextIndex % len) + len) % len
    setSkinComplexion(SKIN_OPTIONS[i].label)
    skinRefs.current[i]?.focus()
  }, [])

  const onGenderGroupKeyDown = useCallback(
    (e) => {
      const i = GENDERS.indexOf(gender)
      const start = i === -1 ? 0 : i
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault()
        focusGenderIndex(start + 1)
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault()
        focusGenderIndex(start - 1)
      } else if (e.key === 'Home') {
        e.preventDefault()
        focusGenderIndex(0)
      } else if (e.key === 'End') {
        e.preventDefault()
        focusGenderIndex(GENDERS.length - 1)
      }
    },
    [gender, focusGenderIndex]
  )

  const onSkinGroupKeyDown = useCallback(
    (e) => {
      const labels = SKIN_OPTIONS.map((s) => s.label)
      const i = labels.indexOf(skinComplexion)
      const start = i === -1 ? 0 : i
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault()
        focusSkinIndex(start + 1)
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault()
        focusSkinIndex(start - 1)
      } else if (e.key === 'Home') {
        e.preventDefault()
        focusSkinIndex(0)
      } else if (e.key === 'End') {
        e.preventDefault()
        focusSkinIndex(SKIN_OPTIONS.length - 1)
      }
    },
    [skinComplexion, focusSkinIndex]
  )

  const handleSubmit = (e) => {
    e.preventDefault()
    setFormError('')
    setClothingFieldError('')

    const pieces = parseClothingPieces(clothingRaw)
    let hasError = false

    if (!gender) {
      setFormError('Please select your gender.')
      hasError = true
    }

    if (pieces.length === 0) {
      setClothingFieldError(
        'Add at least one clothing item, separated by commas.'
      )
      hasError = true
    }

    if (!outfitType) {
      if (!hasError) setFormError('Please select an outfit type.')
      hasError = true
    }

    if (hasError) return

    onSubmit({
      gender,
      skinComplexion: skinComplexion || '',
      height: height.trim(),
      age: age === '' ? '' : String(age),
      outfitType,
      clothingPieces: pieces,
      extraInfo: extraInfo.trim(),
    })
  }

  const pillBase =
    'rounded-xl border px-4 py-2.5 text-sm font-medium transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-fashion-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900'

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto w-full max-w-full md:max-w-xl"
    >
      <form
        onSubmit={handleSubmit}
        aria-labelledby="input-form-title"
        className="rounded-2xl border border-slate-700/80 bg-slate-900/80 p-6 shadow-xl backdrop-blur-sm transition-all duration-200 focus-within:border-fashion-500/40 focus-within:shadow-[0_0_0_1px_rgba(59,130,246,0.25),0_0_32px_rgba(37,99,235,0.15)] sm:p-8"
      >
        <h2
          id="input-form-title"
          className="mb-1 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl"
        >
          Tell Us About You
        </h2>
        <p className="mb-8 font-sans text-sm text-blue-300/80">
          A few details help us tailor picks to your look and lifestyle.
        </p>

        <div className="space-y-8 font-sans">
          {/* Gender */}
          <div>
            <p
              id="gender-group-label"
              className="mb-3 text-xs font-semibold uppercase tracking-widest text-blue-300"
            >
              Gender
            </p>
            <div
              role="radiogroup"
              aria-labelledby="gender-group-label"
              onKeyDown={onGenderGroupKeyDown}
              className="flex flex-wrap gap-2"
            >
              {GENDERS.map((g, idx) => {
                const active = gender === g
                const tabIndex =
                  active || (!gender && idx === 0) ? 0 : -1
                return (
                  <button
                    key={g}
                    ref={(el) => {
                      genderRefs.current[idx] = el
                    }}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    tabIndex={tabIndex}
                    aria-label={`Gender: ${g}`}
                    onClick={() => setGender(g)}
                    className={`${pillBase} ${
                      active
                        ? 'border-fashion-500 bg-fashion-600 text-white shadow-md shadow-fashion-900/40'
                        : 'border-slate-600 bg-slate-800 text-slate-200 hover:border-slate-500 hover:bg-slate-800/90'
                    }`}
                  >
                    {g}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Skin complexion */}
          <div>
            <p
              id="skin-group-label"
              className="mb-3 text-xs font-semibold uppercase tracking-widest text-blue-300"
            >
              Skin complexion
            </p>
            <div
              role="radiogroup"
              aria-labelledby="skin-group-label"
              onKeyDown={onSkinGroupKeyDown}
              className="flex flex-wrap gap-2"
            >
              {SKIN_OPTIONS.map(({ label, swatch }, idx) => {
                const active = skinComplexion === label
                const tabIndex =
                  active || (!skinComplexion && idx === 0) ? 0 : -1
                return (
                  <button
                    key={label}
                    ref={(el) => {
                      skinRefs.current[idx] = el
                    }}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    tabIndex={tabIndex}
                    aria-label={`Skin complexion: ${label}`}
                    onClick={() => setSkinComplexion(label)}
                    className={`${pillBase} inline-flex items-center gap-2 ${
                      active
                        ? 'border-fashion-500 bg-fashion-600 text-white shadow-md shadow-fashion-900/40'
                        : 'border-slate-600 bg-slate-800 text-slate-200 hover:border-slate-500 hover:bg-slate-800/90'
                    }`}
                  >
                    <span
                      className="h-4 w-4 shrink-0 rounded-full border border-white/20 shadow-inner"
                      style={{ backgroundColor: swatch }}
                      aria-hidden
                    />
                    {label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Height + Age — stack on mobile */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <label
                htmlFor="height"
                className="mb-2 block text-xs font-semibold uppercase tracking-widest text-blue-300"
              >
                Height
              </label>
              <input
                id="height"
                type="text"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                placeholder={'e.g. 5\'8" or 172cm'}
                autoComplete="off"
                className="w-full rounded-xl border border-slate-600 bg-slate-800 px-4 py-3 text-white placeholder:text-slate-500 outline-none transition-all duration-200 focus:border-fashion-500 focus:ring-1 focus:ring-fashion-500/50"
              />
            </div>

            <div>
              <label
                htmlFor="age"
                className="mb-2 block text-xs font-semibold uppercase tracking-widest text-blue-300"
              >
                Age
              </label>
              <input
                id="age"
                type="number"
                min={13}
                max={99}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="e.g. 24"
                className="w-full rounded-xl border border-slate-600 bg-slate-800 px-4 py-3 text-white placeholder:text-slate-500 outline-none transition-all duration-200 focus:border-fashion-500 focus:ring-1 focus:ring-fashion-500/50 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
            </div>
          </div>

          {/* Outfit type */}
          <div>
            <p
              id="outfit-group-label"
              className="mb-3 text-xs font-semibold uppercase tracking-widest text-blue-300"
            >
              Outfit type
            </p>
            <p id="outfit-hint" className="mb-2 text-xs text-slate-400">
              Select one
            </p>
            <div
              role="radiogroup"
              aria-labelledby="outfit-group-label"
              aria-describedby="outfit-hint"
              className="flex flex-wrap gap-2"
            >
              {OUTFIT_TYPES.map((o) => {
                const active = outfitType === o
                return (
                  <button
                    key={o}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    tabIndex={0}
                    aria-label={`Outfit type: ${o}`}
                    onClick={() => setOutfitType(o)}
                    onKeyDown={(ev) => {
                      if (ev.key === ' ' || ev.key === 'Enter') {
                        ev.preventDefault()
                        setOutfitType(o)
                      }
                    }}
                    className={`${pillBase} ${
                      active
                        ? 'border-fashion-500 bg-fashion-600 text-white shadow-md shadow-fashion-900/40'
                        : 'border-slate-600 bg-slate-800 text-slate-200 hover:border-slate-500 hover:bg-slate-800/90'
                    }`}
                  >
                    {o}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Clothing pieces */}
          <div>
            <label
              htmlFor="clothing"
              className="mb-2 block text-xs font-semibold uppercase tracking-widest text-blue-300"
            >
              What are you looking for?
            </label>
            <input
              id="clothing"
              type="text"
              value={clothingRaw}
              onChange={(e) => {
                setClothingRaw(e.target.value)
                if (clothingFieldError) setClothingFieldError('')
              }}
              placeholder="e.g. tshirt, jeans, sneakers, watch"
              aria-invalid={Boolean(clothingFieldError)}
              aria-describedby={
                clothingFieldError ? 'clothing-hint clothing-error' : 'clothing-hint'
              }
              autoComplete="off"
              className="w-full rounded-xl border border-slate-600 bg-slate-800 px-4 py-3 text-white placeholder:text-slate-500 outline-none transition-all duration-200 focus:border-fashion-500 focus:ring-1 focus:ring-fashion-500/50"
            />
            <p id="clothing-hint" className="mt-2 text-xs text-slate-400">
              Separate items with commas
            </p>
            {clothingFieldError ? (
              <p id="clothing-error" className="mt-2 text-sm text-red-400" role="alert">
                {clothingFieldError}
              </p>
            ) : null}
          </div>

          {/* Extra info */}
          <div>
            <label
              htmlFor="extra"
              className="mb-2 block text-xs font-semibold uppercase tracking-widest text-blue-300"
            >
              Anything else? (optional)
            </label>
            <textarea
              id="extra"
              rows={3}
              value={extraInfo}
              onChange={(e) => setExtraInfo(e.target.value)}
              placeholder="e.g. I prefer oversized fits, I have a slim build, budget is ₹1000–₹3000"
              className="w-full resize-y rounded-xl border border-slate-600 bg-slate-800 px-4 py-3 text-white placeholder:text-slate-500 outline-none transition-all duration-200 focus:border-fashion-500 focus:ring-1 focus:ring-fashion-500/50"
            />
          </div>

          {formError ? (
            <p className="text-sm text-red-400" role="alert">
              {formError}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            aria-busy={loading}
            aria-label={
              loading
                ? 'Analyzing your style, please wait'
                : 'Get my fashion recommendations'
            }
            className="group relative w-full overflow-hidden rounded-2xl bg-gradient-to-r from-fashion-600 to-fashion-800 py-4 text-base font-semibold text-white shadow-lg shadow-fashion-950/50 transition-all duration-200 hover:scale-[1.02] hover:from-fashion-500 hover:to-fashion-700 disabled:pointer-events-none disabled:opacity-70"
          >
            {loading ? (
              <span
                className="pointer-events-none absolute inset-0 opacity-30 skeleton-shimmer"
                aria-hidden
              />
            ) : null}
            <span className="relative z-10 inline-flex items-center justify-center gap-2">
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
                  Analyzing your style...
                </>
              ) : (
                <>Get My Recommendations →</>
              )}
            </span>
          </button>
        </div>
      </form>
    </motion.div>
  )
}

export default memo(InputForm)
