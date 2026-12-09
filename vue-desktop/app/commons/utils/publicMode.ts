import {
  getAppEntry,
  isPublicAppEntry,
  isPublicCalendarEntry,
  type AppEntry,
} from '@/commons/utils/appEntry'

export function isPublicMode(): boolean {
  return isPublicAppEntry(getAppEntry())
}

export function isPublicCalendarMode(): boolean {
  return isPublicCalendarEntry(getAppEntry())
}

export function isPublicFilesEntry(entry: AppEntry = getAppEntry()): boolean {
  return entry.kind === 'public-files'
}

export function isPublicFilesMode(): boolean {
  return isPublicFilesEntry(getAppEntry())
}

export function applyPublicModeDocumentClass(): void {
  if (isPublicMode()) {
    document.documentElement.classList.add('app-public')
  }
}
