import { useState } from 'react'
import type { Catalog } from '../lib/catalog'
import { categoryIcons } from '../lib/catalog'
import type { Route } from '../lib/navigation'
import { routeHref } from '../lib/navigation'
import { Button, Card, EmptyState, Tag } from '../components/ui'

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

function safeWebUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null

  try {
    const url = new URL(value, window.location.href)

    return url.protocol === 'https:' || url.protocol === 'http:'
      ? url.href
      : null
  } catch {
    return null
  }
}

function formatDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)

  return match
    ? `${match[3]}/${match[2]}/${match[1]}`
    : value
}

function formatDuration(value: number | null): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return 'A confirmar'
  }

  const hours = Math.floor(value / 60)
  const minutes = value % 60

  return [
    hours ? `${hours}h` : '',
    minutes ? `${minutes}min` : '',
  ].filter(Boolean).join(' ') || '0 min'
}

export function ActivityDetail({
  catalog,
  route,
}: {
  catalog: Catalog
  route: Route
}) {
  const [shareStatus, setShareStatus] = useState('')
  const [imageFailed, setImageFailed] = useState(false)

  const activity = catalog.activities.find(
    item => item.id === route.activityId,
  )

  const backHref = routeHref('explorar', {
    category: route.category,
    subcategory: route.subcategory,
    query: route.query,
    sort: route.sort,
    view: route.view,
  })

  if (!activity) {
    return (
      <div className="space-y-4">
        <EmptyState
          title="Experiência não encontrada"
          description="O endereço pode estar incorreto ou desatualizado."
        />

        <a
          href={backHref}
          className="inline-flex min-h-11 items-center font-semibold text-petroleum"
        >
          ← Voltar ao catálogo
        </a>
      </div>
    )
  }

  const imageUrl = (activity.images ?? [])
    .map(safeWebUrl)
    .find((url): url is string => Boolean(url))

  const links = [...new Set(
    (activity.links ?? [])
      .map(safeWebUrl)
      .filter((url): url is string => Boolean(url)),
  )]

  const sources = [...new Set(
    (activity.sources ?? [])
      .map(safeWebUrl)
      .filter((url): url is string => Boolean(url)),
  )]

  const facts = [
    {
      label: 'Distância',
      value: typeof activity.distanceKm === 'number'
        ? `${activity.distanceKm.toLocaleString('pt-BR')} km`
        : 'A confirmar',
    },
    {
      label: 'Duração',
      value: formatDuration(activity.durationMinutes),
    },
    {
      label: 'Custo estimado',
      value: typeof activity.estimatedCost === 'number'
        ? currency.format(activity.estimatedCost)
        : 'A confirmar',
    },
    {
      label: 'Avaliação',
      value: 'A confirmar',
    },
  ]

  async function share() {
    if (!activity) return

    const url = new URL(window.location.href)

    url.hash = routeHref('explorar', {
      activityId: activity.id,
    })

    try {
      if (navigator.share) {
        await navigator.share({
          title: activity.name,
          url: url.href,
        })

        setShareStatus('')
      } else {
        await navigator.clipboard.writeText(url.href)
        setShareStatus('Link copiado.')
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        return
      }

      setShareStatus(`Copie este endereço: ${url.href}`)
    }
  }

  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <a
          href={backHref}
          className="inline-flex min-h-11 items-center text-sm font-semibold text-petroleum hover:underline"
        >
          ← Voltar ao catálogo
        </a>

        <Button variant="secondary" onClick={share}>
          Compartilhar
        </Button>
      </div>

      {shareStatus && (
        <p role="status" className="break-all text-sm text-muted">
          {shareStatus}
        </p>
      )}

      <div className="overflow-hidden rounded-[24px] bg-sand">
        {imageUrl && !imageFailed ? (
          <img
            src={imageUrl}
            alt={activity.name}
            onError={() => setImageFailed(true)}
            className="aspect-video w-full object-cover"
          />
        ) : (
          <div className="flex aspect-video flex-col items-center justify-center gap-3">
            <span aria-hidden="true" className="text-6xl">
              {categoryIcons[activity.category] ?? '✨'}
            </span>

            <span className="text-xs text-muted">
              Fotografia em preparação
            </span>
          </div>
        )}
      </div>

      <header className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <Tag>{activity.category}</Tag>

          {activity.subcategory && (
            <Tag>{activity.subcategory}</Tag>
          )}
        </div>

        <h1 className="break-words text-3xl font-bold tracking-tight text-petroleum md:text-4xl">
          {activity.name}
        </h1>

        {activity.location && (
          <p className="text-sm text-muted">
            {activity.location}
          </p>
        )}

        {activity.eventDate && (
          <p className="text-sm font-semibold text-petroleum">
            Data informada: {formatDate(activity.eventDate)}
          </p>
        )}
      </header>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {facts.map(fact => (
          <Card key={fact.label} className="space-y-2 p-4">
            <p className="text-xs text-muted">{fact.label}</p>
            <p className="break-words text-sm font-semibold text-petroleum">
              {fact.value}
            </p>
          </Card>
        ))}
      </div>

      <Card className="space-y-3 p-5 md:p-6">
        <h2 className="section-title">Sobre a experiência</h2>

        <p className="whitespace-pre-line text-sm leading-relaxed text-muted">
          {activity.description || 'Descrição em preparação.'}
        </p>
      </Card>

      <Card className="space-y-4 p-5 md:p-6">
        <h2 className="section-title">Planeje sua visita</h2>

        {activity.location ? (
          <div className="space-y-2">
            <p className="text-sm text-muted">
              Local informado: {activity.location}
            </p>

            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${activity.name}, ${activity.location}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center font-semibold text-petroleum hover:underline"
            >
              Buscar localização no mapa ↗
            </a>
          </div>
        ) : (
          <p className="text-sm text-muted">
            Localização em preparação.
          </p>
        )}

        {links.length > 0 ? (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-petroleum">
              Links relacionados
            </h3>

            {links.map((url, index) => (
              <a
                key={url}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="block break-all rounded-xl bg-sand/50 p-3 text-sm text-petroleum hover:underline"
              >
                Link {index + 1} · {new URL(url).hostname} ↗
              </a>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted">
            Links e informações adicionais em preparação.
          </p>
        )}

        {activity.notes && (
          <p className="rounded-xl bg-sand/50 p-3 text-xs leading-relaxed text-muted">
            {activity.notes}
          </p>
        )}
      </Card>

      {sources.length > 0 && (
        <Card className="space-y-3 p-5">
          <h2 className="text-lg font-semibold text-petroleum">
            Fontes
          </h2>

          {sources.map(url => (
            <a
              key={url}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="block break-all text-sm text-petroleum underline"
            >
              {new URL(url).hostname}
            </a>
          ))}
        </Card>
      )}

      <p className="text-xs leading-relaxed text-muted">
        Valores, datas e disponibilidade devem ser confirmados antes da visita.
      </p>
    </article>
  )
}
