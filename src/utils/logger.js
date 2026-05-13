const PREFIX = '[FashionAI]'

/**
 * @param {'info' | 'warn' | 'error'} level
 * @param {string} msg
 * @param {unknown} [data]
 */
function emit(level, msg, data) {
  const stamp = new Date().toISOString()
  const line = `${PREFIX} [${stamp}] [${level.toUpperCase()}] ${msg}`

  if (data !== undefined) {
    if (level === 'error') console.error(line, data)
    else if (level === 'warn') console.warn(line, data)
    else console.info(line, data)
  } else {
    if (level === 'error') console.error(line)
    else if (level === 'warn') console.warn(line)
    else console.info(line)
  }

  if (!import.meta.env.DEV) return

  const payload = JSON.stringify({
    level,
    msg,
    data:
      data === undefined
        ? undefined
        : safeSerialize(data),
  })

  void fetch('/__fa_log', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: payload,
    keepalive: true,
  }).catch(() => {
    /* ignore — dev server may not be ready */
  })
}

/**
 * @param {unknown} value
 */
function safeSerialize(value) {
  if (value === null || value === undefined) return value
  if (typeof value === 'string') {
    const max = 2000
    return value.length > max ? `${value.slice(0, max)}… (${value.length} chars)` : value
  }
  if (typeof value === 'number' || typeof value === 'boolean') return value
  try {
    const s = JSON.stringify(value)
    const max = 4000
    if (s.length > max) {
      return `${s.slice(0, max)}…`
    }
    return value
  } catch {
    return String(value)
  }
}

/** Max chars of raw API body forwarded to the Vite terminal (browser console is always full). */
const RAW_TERMINAL_MAX = 120_000

/**
 * Log the exact raw string returned by Gemini (or any API).
 * Browser DevTools: full text. Terminal (`npm run dev`): up to RAW_TERMINAL_MAX chars + metadata.
 * @param {string} msg
 * @param {string} rawText
 */
export function logGeminiRawResponse(msg, rawText) {
  const text = typeof rawText === 'string' ? rawText : String(rawText ?? '')
  const stamp = new Date().toISOString()
  console.info(`${PREFIX} [${stamp}] [RAW] ${msg} (${text.length} chars)\n`, text)

  if (!import.meta.env.DEV) return

  const truncated = text.length > RAW_TERMINAL_MAX
  const body = truncated ? text.slice(0, RAW_TERMINAL_MAX) : text
  const payload = JSON.stringify({
    level: 'info',
    msg: `${msg} (raw api)`,
    data: {
      totalChars: text.length,
      truncated,
      truncatedNote: truncated
        ? `Terminal preview truncated to ${RAW_TERMINAL_MAX} chars; see browser console for full response.`
        : undefined,
      body,
    },
  })

  void fetch('/__fa_log', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: payload,
    keepalive: true,
  }).catch(() => {
    /* ignore */
  })
}

/** @param {string} msg @param {unknown} [data] */
export function logInfo(msg, data) {
  emit('info', msg, data)
}

/** @param {string} msg @param {unknown} [data] */
export function logWarn(msg, data) {
  emit('warn', msg, data)
}

/** @param {string} msg @param {unknown} [data] */
export function logError(msg, data) {
  emit('error', msg, data)
}
