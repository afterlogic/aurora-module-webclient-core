import type { FileViewItem } from '../types/fileViewItem'

export interface FileViewImportHandler {
  id: string
  matches: (file: FileViewItem) => boolean
  getLabel: () => string
  execute: (file: FileViewItem) => void | Promise<void>
}

const importHandlers: FileViewImportHandler[] = []

export function registerFileViewImportHandler(handler: FileViewImportHandler): () => void {
  const existingIndex = importHandlers.findIndex((entry) => entry.id === handler.id)

  if (existingIndex >= 0) {
    importHandlers[existingIndex] = handler
  } else {
    importHandlers.push(handler)
  }

  return () => {
    const index = importHandlers.findIndex((entry) => entry.id === handler.id)

    if (index !== -1) {
      importHandlers.splice(index, 1)
    }
  }
}

export function getFileViewImportHandler(file: FileViewItem): FileViewImportHandler | null {
  return importHandlers.find((handler) => handler.matches(file)) ?? null
}
