const DEFAULT_MODEL = 'gemini-2.5-flash'

export async function generateGeminiText(prompt) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY
  if (!apiKey) {
    throw new Error('Missing API key. Add VITE_GEMINI_API_KEY to your .env file or Vercel env vars.')
  }

  const model = import.meta.env.VITE_GEMINI_MODEL || DEFAULT_MODEL
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    },
  )

  let data = {}
  try {
    data = await response.json()
  } catch {
    // response body was not JSON
  }

  if (!response.ok) {
    const message = data?.error?.message || `Gemini API error (${response.status})`
    throw new Error(message)
  }

  return (
    data.candidates?.[0]?.content?.parts?.[0]?.text ??
    'Sorry, I could not generate a response. Please try again.'
  )
}
