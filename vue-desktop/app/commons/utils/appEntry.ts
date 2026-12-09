export type AppEntry =
  | { kind: 'main' }
  | { kind: 'public-calendar'; pubHash: string }
  | { kind: 'public-files'; hash: string; action: 'list' }
  | { kind: 'public-openpgp-file'; hash: string }
  | { kind: 'self-destruct'; hash: string }
  | { kind: 'message-newtab' }

const FILES_PUB_PATH_RE = /^\/?files-pub\/([^/]+)\/(list|download)(?:[\/?&]|$)/i
const SELF_DESTRUCT_HASH_RE = /^#\/?self-destruct(?:\/|$|\?)/i
const OPENPGP_FILE_HASH_RE = /^#\/?openpgp-file(?:\/|$|\?)/i

let resolvedEntry: AppEntry | null = null

function resolveFilesPubEntry(searchPath: string, locationHash: string): AppEntry | null {
  const match = FILES_PUB_PATH_RE.exec(searchPath)

  if (!match) {
    return null
  }

  const hash = match[1] ?? ''
  const action = (match[2] ?? '').toLowerCase()

  if (hash === '' || action !== 'list') {
    return null
  }

  if (SELF_DESTRUCT_HASH_RE.test(locationHash)) {
    return { kind: 'self-destruct', hash }
  }

  if (OPENPGP_FILE_HASH_RE.test(locationHash)) {
    return { kind: 'public-openpgp-file', hash }
  }

  return { kind: 'public-files', hash, action: 'list' }
}

export function resolveAppEntry(location: Location = window.location): AppEntry {
  const searchParams = new URLSearchParams(location.search)
  const calendarPubHash = searchParams.get('calendar-pub')

  if (calendarPubHash != null && calendarPubHash !== '') {
    return { kind: 'public-calendar', pubHash: calendarPubHash }
  }

  if (searchParams.has('message-newtab') || location.search.includes('message-newtab')) {
    return { kind: 'message-newtab' }
  }

  const filesPubEntry = resolveFilesPubEntry(location.search.slice(1), location.hash)

  if (filesPubEntry) {
    return filesPubEntry
  }

  return { kind: 'main' }
}

export function initAppEntry(location: Location = window.location): AppEntry {
  resolvedEntry = resolveAppEntry(location)
  return resolvedEntry
}

export function getAppEntry(): AppEntry {
  if (resolvedEntry == null) {
    resolvedEntry = resolveAppEntry()
  }

  return resolvedEntry
}

export function useAppEntry(): AppEntry {
  return getAppEntry()
}

export function isPublicAppEntry(entry: AppEntry = getAppEntry()): boolean {
  return (
    entry.kind === 'public-calendar' ||
    entry.kind === 'public-files' ||
    entry.kind === 'public-openpgp-file' ||
    entry.kind === 'self-destruct'
  )
}

export function isPublicCalendarEntry(entry: AppEntry = getAppEntry()): boolean {
  return entry.kind === 'public-calendar'
}

export function isNewTabAppEntry(entry: AppEntry = getAppEntry()): boolean {
  return entry.kind === 'message-newtab'
}

export function applyAppEntryDocumentClass(entry: AppEntry = getAppEntry()): void {
  if (isPublicAppEntry(entry)) {
    document.documentElement.classList.add('app-public')
  }
}
