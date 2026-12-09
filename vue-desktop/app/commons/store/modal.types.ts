import type { Component } from 'vue'

export class ModalDismissedError extends Error {
  constructor(message = 'Modal dismissed') {
    super(message)
    this.name = 'ModalDismissedError'
  }
}

export interface ModalOptions {
  closeOnBackdropClick?: boolean
  closeOnEscape?: boolean
  escapeAction?: 'resolve' | 'reject'
  showClose?: boolean
  rootClass?: string | string[] | Record<string, boolean>
  rootTestId?: string
  panelClass?: string | string[] | Record<string, boolean>
  bare?: boolean
  focusTrap?: boolean
  draggable?: boolean
}

export interface ModalEntry {
  id: string
  component: Component
  props: Record<string, unknown>
  options: ModalOptions
  visible: boolean
  resolve?: (value: unknown) => void
  reject?: (reason?: unknown) => void
}

export interface OpenModalResult<T> {
  id: string
  promise?: Promise<T>
}

export interface ConfirmModalParams {
  message: string
  heading?: string
  okText?: string
  cancelText?: string
}

export interface AlertModalParams {
  message: string
  heading?: string
  okText?: string
}
