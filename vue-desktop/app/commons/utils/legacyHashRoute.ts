/**
 * Legacy Aurora hashes omit the slash after `#` (e.g. `#reset-password`).
 * Vue Router hash mode expects `#/reset-password`.
 */
export function normalizeLegacyHashRoute(): void {
  const { hash } = window.location
  const legacyHashMatch = /^#([^/].*)$/.exec(hash)

  if (!legacyHashMatch) {
    return
  }

  const normalizedHash = `#/${legacyHashMatch[1]}`
  const normalizedUrl = `${window.location.pathname}${window.location.search}${normalizedHash}`

  window.location.replace(normalizedUrl)
}
