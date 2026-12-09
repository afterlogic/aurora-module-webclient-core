import { computed, inject, onUnmounted, type InjectionKey, type Ref } from 'vue'

import { useFocusTrap } from '@/commons/composables/useFocusTrap'
import { useModalStore } from '@/commons/store/modal.store'

export const modalIdKey: InjectionKey<string> = Symbol('modalId')

export function useModalInstance() {
  const modalId = inject(modalIdKey)
  const store = useModalStore()

  if (!modalId) {
    throw new Error('useModalInstance must be used within a modal opened through the modal store')
  }

  const currentModalId = modalId

  onUnmounted(() => {
    store.unregisterEnterHandler(currentModalId)
    store.unregisterEscapeHandler(currentModalId)
    store.unregisterBackdropHandler(currentModalId)
  })

  function resolve<T = unknown>(value?: T): void {
    store.resolveModal(currentModalId, value)
  }

  function reject(reason?: unknown): void {
    store.rejectModal(currentModalId, reason)
  }

  function registerEnterHandler(handler: () => void): void {
    store.registerEnterHandler(currentModalId, handler)
  }

  /** Return true to consume Escape without closing the modal (legacy date-subform Esc). */
  function registerEscapeHandler(handler: () => boolean): void {
    store.registerEscapeHandler(currentModalId, handler)
  }

  function registerBackdropHandler(handler: () => void): void {
    store.registerBackdropHandler(currentModalId, handler)
  }

  function useModalFocusTrap(containerRef: Ref<HTMLElement | null | undefined>): void {
    const enabled = computed(() => {
      const entry = store.stack.find((item) => item.id === currentModalId)
      return (
        entry?.options.focusTrap !== false &&
        Boolean(entry?.visible && store.isTopModal(currentModalId))
      )
    })

    useFocusTrap(containerRef, enabled)
  }

  return {
    modalId: currentModalId,
    isTopModal: () => store.isTopModal(currentModalId),
    resolve,
    reject,
    registerEnterHandler,
    registerEscapeHandler,
    registerBackdropHandler,
    useModalFocusTrap,
  }
}
