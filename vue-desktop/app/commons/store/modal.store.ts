import { defineStore } from 'pinia'
import { markRaw, ref, type Component } from 'vue'

import {
  ModalDismissedError,
  type ModalEntry,
  type ModalOptions,
  type OpenModalResult,
} from './modal.types'

const VISIBILITY_DELAY_MS = 50
const HIDE_TRANSITION_MS = 200

const defaultOptions: Required<
  Pick<
    ModalOptions,
    'closeOnBackdropClick' | 'closeOnEscape' | 'escapeAction' | 'showClose' | 'bare' | 'focusTrap'
  >
> = {
  closeOnBackdropClick: false,
  closeOnEscape: true,
  escapeAction: 'reject',
  showClose: true,
  bare: false,
  focusTrap: true,
}

let nextModalId = 0

function createModalId(): string {
  nextModalId += 1
  return `modal-${nextModalId}`
}

export const useModalStore = defineStore('modal', () => {
  const stack = ref<ModalEntry[]>([])
  const enterHandlers = new Map<string, () => void>()
  /** Return true to consume Escape without closing the modal. */
  const escapeHandlers = new Map<string, () => boolean>()
  const backdropHandlers = new Map<string, () => void>()

  function getTopModal(): ModalEntry | undefined {
    return stack.value[stack.value.length - 1]
  }

  function isTopModal(id: string): boolean {
    return getTopModal()?.id === id
  }

  function scheduleVisibility(id: string): void {
    requestAnimationFrame(() => {
      window.setTimeout(() => {
        const index = stack.value.findIndex((entry) => entry.id === id)
        if (index === -1) {
          return
        }

        const nextStack = [...stack.value]
        const current = nextStack[index]
        if (!current) {
          return
        }

        nextStack[index] = { ...current, visible: true }
        stack.value = nextStack
      }, VISIBILITY_DELAY_MS)
    })
  }

  function open<T = unknown>(
    component: Component,
    props: Record<string, unknown> = {},
    options: ModalOptions = {},
    withPromise = true,
  ): OpenModalResult<T> {
    const id = createModalId()
    const mergedOptions = { ...defaultOptions, ...options }

    let resolveFn: ((value: T) => void) | undefined
    let rejectFn: ((reason?: unknown) => void) | undefined

    let promise: Promise<T> | undefined
    if (withPromise) {
      promise = new Promise<T>((resolve, reject) => {
        resolveFn = resolve
        rejectFn = reject
      })
    }

    const entry: ModalEntry = {
      id,
      component: markRaw(component),
      props,
      options: mergedOptions,
      visible: false,
      resolve: resolveFn as ((value: unknown) => void) | undefined,
      reject: rejectFn,
    }

    stack.value = [...stack.value, entry]
    scheduleVisibility(id)

    return { id, promise }
  }

  function hideAndRemove(id: string): void {
    const index = stack.value.findIndex((entry) => entry.id === id)
    if (index === -1) {
      return
    }

    const nextStack = [...stack.value]
    const current = nextStack[index]
    if (!current) {
      return
    }

    nextStack[index] = { ...current, visible: false }
    stack.value = nextStack
    enterHandlers.delete(id)
    escapeHandlers.delete(id)
    backdropHandlers.delete(id)

    window.setTimeout(() => {
      stack.value = stack.value.filter((entry) => entry.id !== id)
    }, HIDE_TRANSITION_MS)
  }

  function resolveModal(id: string, value?: unknown): void {
    const entry = stack.value.find((item) => item.id === id)
    if (!entry) {
      return
    }

    entry.resolve?.(value)
    hideAndRemove(id)
  }

  function rejectModal(id: string, reason?: unknown): void {
    const entry = stack.value.find((item) => item.id === id)
    if (!entry) {
      return
    }

    entry.reject?.(reason)
    hideAndRemove(id)
  }

  function handleBackdropClick(id: string): void {
    const entry = stack.value.find((item) => item.id === id)
    if (!entry?.options.closeOnBackdropClick) {
      return
    }

    const backdropHandler = backdropHandlers.get(id)
    if (backdropHandler) {
      backdropHandler()
      return
    }

    rejectModal(id, new ModalDismissedError())
  }

  function handleEscape(): void {
    const top = getTopModal()
    if (!top?.options.closeOnEscape) {
      return
    }

    if (escapeHandlers.get(top.id)?.() === true) {
      return
    }

    if (top.options.escapeAction === 'resolve') {
      resolveModal(top.id)
      return
    }

    rejectModal(top.id, new ModalDismissedError())
  }

  function handleEnter(): void {
    const top = getTopModal()
    if (!top) {
      return
    }

    enterHandlers.get(top.id)?.()
  }

  function registerEnterHandler(id: string, handler: () => void): void {
    enterHandlers.set(id, handler)
  }

  function unregisterEnterHandler(id: string): void {
    enterHandlers.delete(id)
  }

  function registerEscapeHandler(id: string, handler: () => boolean): void {
    escapeHandlers.set(id, handler)
  }

  function unregisterEscapeHandler(id: string): void {
    escapeHandlers.delete(id)
  }

  function registerBackdropHandler(id: string, handler: () => void): void {
    backdropHandlers.set(id, handler)
  }

  function unregisterBackdropHandler(id: string): void {
    backdropHandlers.delete(id)
  }

  function closeAll(): void {
    ;[...stack.value].forEach((entry) => {
      rejectModal(entry.id, new ModalDismissedError())
    })
  }

  return {
    stack,
    open,
    resolveModal,
    rejectModal,
    handleBackdropClick,
    handleEscape,
    handleEnter,
    registerEnterHandler,
    unregisterEnterHandler,
    registerEscapeHandler,
    unregisterEscapeHandler,
    registerBackdropHandler,
    unregisterBackdropHandler,
    isTopModal,
    closeAll,
  }
})
