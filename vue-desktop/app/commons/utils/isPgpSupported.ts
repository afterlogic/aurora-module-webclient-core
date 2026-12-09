export function isPgpSupported(): boolean {
  return typeof window !== 'undefined' && Boolean(window.crypto?.getRandomValues)
}
