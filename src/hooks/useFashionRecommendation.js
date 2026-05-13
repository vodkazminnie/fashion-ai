import { useCallback, useState } from 'react'
import { GoogleGenerativeAI } from '@google/generative-ai'
import {
  buildFashionPrompt,
  parseGeminiResponse,
  GEMINI_CONFIG,
  GEMINI_GOOGLE_SEARCH_TOOLS,
} from '../utils/geminiPrompt'
import { logError, logGeminiRawResponse, logInfo, logWarn } from '../utils/logger.js'

const FRIENDLY_ERROR =
  "Couldn't fetch recommendations. Please try again."

const MALFORMED_RESPONSE_ERROR =
  'The AI returned an unexpected response. Try again with simpler inputs.'

const MIN_LOADING_MS = 400

/**
 * @typedef {import('../utils/geminiPrompt.js').FashionResponseData} FashionResponseData
 */

export function useFashionRecommendation() {
  const [recommendations, setRecommendations] = useState(
    /** @type {FashionResponseData | null} */ (null)
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(/** @type {string | null} */ (null))
  const [streamingText, setStreamingText] = useState('')

  const reset = useCallback(() => {
    logInfo('reset')
    setRecommendations(null)
    setLoading(false)
    setError(null)
    setStreamingText('')
  }, [])

  const getRecommendations = useCallback(async (userProfile) => {
    logInfo('getRecommendations:start', {
      model: GEMINI_CONFIG.model,
      maxOutputTokens: GEMINI_CONFIG.maxOutputTokens,
      googleSearchGrounding: true,
      gender: userProfile?.gender,
      pieceCount: Array.isArray(userProfile?.clothingPieces)
        ? userProfile.clothingPieces.length
        : 0,
      outfitType: userProfile?.outfitType,
    })

    setLoading(true)
    setError(null)
    setRecommendations(null)
    setStreamingText('')

    const minDelay = new Promise((resolve) => {
      setTimeout(resolve, MIN_LOADING_MS)
    })

    const runGeneration = async () => {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY
      if (
        !apiKey ||
        typeof apiKey !== 'string' ||
        apiKey.trim() === '' ||
        apiKey === 'your_api_key_here'
      ) {
        logWarn('getRecommendations:missing_api_key')
        throw new Error('Missing API key')
      }

      const genAI = new GoogleGenerativeAI(apiKey.trim())
      const model = genAI.getGenerativeModel({
        model: GEMINI_CONFIG.model,
        generationConfig: {
          maxOutputTokens: GEMINI_CONFIG.maxOutputTokens,
        },
      })

      const prompt = buildFashionPrompt(userProfile)
      logInfo('getRecommendations:prompt_built', {
        promptChars: prompt.length,
      })

      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        tools: GEMINI_GOOGLE_SEARCH_TOOLS,
      })
      const response = result.response
      const gm = response.candidates?.[0]?.groundingMetadata
      if (gm && typeof gm === 'object') {
        logInfo('getRecommendations:grounding_metadata', {
          webSearchQueries: gm.webSearchQueries,
          chunkCount: Array.isArray(gm.groundingChunks)
            ? gm.groundingChunks.length
            : 0,
        })
      }
      const rawText = response.text()
      logGeminiRawResponse('getRecommendations:gemini_api_response', rawText)
      return parseGeminiResponse(rawText)
    }

    try {
      const [, parsed] = await Promise.all([minDelay, runGeneration()])

      if (!parsed.success) {
        const reason =
          'error' in parsed && typeof parsed.error === 'string'
            ? parsed.error
            : ''
        logWarn('getRecommendations:parse_or_validation_failed', { reason })
        setRecommendations(null)
        setStreamingText('')
        const malformed =
          reason.includes('JSON parse') ||
          reason.includes('Response JSON must') ||
          reason.includes('Empty response')
        setError(malformed ? MALFORMED_RESPONSE_ERROR : FRIENDLY_ERROR)
        return
      }

      logInfo('getRecommendations:success', {
        recommendationCount: parsed.data.recommendations?.length ?? 0,
        colorPaletteCount: parsed.data.colorPalette?.length ?? 0,
      })
      setRecommendations(parsed.data)
      setStreamingText(parsed.data.reasoning ?? '')
      setError(null)
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      const status =
        e &&
        typeof e === 'object' &&
        'status' in e &&
        typeof /** @type {{ status: unknown }} */ (e).status === 'number'
          ? /** @type {{ status: number }} */ (e).status
          : undefined
      logError('getRecommendations:exception', { message: msg, status })
      setRecommendations(null)
      setStreamingText('')
      if (e instanceof Error && e.message === 'Missing API key') {
        setError(null)
      } else {
        const is404 =
          status === 404 ||
          /404|not\s*found|NOT_FOUND/i.test(msg)
        setError(
          is404
            ? 'Gemini model not found (404). The project uses gemini-2.0-flash—confirm your API key has access, or update GEMINI_CONFIG.model in src/utils/geminiPrompt.js.'
            : FRIENDLY_ERROR
        )
      }
    } finally {
      logInfo('getRecommendations:finished', { loading: false })
      setLoading(false)
    }
  }, [])

  return {
    recommendations,
    loading,
    error,
    streamingText,
    getRecommendations,
    reset,
  }
}
