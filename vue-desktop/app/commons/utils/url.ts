function getHashQueryString(): string {
  const questionIndex = window.location.hash.indexOf('?')

  if (questionIndex === -1) {
    return ''
  }

  return window.location.hash.slice(questionIndex + 1)
}

export function getRequestParam(paramName: string): string | null {
  const searchValue = new URLSearchParams(window.location.search).get(paramName)

  if (searchValue !== null) {
    return searchValue
  }

  return new URLSearchParams(getHashQueryString()).get(paramName)
}

export function clearRequestQueryParams(paramNames: string[]): void {
  const searchParams = new URLSearchParams(window.location.search)

  for (const paramName of paramNames) {
    searchParams.delete(paramName)
  }

  const search = searchParams.toString()
  let hash = window.location.hash
  const questionIndex = hash.indexOf('?')

  if (questionIndex !== -1) {
    const hashPath = hash.slice(0, questionIndex)
    const hashParams = new URLSearchParams(hash.slice(questionIndex + 1))

    for (const paramName of paramNames) {
      hashParams.delete(paramName)
    }

    const hashQuery = hashParams.toString()
    hash = hashQuery === '' ? hashPath : `${hashPath}?${hashQuery}`
  }

  const pathname = window.location.pathname
  const newHref = search === '' ? `${pathname}${hash}` : `${pathname}?${search}${hash}`

  history.replaceState('', document.title, newHref)
}
