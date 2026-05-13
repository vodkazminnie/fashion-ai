/**
 * @typedef {Object} UserProfile
 * @property {string} gender
 * @property {string} skinComplexion
 * @property {string} height
 * @property {string} age
 * @property {string} outfitType
 * @property {string[]} clothingPieces
 * @property {string} [extraInfo]
 */

/**
 * @typedef {Object} Recommendation
 * @property {string} piece
 * @property {string} productName
 * @property {string} brand
 * @property {string} priceRange
 * @property {string[]} colors
 * @property {string} material
 * @property {string} fit
 * @property {string} buyLink        // Google Shopping product URL when grounded; search fallback otherwise
 * @property {string} imageUrl       // built deterministically — NOT from Gemini
 * @property {string} availabilityNote
 * @property {string} styleNote
 * @property {string} whySuitsYou
 */

/**
 * @typedef {Object} FashionResponseData
 * @property {string} reasoning
 * @property {string[]} colorPalette
 * @property {Recommendation[]} recommendations
 */

// ---------------------------------------------------------------------------
// GOOGLE SHOPPING buyLink
// ---------------------------------------------------------------------------
// With Google Search grounding enabled on the API call, the model can ground
// product picks in live results. We prefer exact Shopping product URLs (`prds`
// + `ibp=oshop`) and fall back to a Shopping search when the model cannot
// provide one.
// ---------------------------------------------------------------------------

/**
 * @param {string} s
 */
function q(s) {
  return encodeURIComponent(String(s || '').trim())
}

/**
 * Deterministic Google Shopping search URL fallback.
 * @param {string} brand
 * @param {string} productName
 * @returns {string}
 */
export function buildGoogleShoppingBuyLink(brand, productName) {
  const query = `${String(brand || '').trim()} ${String(productName || '').trim()}`.trim()
  return `https://www.google.com/search?q=${q(query || 'fashion')}&tbm=shop&gl=IN&hl=en`
}

/**
 * True if URL looks like an exact Google Shopping product URL.
 * Example shape: /search?q=...&prds=...&ibp=oshop&gl=IN&hl=en
 * @param {string} url
 */
function isGoogleShoppingProductUrl(url) {
  if (typeof url !== 'string' || !url.trim()) return false
  try {
    const u = new URL(url.trim())
    if (!/\.google\./i.test(u.hostname)) return false
    if (!u.pathname.includes('search')) return false
    return u.searchParams.has('prds') && u.searchParams.get('ibp') === 'oshop'
  } catch {
    return false
  }
}

/**
 * Returns a second "also search on Amazon" link — always safe as a fallback.
 * @param {string} brand
 * @param {string} productName
 * @returns {string}
 */
export function buildAmazonFallbackLink(brand, productName) {
  return `https://www.amazon.in/s?k=${q(`${brand} ${productName}`)}&i=fashion`
}

// ---------------------------------------------------------------------------
// UNSPLASH FALLBACKS — used when Gemini omits imageUrl (we no longer ask for it)
// ---------------------------------------------------------------------------

/** @type {Record<string, string>} */
const PIECE_IMAGE_FALLBACK = {
  tshirt:   'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80',
  shirt:    'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80',
  jeans:    'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80',
  pants:    'https://images.unsplash.com/photo-1594938298603-c8148c4dae99?auto=format&fit=crop&w=800&q=80',
  trousers: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae99?auto=format&fit=crop&w=800&q=80',
  sneakers: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
  shoes:    'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80',
  loafers:  'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=800&q=80',
  watch:    'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=80',
  jacket:   'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80',
  coat:     'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=800&q=80',
  dress:    'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80',
  skirt:    'https://images.unsplash.com/photo-1583496661160-fb5886a0aa0b?auto=format&fit=crop&w=800&q=80',
  kurti:    'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
  saree:    'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
  hoodie:   'https://images.unsplash.com/photo-1556821840-3a63f15732ce?auto=format&fit=crop&w=800&q=80',
  sweater:  'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=800&q=80',
  shorts:   'https://images.unsplash.com/photo-1591195853828-11db59a44f43?auto=format&fit=crop&w=800&q=80',
  bag:      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80',
  belt:     'https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=800&q=80',
  sunglasses:'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80',
  cap:      'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=800&q=80',
  default:  'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=800&q=80',
}

/**
 * @param {string} piece
 * @returns {string}
 */
function fallbackImageForPiece(piece) {
  const k = String(piece || '').toLowerCase().replace(/[^a-z0-9]/g, '')
  if (k in PIECE_IMAGE_FALLBACK) return PIECE_IMAGE_FALLBACK[k]
  for (const key of Object.keys(PIECE_IMAGE_FALLBACK)) {
    if (key !== 'default' && k.includes(key)) return PIECE_IMAGE_FALLBACK[key]
  }
  return PIECE_IMAGE_FALLBACK.default
}

// ---------------------------------------------------------------------------
// PROMPT BUILDER
// ---------------------------------------------------------------------------

/**
 * Builds the prompt sent to Gemini.
 * Google Search grounding is enabled on the API call — use it to ground brands and products.
 * The model should output exact Google Shopping product URLs; we validate and fill in if missing.
 * imageUrl is still added after parsing (Gemini must not invent image URLs).
 * @param {UserProfile} userProfile
 * @returns {string}
 */
export function buildFashionPrompt(userProfile) {
  const { gender, skinComplexion, height, age, outfitType, clothingPieces, extraInfo } = userProfile

  const piecesList =
    Array.isArray(clothingPieces) && clothingPieces.length > 0
      ? clothingPieces.map((p) => `- ${p}`).join('\n')
      : '- (none specified)'

  const extra =
    extraInfo && String(extraInfo).trim().length > 0
      ? `\nAdditional notes from the client:\n${String(extraInfo).trim()}\n`
      : ''

  return `You are an expert personal fashion stylist and color analyst. You give practical, flattering advice grounded in fit, undertone, contrast, occasion, and current style norms.

CLIENT PROFILE
==============
Gender         : ${gender}
Skin complexion: ${skinComplexion}
Height         : ${height}
Age            : ${age}
Outfit vibe    : ${outfitType}

Clothing pieces requested (produce EXACTLY one recommendation object per item; keep the "piece" value identical to the label below):
${piecesList}
${extra}
TASK
====
1. Recommend cohesive items that work together as a complete outfit for this person.
2. Pick a 3-colour palette that flatters their complexion and suits the outfit context.
3. For each piece: recommend a real brand available in India (Myntra, Amazon IN, brand sites) and give realistic Indian price ranges (₹). Use Google Search when it helps confirm the product exists and is findable.
4. Keep items widely available — avoid ultra-niche or discontinued lines.
5. "styleNote": one sentence on how to wear/style the piece.
6. "whySuitsYou": 1-2 sentences of personalised reasoning tied to this client's complexion, build, or age.
7. "buyLink": an exact Google Shopping product-detail URL for that exact product from grounded Google Shopping results. Prefer URLs like:
   https://www.google.com/search?q=Lacoste+Men%27s+Carnaby+Set+Leather+Sneakers&prds=catalogid%3A...%2Cgpcid%3A...%2CheadlineOfferDocid%3A...%2Cmid%3A...%2Cproductid%3A...&ibp=oshop&gl=IN&hl=en
   The URL must include "prds=" and "ibp=oshop". Avoid generic Shopping/search-result URLs such as "&udm=28" or only "&tbm=shop" unless an exact product URL is not available.

OUTPUT FORMAT (CRITICAL)
========================
Return ONLY a single valid JSON object — no markdown, no code fences, no prose before or after.
Strictly valid JSON: escape internal double-quotes with \\, no raw newlines inside strings.

IMPORTANT: Do NOT include "imageUrl" — we add a category image after parsing.

Exact schema (copy key names verbatim):

{
  "reasoning": "<2-3 sentence paragraph on why these choices suit this person>",
  "colorPalette": ["#hex1", "#hex2", "#hex3"],
  "recommendations": [
    {
      "piece": "<same label as requested>",
      "productName": "<descriptive product name>",
      "brand": "<real brand name>",
      "priceRange": "<e.g. ₹799 – ₹1,299>",
      "colors": ["<color name>", "<color name>"],
      "material": "<fabric / material>",
      "fit": "<fit descriptor>",
      "buyLink": "https://www.google.com/search?q=BRAND+PRODUCT&prds=...&ibp=oshop&gl=IN&hl=en",
      "availabilityNote": "<one honest sentence about availability>",
      "styleNote": "<one sentence on how to style it>",
      "whySuitsYou": "<1-2 sentences personalised to this client>"
    }
  ]
}

Rules:
- "reasoning": exactly 2-3 sentences.
- "colorPalette": exactly 3 hex strings.
- "recommendations": exactly one object per requested piece, in order.
- "priceRange": Indian Rupee band (₹ symbol required).
- "buyLink": required on every item — strongly prefer an exact Google Shopping product-detail URL (Google host, path /search, includes both prds= and ibp=oshop). Do not return &udm=28 links. If you cannot find an exact product URL, use https://www.google.com/search?q=BRAND+PRODUCT&tbm=shop&gl=IN&hl=en as a fallback.
- "availabilityNote": non-empty, honest — do not claim guaranteed stock.
- All other fields: non-empty, meaningful text.
- Do NOT add imageUrl — it is forbidden in your output.

Output the JSON now.`
}

// ---------------------------------------------------------------------------
// POST-PROCESSING: inject buyLink + imageUrl after parsing
// ---------------------------------------------------------------------------

/**
 * After Gemini returns its JSON, we enrich each recommendation with:
 * - buyLink  → keep model value if it is an exact Google Shopping product URL; else build search fallback
 * - imageUrl → Unsplash category fallback (always works, visually correct)
 *
 * @param {FashionResponseData} data
 * @returns {FashionResponseData}
 */
function enrichRecommendations(data) {
  const recs = Array.isArray(data.recommendations) ? data.recommendations : []
  const next = recs.map((raw) => {
    const r = raw && typeof raw === 'object' && !Array.isArray(raw) ? { ...raw } : {}
    const piece = typeof r.piece === 'string' ? r.piece : ''
    const brand = typeof r.brand === 'string' ? r.brand : ''
    const productName = typeof r.productName === 'string' ? r.productName : ''
    const modelBuy = typeof r.buyLink === 'string' ? r.buyLink.trim() : ''
    const buyLink = isGoogleShoppingProductUrl(modelBuy)
      ? modelBuy
      : buildGoogleShoppingBuyLink(brand, productName)
    const avail =
      typeof r.availabilityNote === 'string' && r.availabilityNote.trim()
        ? r.availabilityNote.trim()
        : 'Availability varies — confirm sizes and stock on the retailer page.'

    return {
      ...r,
      buyLink,
      imageUrl: fallbackImageForPiece(piece),
      availabilityNote: avail,
    }
  })
  return { ...data, recommendations: next }
}

// ---------------------------------------------------------------------------
// RESPONSE PARSER (unchanged logic, kept robust)
// ---------------------------------------------------------------------------

function stripMarkdownFences(rawText) {
  if (typeof rawText !== 'string') return ''
  let text = rawText.trim()
  if (text.startsWith('```')) {
    text = text.replace(/^```(?:json)?\s*/i, '')
    text = text.replace(/\s*```\s*$/i, '')
  }
  return text.trim()
}

function sanitizeJsonWrapper(text) {
  let t = text.replace(/^\uFEFF/, '').trim()
  const i = t.indexOf('{')
  if (i > 0) t = t.slice(i)
  t = t.replace(/\u201c|\u201d/g, '"')
  t = t.replace(/\u2018|\u2019/g, "'")
  return t.trim()
}

function extractBalancedJsonObject(text) {
  const start = text.indexOf('{')
  if (start === -1) return null
  let depth = 0, inString = false, escape = false
  for (let i = start; i < text.length; i++) {
    const ch = text[i]
    if (escape) { escape = false; continue }
    if (inString) {
      if (ch === '\\') escape = true
      else if (ch === '"') inString = false
      continue
    }
    if (ch === '"') { inString = true; continue }
    if (ch === '{') depth++
    else if (ch === '}') { depth--; if (depth === 0) return text.slice(start, i + 1) }
  }
  return null
}

function isValidFashionData(data) {
  if (data === null || typeof data !== 'object' || Array.isArray(data)) return false
  const obj = data
  if (typeof obj.reasoning !== 'string' || obj.reasoning.trim() === '') return false
  if (!Array.isArray(obj.recommendations)) return false
  return true
}

/**
 * Parses and validates Gemini JSON output, then enriches with safe URLs.
 * @param {string} rawText
 * @returns {{ success: true, data: FashionResponseData } | { success: false, error: string }}
 */
export function parseGeminiResponse(rawText) {
  const cleaned = stripMarkdownFences(
    typeof rawText === 'string' ? rawText : String(rawText ?? '')
  )
  if (!cleaned) return { success: false, error: 'Empty response from model.' }

  const sanitized = sanitizeJsonWrapper(cleaned)
  const candidates = [sanitized]
  const balanced = extractBalancedJsonObject(sanitized)
  if (balanced && balanced !== sanitized) candidates.push(balanced)
  const first = sanitized.indexOf('{')
  const last = sanitized.lastIndexOf('}')
  if (first !== -1 && last > first) {
    const slice = sanitized.slice(first, last + 1)
    if (!candidates.includes(slice)) candidates.push(slice)
  }

  let lastError = 'Invalid JSON.'
  for (const chunk of candidates) {
    if (!chunk?.trim()) continue
    try {
      const parsed = JSON.parse(chunk.trim())
      if (!isValidFashionData(parsed)) {
        lastError = 'Response must include non-empty "reasoning" and a "recommendations" array.'
        continue
      }
      const enriched = enrichRecommendations(parsed)
      return { success: true, data: enriched }
    } catch (e) {
      lastError = e instanceof Error ? e.message : 'Invalid JSON.'
    }
  }

  return { success: false, error: `JSON parse error: ${lastError}` }
}

// ---------------------------------------------------------------------------
// GEMINI MODEL CONFIG
// ---------------------------------------------------------------------------

/**
 * Shared model settings. Do not set `responseMimeType: 'application/json'` on the
 * same request as {@link GEMINI_GOOGLE_SEARCH_TOOLS} — the API returns 400
 * (JSON / controlled generation is not supported together with google_search).
 */
export const GEMINI_CONFIG = {
  model: 'gemini-2.5-flash',
  maxOutputTokens: 8192,
}

/**
 * Grounding with Google Search — Generative Language API JSON uses snake_case
 * (`google_search`). @google/generative-ai sends the request body as JSON.stringify
 * without renaming keys.
 * @type {Array<Record<string, unknown>>}
 */
export const GEMINI_GOOGLE_SEARCH_TOOLS = [{ google_search: {} }]