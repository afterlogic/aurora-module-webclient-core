import type { Component } from 'vue'

import ConfirmModal from '@/commons/components/modals/ConfirmModal.vue'
import AlertModal from '@/commons/components/modals/AlertModal.vue'
import { useModalStore } from '@/commons/store/modal.store'
import {
  ModalDismissedError,
  type AlertModalParams,
  type ConfirmModalParams,
  type ModalOptions,
  type OpenModalResult,
} from '@/commons/store/modal.types'

export { ModalDismissedError }

export function useModal() {
  const store = useModalStore()

  function openModal<T = unknown>(
    component: Component,
    props: Record<string, unknown> = {},
    options: ModalOptions = {},
  ): OpenModalResult<T> {
    return store.open<T>(component, props, options, true)
  }

  function openModalWithoutPromise(
    component: Component,
    props: Record<string, unknown> = {},
    options: ModalOptions = {},
  ): string {
    return store.open(component, props, options, false).id
  }

  function resolveModal<T = unknown>(id: string, value?: T): void {
    store.resolveModal(id, value)
  }

  function rejectModal(id: string, reason?: unknown): void {
    store.rejectModal(id, reason)
  }

  function closeAll(): void {
    store.closeAll()
  }

  function confirm(params: ConfirmModalParams): Promise<void> {
    const { promise } = store.open(
      ConfirmModal,
      { ...params },
      {
        rootClass: 'confirm popup',
        closeOnBackdropClick: false,
        closeOnEscape: true,
      },
      true,
    )

    return promise as Promise<void>
  }

  function alert(params: AlertModalParams): Promise<void> {
    const { promise } = store.open(
      AlertModal,
      { ...params },
      {
        rootClass: 'alert popup',
        closeOnBackdropClick: false,
        closeOnEscape: true,
        escapeAction: 'resolve',
      },
      true,
    )

    return promise as Promise<void>
  }

  return {
    openModal,
    openModalWithoutPromise,
    resolveModal,
    rejectModal,
    closeAll,
    confirm,
    alert,
  }
}
