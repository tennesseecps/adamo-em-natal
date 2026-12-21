export type Page = 'inicio' | 'explorar' | 'agenda' | 'mapa' | 'favoritos'

export interface Route {
  page: Page
  category: string
  query: string
}

const pages: Page[] = [
  'inicio',
  'explorar',
  'agenda',
  'mapa',
  'favoritos',
]

export function readRoute(): Route {
  const hash = window.location.hash.replace(/^#\/?/, '')
  const [path, search = ''] = hash.split('?')
  const params = new URLSearchParams(search)

  return {
    page: pages.includes(path as Page) ? path as Page : 'inicio',
    category: params.get('categoria') ?? '',
    query: params.get('q') ?? '',
  }
}

export function routeHref(
  page: Page,
  params?: { category?: string; query?: string },
) {
  const search = new URLSearchParams()

  if (params?.category) {
    search.set('categoria', params.category)
  }

  if (params?.query) {
    search.set('q', params.query)
  }

  const suffix = search.toString()

  return `#/${page}${suffix ? `?${suffix}` : ''}`
}
