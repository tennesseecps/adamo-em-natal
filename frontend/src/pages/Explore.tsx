import type { Catalog } from '../lib/catalog'
import { categoryIcons, normalizeSearch } from '../lib/catalog'
import type { Route } from '../lib/navigation'
import { routeHref } from '../lib/navigation'
import { Card, EmptyState, SectionHeading, Tag } from '../components/ui'

export function Explore({
  catalog,
  route,
}: {
  catalog: Catalog
  route: Route
}) {
  const query = normalizeSearch(route.query)

  const activities = catalog.activities.filter(activity => {
    const categoryMatches =
      !route.category || activity.category === route.category

    const searchMatches = !query || normalizeSearch(
      [
        activity.name,
        activity.category,
        activity.subcategory,
        activity.location,
        activity.description,
      ].filter(Boolean).join(' '),
    ).includes(query)

    return categoryMatches && searchMatches
  })

  return (
    <div className="space-y-6">
      <SectionHeading
        title={route.category || 'Explorar experiências'}
        subtitle={`${activities.length} experiências encontradas`}
      />

      {route.query && (
        <p className="text-sm text-muted">
          Busca: <strong>{route.query}</strong>
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <a
          href={routeHref('explorar')}
          className={`rounded-full px-4 py-2 text-sm font-semibold ${
            !route.category ? 'bg-petroleum text-white' : 'bg-sand text-petroleum'
          }`}
        >
          Todas
        </a>
        {catalog.categories.map(category => (
          <a
            key={category}
            href={routeHref('explorar', { category, query: route.query })}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              route.category === category
                ? 'bg-petroleum text-white'
                : 'bg-sand text-petroleum'
            }`}
          >
            {category}
          </a>
        ))}
      </div>

      {activities.length === 0 ? (
        <EmptyState
          title="Nenhuma experiência encontrada"
          description="Experimente outra categoria ou termo de busca."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {activities.map(activity => (
            <Card key={activity.id} className="flex items-start gap-4 p-4">
              <span
                aria-hidden="true"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sand text-2xl"
              >
                {categoryIcons[activity.category] ?? '✨'}
              </span>
              <div className="min-w-0 space-y-2">
                <h2 className="font-semibold leading-snug text-petroleum">
                  {activity.name}
                </h2>
                <Tag>{activity.subcategory || activity.category}</Tag>
                {activity.location && (
                  <p className="text-xs text-muted">{activity.location}</p>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
