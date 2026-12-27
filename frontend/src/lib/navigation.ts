export type Page = 'inicio' | 'explorar' | 'agenda' | 'mapa' | 'favoritos' | 'ranking'
export type SortOrder = 'original' | 'name-asc' | 'name-desc' | 'category'
export type ViewMode = 'list' | 'grid'

export interface ExploreParams {
  category: string
  subcategory: string
  query: string
  sort: SortOrder
  view: ViewMode
}

export interface Route extends ExploreParams {
  page: Page
  activityId: string
  origin?: 'agenda'
}

const pages: Page[] = [
  'inicio',
  'explorar',
  'agenda',
  'mapa',
  'favoritos',
  'ranking',
]

const sortOrders: SortOrder[] = [
  'original',
  'name-asc',
  'name-desc',
  'category',
]

export function readRoute(): Route {
  const hash = window.location.hash.replace(/^#\/?/, '')
  const [path, search = ''] = hash.split('?')
  const params = new URLSearchParams(search)
  const sort = params.get('ordem') as SortOrder

  return {
    page: pages.includes(path as Page) ? path as Page : 'inicio',
    activityId: params.get('atividade') ?? '',
    origin: params.get('origem') === 'agenda' ? 'agenda' : undefined,
    category: params.get('categoria') ?? '',
    subcategory: params.get('subcategoria') ?? '',
    query: params.get('q') ?? '',
    sort: sortOrders.includes(sort) ? sort : 'original',
    view: params.get('visual') === 'grade' ? 'grid' : 'list',
  }
}

export function routeHref(
  page: Page,
  params?: Partial<ExploreParams> & { activityId?: string; origin?: 'agenda' },
) {
  const search = new URLSearchParams()

  if (params?.activityId) {
    search.set('atividade', params.activityId)
  }

  if (params?.category) {
    search.set('categoria', params.category)
  }

  if (params?.subcategory) {
    search.set('subcategoria', params.subcategory)
  }

  if (params?.query) {
    search.set('q', params.query)
  }

  if (params?.sort && params.sort !== 'original') {
    search.set('ordem', params.sort)
  }

  if (params?.view === 'grid') {
    search.set('visual', 'grade')
  }

  if (params?.origin === 'agenda') {
    search.set('origem', 'agenda')
  }

  const suffix = search.toString()

  return `#/${page}${suffix ? `?${suffix}` : ''}`
}
