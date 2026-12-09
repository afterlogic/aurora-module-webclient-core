export function parseApiResponseText<T = unknown>(text: string): T {
  const trimmed = text.trim()

  try {
    return JSON.parse(trimmed) as T
  } catch {
    const start = trimmed.indexOf('{')
    const end = trimmed.lastIndexOf('}')

    if (start === -1 || end === -1 || end <= start) {
      throw new Error('Invalid API response')
    }

    return JSON.parse(trimmed.slice(start, end + 1)) as T
  }
}
