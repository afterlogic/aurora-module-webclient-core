import type { FileViewItem } from '../types/fileViewItem'

export interface FileViewExpandProvider {
  id: string
  matches: (file: FileViewItem) => boolean
  expand: (file: FileViewItem) => Promise<FileViewItem[]>
}

const expandProviders: FileViewExpandProvider[] = []

export function registerFileViewExpandProvider(provider: FileViewExpandProvider): () => void {
  const existingIndex = expandProviders.findIndex((entry) => entry.id === provider.id)

  if (existingIndex >= 0) {
    expandProviders[existingIndex] = provider
  } else {
    expandProviders.push(provider)
  }

  return () => {
    const index = expandProviders.findIndex((entry) => entry.id === provider.id)

    if (index !== -1) {
      expandProviders.splice(index, 1)
    }
  }
}

export function getFileViewExpandProvider(file: FileViewItem): FileViewExpandProvider | null {
  return expandProviders.find((provider) => provider.matches(file)) ?? null
}

export function applyFileViewExpandProviders(file: FileViewItem): void {
  const provider = getFileViewExpandProvider(file)

  if (!provider) {
    return
  }

  file.actions.view = ''
  file.actions.order = file.actions.order.filter((action) => action !== 'view')

  if (!file.actions.order.includes('expand')) {
    file.actions.order.unshift('expand')
  }
}
