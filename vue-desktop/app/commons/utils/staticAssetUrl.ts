import { API_PATH, isViteDevServer } from '@/commons/config/api'

/** Resolves a path under the webclient's static tree. */
export function getStaticAssetUrl(relativePath: string): string {
  if (relativePath === '') {
    return ''
  }

  if (/^https?:\/\//i.test(relativePath) || relativePath.startsWith('data:')) {
    return relativePath
  }

  const base = isViteDevServer() ? '/' : API_PATH
  const path = relativePath.replace(/^\//, '')

  return `${base}${path}`
}
