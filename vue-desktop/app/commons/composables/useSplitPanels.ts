import Split from 'split.js'
import { nextTick, onMounted, onUnmounted, shallowRef, watch, type Ref } from 'vue'

import { localStorage } from '@/commons/utils/storages'

export interface UseSplitPanelsOptions {
  storagePrefix: string
  sizes?: number[]
  minSize?: number
  direction?: 'horizontal' | 'vertical'
  expandSecondPaneWidth?: Ref<boolean>
  expandThirdPaneWidth?: Ref<boolean>
}

const COLLAPSED_PERCENT = 1

function validateStorageData(data: unknown, defaultValue: number[]): number[] {
  if (
    !Array.isArray(data) ||
    data.some((value) => value === 0 || value === null || Number.isNaN(value))
  ) {
    return defaultValue
  }

  return data as number[]
}

function readStoredSizes(storageKey: string, defaultSizes: number[]): number[] {
  const raw = localStorage.getItem(storageKey)

  if (!raw) {
    return defaultSizes
  }

  try {
    return validateStorageData(JSON.parse(raw), defaultSizes)
  } catch {
    return defaultSizes
  }
}

function createGutterElement(_index: number, gutterDirection: 'horizontal' | 'vertical'): HTMLElement {
  const gutter = document.createElement('div')
  gutter.appendChild(document.createElement('div'))
  gutter.className = `gutter gutter-${gutterDirection}`

  return gutter
}

export function useSplitPanels(
  panelsRef: Ref<HTMLElement | null>,
  options: UseSplitPanelsOptions,
) {
  const splitter = shallowRef<Split.Instance | null>(null)
  const storageKey = `${options.storagePrefix}resizer-width`
  const defaultSizes = options.sizes ?? [20, 80]

  function restorePreviousSizes(): void {
    const secondExpanded = options.expandSecondPaneWidth?.value ?? false
    const thirdExpanded = options.expandThirdPaneWidth?.value ?? false

    if (!secondExpanded && !thirdExpanded && splitter.value) {
      splitter.value.setSizes(readStoredSizes(storageKey, defaultSizes))
    }
  }

  onMounted(() => {
    void nextTick(() => {
      const container = panelsRef.value

      if (!container) {
        return
      }

      const elements = Array.from(container.children) as HTMLElement[]

      if (elements.length < 2) {
        return
      }

      const splitterParams: Split.Options = {
        minSize: options.minSize ?? 200,
        gutterSize: 0,
        gutter: createGutterElement,
        sizes: readStoredSizes(storageKey, defaultSizes),
        onDragEnd: () => {
          if (splitter.value) {
            localStorage.setItem(storageKey, JSON.stringify(splitter.value.getSizes()))
          }

          if (options.expandSecondPaneWidth) {
            options.expandSecondPaneWidth.value = false
          }

          if (options.expandThirdPaneWidth) {
            options.expandThirdPaneWidth.value = false
          }
        },
      }

      if (options.direction === 'vertical') {
        splitterParams.direction = 'vertical'
      }

      splitter.value = Split(elements, splitterParams)

      if (options.expandSecondPaneWidth) {
        watch(options.expandSecondPaneWidth, (expanded) => {
          if (!splitter.value) {
            return
          }

          if (options.expandThirdPaneWidth) {
            options.expandThirdPaneWidth.value = false
          }

          const sizes = splitter.value.getSizes()
          const firstSize = sizes[0] ?? defaultSizes[0] ?? 20

          if (expanded) {
            splitter.value.setSizes([
              firstSize,
              100 - COLLAPSED_PERCENT - firstSize,
              COLLAPSED_PERCENT,
            ])
          } else {
            restorePreviousSizes()
          }
        })
      }

      if (options.expandThirdPaneWidth) {
        watch(options.expandThirdPaneWidth, (expanded) => {
          if (!splitter.value) {
            return
          }

          if (options.expandSecondPaneWidth) {
            options.expandSecondPaneWidth.value = false
          }

          const sizes = splitter.value.getSizes()
          const firstSize = sizes[0] ?? defaultSizes[0] ?? 20

          if (expanded) {
            splitter.value.setSizes([
              firstSize,
              COLLAPSED_PERCENT,
              100 - COLLAPSED_PERCENT - firstSize,
            ])
          } else {
            restorePreviousSizes()
          }
        })
      }
    })
  })

  onUnmounted(() => {
    splitter.value?.destroy()
    splitter.value = null
  })

  return { splitter }
}
