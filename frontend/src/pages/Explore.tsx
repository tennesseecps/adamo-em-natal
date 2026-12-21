import { AgendaProposal } from '../components/AgendaProposal'
import { useAgenda } from '../lib/useAgenda'
import { PreferenceControls } from '../components/PreferenceControls'
import { useCollaboration } from '../lib/collaborationContext'
import { useAuth } from '../lib/authContext'
import { useState } from 'react'
import type { Catalog } from '../lib/catalog'
import { ActivityMedia } from '../components/ActivityMedia'
import { ActivityEnrichmentSummary } from '../components/ActivityEnrichmentSummary'
import {

  categoryOrder,
  normalizeSearch,
} from '../lib/catalog'
import type {
  ExploreParams,
  Route,
  SortOrder,
  ViewMode,
} from '../lib/navigation'
import { routeHref } from '../lib/navigation'
import {
  Button,
  Card,
  EmptyState,
  SectionHeading,
  Tag,
} from '../components/ui'

const collator = new Intl.Collator('pt-BR', {
  sensitivity: 'base',
  numeric: true,
})

const fieldClass =
  'min-h-11 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-sm text-ink'

export function Explore({
  catalog,
  route,
}: {
  catalog: Catalog
  route: Route
}) {
  const { items: agendaItems } = useAgenda()
  const filters: ExploreParams = route
  const { session } = useAuth()
  const { preferences, loading } = useCollaboration()
  const [onlyUnvoted, setOnlyUnvoted] = useState(false)
  const votedCount = catalog.activities.filter(activity =>
    preferences.votes[activity.id] !== undefined,
  ).length

  function updateFilters(patch: Partial<ExploreParams>) {
    const next = {
      ...filters,
      category: effectiveCategory,
      subcategory: effectiveSubcategory,
      ...patch,
    }

    const terms = normalizeSearch(next.query)
      .split(/\s+/)
      .filter(Boolean)

    const matches = searchIndex
      .filter(({ text }) =>
        terms.every(term => text.includes(term)),
      )
      .map(({ activity }) => activity)

    if (
      next.category &&
      !matches.some(activity => activity.category === next.category)
    ) {
      next.category = ''
      next.subcategory = ''
    }

    if (
      next.subcategory &&
      !matches.some(activity =>
        (!next.category || activity.category === next.category) &&
        activity.subcategory === next.subcategory,
      )
    ) {
      next.subcategory = ''
    }

    // Route is the single source of truth.

    // Keep the URL synchronized without reloading the page,
    // moving the scroll position or creating a history entry
    // for every character typed.
    window.history.replaceState(
      window.history.state,
      '',
      routeHref('explorar', next),
    )

    window.dispatchEvent(new Event('catalog-route-change'))
  }

  const searchIndex = catalog.activities.map(activity => ({
    activity,
    text: normalizeSearch([
      activity.name,
      activity.category,
      activity.subcategory,
      activity.location,
      activity.description,
      activity.enrichment?.description,
      activity.enrichment?.address,
      ...(activity.enrichment?.specialties ?? []),
    ].filter(Boolean).join(' ')),
  }))

  const terms = normalizeSearch(filters.query)
    .split(/\s+/)
    .filter(Boolean)

  const searchMatches = searchIndex
    .filter(({ text }) =>
      terms.every(term => text.includes(term)),
    )
    .map(({ activity }) => activity)

  const categoryCounts = new Map<string, number>()

  for (const activity of searchMatches) {
    categoryCounts.set(
      activity.category,
      (categoryCounts.get(activity.category) ?? 0) + 1,
    )
  }

  const categories = [
    ...categoryOrder.filter(c => categoryCounts.has(c)),
    ...catalog.categories.filter(c =>
      !categoryOrder.includes(c) && categoryCounts.has(c),
    ),
  ]

  const effectiveCategory = categories.includes(filters.category)
    ? filters.category
    : ''

  const categoryMatches = searchMatches.filter(activity =>
    !effectiveCategory || activity.category === effectiveCategory,
  )

  const subcategoryCounts = new Map<string, number>()

  for (const activity of categoryMatches) {
    if (activity.subcategory) {
      subcategoryCounts.set(
        activity.subcategory,
        (subcategoryCounts.get(activity.subcategory) ?? 0) + 1,
      )
    }
  }

  const subcategories = [...subcategoryCounts.keys()]
    .sort(collator.compare)

  const effectiveSubcategory = subcategories.includes(filters.subcategory)
    ? filters.subcategory
    : ''

  const activities = categoryMatches.filter(activity =>
    (!effectiveSubcategory ||
      activity.subcategory === effectiveSubcategory) &&
    (!session || !onlyUnvoted ||
      preferences.votes[activity.id] === undefined),
  )

  if (filters.sort === 'name-asc') {
    activities.sort((a, b) => collator.compare(a.name, b.name))
  }

  if (filters.sort === 'name-desc') {
    activities.sort((a, b) => collator.compare(b.name, a.name))
  }

  if (filters.sort === 'category') {
    activities.sort((a, b) =>
      collator.compare(a.category, b.category) ||
      collator.compare(a.name, b.name),
    )
  }

  const activeFilters = Boolean(
    filters.query ||
    filters.category ||
    filters.subcategory ||
    filters.sort !== 'original',
  )

  function clearFilters() {
    setOnlyUnvoted(false)
    updateFilters({
      query: '',
      category: '',
      subcategory: '',
      sort: 'original',
    })
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        title="Explorar experiências"
        subtitle={`${catalog.activities.length} possibilidades para sua viagem.`}
      />

      {session && !loading && (
        <Card className="space-y-3 p-4">
          <p className="text-sm font-semibold text-petroleum">
            {votedCount} de {catalog.activities.length} atividades votadas
          </p>
          <progress
            value={votedCount}
            max={catalog.activities.length}
            aria-label="Progresso da votacao"
            className="h-2 w-full accent-petroleum"
          />
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={onlyUnvoted}
              onChange={event => setOnlyUnvoted(event.target.checked)}
              className="h-4 w-4 accent-petroleum"
            />
            Mostrar apenas atividades ainda sem voto
          </label>
        </Card>
      )}

      <Card className="space-y-4 p-4 md:p-6">
        <div className="space-y-2">
          <label
            htmlFor="catalog-search"
            className="text-sm font-semibold text-petroleum"
          >
            Buscar experiências
          </label>

          <div className="flex items-center gap-2 rounded-xl border border-black/10 bg-white px-3">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="shrink-0 text-muted"
            >
              <circle cx="10.5" cy="10.5" r="6.5" />
              <path d="m16 16 5 5" />
            </svg>

            <input
              id="catalog-search"
              type="search"
              value={filters.query}
              onChange={event =>
                updateFilters({ query: event.target.value })
              }
              placeholder="Passeio, lugar ou atividade"
              className="min-h-12 min-w-0 flex-1 bg-transparent text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="space-y-2">
            <span className="text-xs font-semibold text-petroleum">
              Categoria
            </span>

            <select
              value={effectiveCategory}
              onChange={event => updateFilters({
                category: event.target.value,
                subcategory: '',
              })}
              className={fieldClass}
            >
              <option value="">Todas ({searchMatches.length})</option>
              {categories.map(category => (
                <option key={category} value={category}>
                  {category} ({categoryCounts.get(category) ?? 0})
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-2">
            <span className="text-xs font-semibold text-petroleum">
              Subcategoria
            </span>

            <select
              value={effectiveSubcategory}
              disabled={subcategories.length === 0}
              onChange={event =>
                updateFilters({ subcategory: event.target.value })
              }
              className={`${fieldClass} disabled:opacity-50`}
            >
              <option value="">
                {subcategories.length
                  ? 'Todas as subcategorias'
                  : 'Não disponível'}
              </option>

              {subcategories.map(subcategory => (
                <option key={subcategory} value={subcategory}>
                  {subcategory} ({subcategoryCounts.get(subcategory) ?? 0})
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-2 sm:col-span-2 lg:col-span-1">
            <span className="text-xs font-semibold text-petroleum">
              Ordenação
            </span>

            <select
              value={filters.sort}
              onChange={event =>
                updateFilters({ sort: event.target.value as SortOrder })
              }
              className={fieldClass}
            >
              <option value="original">Ordem original</option>
              <option value="name-asc">Nome: A–Z</option>
              <option value="name-desc">Nome: Z–A</option>
              <option value="category">Por categoria</option>
            </select>
          </label>
        </div>

        {activeFilters && (
          <div className="flex flex-wrap items-center gap-2">
            {effectiveCategory && <Tag>{effectiveCategory}</Tag>}
            {effectiveSubcategory && <Tag>{effectiveSubcategory}</Tag>}
            {filters.query && <Tag>Busca: {filters.query}</Tag>}

            <Button variant="ghost" onClick={clearFilters}>
              Limpar filtros
            </Button>
          </div>
        )}
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p
          role="status"
          aria-live="polite"
          className="text-sm font-medium text-muted"
        >
          {activities.length} de {catalog.activities.length} experiências
        </p>

        <div
          role="group"
          aria-label="Modo de visualização"
          className="flex rounded-xl bg-sand/70 p-1"
        >
          {([
            { value: 'list', label: 'Lista' },
            { value: 'grid', label: 'Grade' },
          ] as { value: ViewMode; label: string }[]).map(item => (
            <button
              key={item.value}
              type="button"
              aria-pressed={filters.view === item.value}
              onClick={() => updateFilters({ view: item.value })}
              className={`flex min-h-11 items-center gap-2 rounded-lg px-3 text-xs font-semibold ${
                filters.view === item.value
                  ? 'bg-petroleum text-white'
                  : 'text-petroleum'
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                width="17"
                height="17"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                aria-hidden="true"
              >
                {item.value === 'list' ? (
                  <path d="M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1" />
                ) : (
                  <path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z" />
                )}
              </svg>

              {item.label}
            </button>
          ))}
        </div>
      </div>

      {activities.length === 0 ? (
        <div className="space-y-3 text-center">
          <EmptyState
            title="Nenhuma experiência encontrada"
            description="Tente outro termo de busca ou remova os filtros."
          />

          <Button variant="secondary" onClick={clearFilters}>
            Ver todas as experiências
          </Button>
        </div>
      ) : (
        <div className={
          filters.view === 'grid'
            ? 'grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4'
            : 'grid grid-cols-1 gap-3 lg:grid-cols-2'
        }>
          {activities.map(activity => (
            <Card
              key={activity.id}
              className={
                filters.view === 'grid'
                  ? 'relative isolate cursor-pointer transition-colors hover:border-turquoise hover:bg-sand/30 focus-within:ring-2 focus-within:ring-turquoise flex min-w-0 flex-col gap-3 p-3 md:p-4'
                  : 'relative isolate cursor-pointer transition-colors hover:border-turquoise hover:bg-sand/30 focus-within:ring-2 focus-within:ring-turquoise flex min-w-0 items-start gap-4 p-4'
              }
            >
              <ActivityMedia
                key={activity.id}
                activity={activity}
                compact
                className={
                  filters.view === 'grid'
                    ? 'aspect-[16/10] w-full [&_a]:relative [&_a]:z-20'
                    : 'h-16 w-20 shrink-0 [&_a]:relative [&_a]:z-20'
                }
              />

              <div className="min-w-0 flex-1 space-y-2">
                <h2 className="break-words font-semibold leading-snug text-petroleum">
                  <a
                    href={routeHref('explorar', {
                      ...filters,
                      activityId: activity.id,
                    })}
                    className="hover:underline after:absolute after:inset-0 after:z-10 after:rounded-2xl after:content-['']"
                  >
                    {activity.name}
                  </a>
                </h2>

                <div className="flex flex-wrap gap-1">
                  <Tag>{activity.category}</Tag>
                  {activity.subcategory && (
                    <Tag>{activity.subcategory}</Tag>
                  )}
                </div>

                {(activity.enrichment?.address ?? activity.location) && (
                  <p className="break-words text-xs text-muted">
                    {activity.enrichment?.address ?? activity.location}
                  </p>
                )}

                {(activity.enrichment?.description ?? activity.description) && (
                  <p className="line-clamp-2 text-sm leading-relaxed text-muted">
                    {activity.enrichment?.description ?? activity.description}
                  </p>
                )}

                {activity.enrichment && (
                  <ActivityEnrichmentSummary
                    enrichment={activity.enrichment}
                  />
                )}

                <a
                  href={routeHref('explorar', {
                    ...filters,
                    activityId: activity.id,
                  })}
                  aria-label={`Ver detalhes de ${activity.name}`}
                  className="relative z-20 inline-flex min-h-11 items-center text-xs font-semibold text-petroleum hover:underline"
                >
                  Ver detalhes →
                </a>
                <PreferenceControls activityId={activity.id} />
                <AgendaProposal activity={activity} items={agendaItems} />
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
