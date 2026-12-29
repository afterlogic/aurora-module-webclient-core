export interface SummernoteOptions {
  placeholder?: string
  height?: number | null
  minHeight?: number | null
  maxHeight?: number | null
  fontNames?: string[]
  fontNamesIgnoreCheck?: string[]
  toolbar?: unknown[]
  buttons?: Record<string, unknown>
  dialogsInBody?: boolean
  disableResizeEditor?: boolean
  callbacks?: {
    onInit?: () => void
    onChange?: (contents: string) => void
    onFocus?: () => void
    onBlur?: () => void
    onImageUpload?: (files: File[]) => void
  }
}

declare global {
  interface JQuery<TElement = HTMLElement> {
    summernote(options: SummernoteOptions): this
    summernote(method: 'code'): string
    summernote(method: 'code', html: string): this
    summernote(method: 'isEmpty'): boolean
    summernote(method: 'focus'): this
    summernote(method: 'destroy'): this
    summernote(method: 'fontName', fontName: string): this
    summernote(method: 'pasteHTML', html: string): this
    summernote(method: 'editor.commit'): this
    summernote(method: 'codeview.toggle'): this
    summernote(method: 'codeview.isActivated'): boolean
  }

  interface JQueryStatic {
    summernote: {
      ui: {
        button: (options: Record<string, unknown>) => { render: () => JQuery<HTMLElement> }
        icon: (name: string) => string
      }
    }
  }
}


