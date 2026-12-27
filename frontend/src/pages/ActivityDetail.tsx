import { AgendaProposal } from '../components/AgendaProposal'
import { useAgenda } from '../lib/useAgenda'
import { ActivityComments } from '../components/ActivityComments'
import { PreferenceControls } from '../components/PreferenceControls'
import { useState } from 'react'
import type { Catalog } from '../lib/catalog'
import { ActivityGastronomy } from '../components/ActivityGastronomy'
import { ActivityTrailDetails } from '../components/ActivityTrailDetails'
import { formatTrailMetric } from '../lib/trailFormat'
import { ActivityMedia } from '../components/ActivityMedia'
import {
  ActivityEnrichmentDetails,
  ActivitySpecialties,
} from '../components/ActivityEnrichmentDetails'
import {
  formatEnrichmentDuration,
  formatEnrichmentBudget,
} from '../lib/enrichmentFormat'
import { safeExternalUrl } from '../lib/urls'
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
  const { items: agendaItems } = useAgenda()
  const [shareStatus, setShareStatus] = useState('')


  const activity = catalog.activities.find(
    item => item.id === route.activityId,
  )

  const backHref = route.origin === 'agenda'
    ? routeHref('agenda')
    : routeHref('explorar', {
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
          {route.origin === 'agenda' ? '← Voltar à agenda' : '← Voltar ao catálogo'}
        </a>
      </div>
    )
  }

  const enrichment = activity.enrichment
  const location = enrichment?.address ?? activity.location
  const openingHours = enrichment?.hours ?? activity.editorial?.openingHours
  const mapUrl = location
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${activity.name}, ${location}`)}`
    : null

  const editorial = activity.editorial
  const rating = editorial?.rating

  const validRating = rating &&
    Number.isFinite(rating.value) &&
    Number.isFinite(rating.scale) &&
    rating.scale > 0 &&
    rating.value >= 0 &&
    rating.value <= rating.scale &&
    rating.source &&
    safeExternalUrl(rating.sourceUrl)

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
      value: activity.trailDetails?.distanceKmReported !== undefined
        ? formatTrailMetric(activity.trailDetails.distanceKmReported, 'km')
        : typeof activity.distanceKm === 'number'
        ? `${activity.distanceKm.toLocaleString('pt-BR')} km`
        : 'A confirmar',
    },
    {
      label: 'Duração',
      value: activity.trailDetails?.durationMinutesReported !== undefined
        ? formatTrailMetric(activity.trailDetails.durationMinutesReported, 'min')
        : enrichment
        ? formatEnrichmentDuration(enrichment.durationMinutes)
        : formatDuration(activity.durationMinutes),
    },
    {
      label: 'Custo estimado',
      value: enrichment?.budget
        ? `${formatEnrichmentBudget(enrichment.budget)} (estimativa)`
        : typeof activity.estimatedCost === 'number'
          ? currency.format(activity.estimatedCost)
          : 'A confirmar',
    },
    {
      label: 'Avaliação',
      value: validRating && rating
        ? `${rating.value.toLocaleString('pt-BR')}/${rating.scale}`
        : 'A confirmar',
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
          {route.origin === 'agenda' ? '← Voltar à agenda' : '← Voltar ao catálogo'}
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

      <ActivityMedia activity={activity} />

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

        {location && (
          enrichment && mapUrl ? (
            <a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center break-words text-sm font-semibold text-petroleum underline"
            >
              {location} {'\u2197'}
            </a>
          ) : (
            <p className="text-sm text-muted">
              {location}
            </p>
          )
        )}

        {activity.eventDate && (
          <p className="text-sm font-semibold text-petroleum">
            Data informada: {formatDate(activity.eventDate)}
          </p>
        )}
      </header>

      <Card className="p-5">
        <PreferenceControls activityId={activity.id} />
                <AgendaProposal activity={activity} items={agendaItems} />
      </Card>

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

      {validRating && rating && (
        <p className="text-xs leading-relaxed text-muted">
          Avaliação de{' '}
          <a
            href={safeExternalUrl(rating.sourceUrl) ?? undefined}
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            {rating.source}
          </a>
          {typeof rating.reviewCount === 'number' &&
            ` · ${rating.reviewCount.toLocaleString('pt-BR')} avaliações`}
          {' · Consulta: '}
          {formatDate(rating.checkedAt)}
        </p>
      )}

      {(editorial?.costBasis || editorial?.distanceOrigin) && (
        <div className="space-y-1 text-xs text-muted">
          {editorial.costBasis && (
            <p>Referência de preço: {editorial.costBasis}</p>
          )}
          {editorial.distanceOrigin && (
            <p>Origem da distância: {editorial.distanceOrigin}</p>
          )}
        </div>
      )}

      <Card className="space-y-3 p-5 md:p-6">
        <h2 className="section-title">Sobre a experiência</h2>

        <p className="whitespace-pre-line text-sm leading-relaxed text-muted">
          {enrichment?.description ?? (activity.description || 'Descrição em preparação.')}
        </p>

        <ActivitySpecialties
          specialties={enrichment?.specialties}
        />
      </Card>

      {activity.trailDetails && (
        <ActivityTrailDetails details={activity.trailDetails} />
      )}

      {Boolean(editorial?.highlights?.length) && (
        <Card className="space-y-3 p-5 md:p-6">
          <h2 className="section-title">Destaques</h2>

          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted">
            {editorial?.highlights?.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </Card>
      )}

      <Card className="space-y-4 p-5 md:p-6">
        <h2 className="section-title">Planeje sua visita</h2>

        {openingHours && (
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-petroleum">
              Horários
            </h3>
            <p className="whitespace-pre-line text-sm text-muted">
              {openingHours}
            </p>
          </div>
        )}

        {Boolean(editorial?.practicalTips?.length) && (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-petroleum">
              Dicas práticas
            </h3>
            <ul className="list-disc space-y-2 pl-5 text-sm text-muted">
              {editorial?.practicalTips?.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        {location ? (
          <div className="space-y-2">
            <p className="text-sm text-muted">
              Local informado: {location}
            </p>

            <a
              href={mapUrl ?? undefined}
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

        {enrichment && (
          <ActivityEnrichmentDetails enrichment={enrichment} />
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
        ) : !enrichment?.links?.length ? (
          <p className="text-sm text-muted">
            Links e informações adicionais em preparação.
          </p>
        ) : null}

        {activity.notes && (
          <p className="rounded-xl bg-sand/50 p-3 text-xs leading-relaxed text-muted">
            {activity.notes}
          </p>
        )}
      </Card>

      {enrichment && (
        <ActivityGastronomy enrichment={enrichment} />
      )}

      <ActivityComments activityId={activity.id} />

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

      {Boolean(editorial?.references?.length) && (
        <Card className="space-y-3 p-5">
          <h2 className="text-lg font-semibold text-petroleum">
            Referências editoriais
          </h2>

          {editorial?.references?.map((reference, index) => {
            const url = safeExternalUrl(reference.url)

            if (!url) return null

            return (
              <div key={index} className="space-y-1">
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="break-words text-sm text-petroleum underline"
                >
                  {reference.title}
                </a>
                <p className="text-xs text-muted">
                  Consulta: {formatDate(reference.checkedAt)}
                  {reference.fields?.length
                    ? ` · ${reference.fields.join(', ')}`
                    : ''}
                </p>
              </div>
            )
          })}
        </Card>
      )}

      <div className="space-y-2 text-xs leading-relaxed text-muted">
        <p>
          {enrichment || editorial?.level === 'detailed'
            ? 'Informações detalhadas.'
            : editorial?.level === 'basic'
              ? 'Informações essenciais.'
              : 'Informações em preparação.'}
          {editorial?.updatedAt &&
            ` Atualização: ${formatDate(editorial.updatedAt)}.`}
        </p>
        <p>
          Valores, datas e disponibilidade devem ser confirmados antes da visita.
        </p>
      </div>
    </article>
  )
}
