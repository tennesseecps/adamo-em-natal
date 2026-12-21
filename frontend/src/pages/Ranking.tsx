import { AgendaProposal } from '../components/AgendaProposal'
import { useAgenda } from '../lib/useAgenda'
import type { AgendaItem } from '../lib/agenda'
import { useEffect, useState } from 'react'
import type { Activity, Catalog } from '../lib/catalog'
import { normalizeSearch } from '../lib/catalog'
import { useAuth } from '../lib/authContext'
import { loadRanking } from '../lib/ranking'
import type { RankingItem, RankingResult } from '../lib/ranking'
import { routeHref } from '../lib/navigation'
import { Button, Card, EmptyState, SectionHeading, Tag } from '../components/ui'

const levels = [
  {
    value: '3',
    label: 'Quero muito',
    color: 'bg-emerald-700',
  },
  {
    value: '2',
    label: 'Tenho interesse',
    color: 'bg-emerald-300',
  },
  {
    value: '1',
    label: 'Indiferente',
    color: 'bg-slate-400',
  },
  {
    value: '0',
    label: 'Prefiro n\u00e3o ir',
    color: 'bg-red-400',
  },
] as const

const collator = new Intl.Collator('pt-BR', {
  sensitivity: 'base',
  numeric: true,
})

const fieldClass =
  'min-h-11 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-sm text-ink'

export function Ranking({ catalog }: { catalog: Catalog }) {
  const { session, checking, identify } = useAuth()

  return (
    <div className="space-y-5">
      <SectionHeading
        title="Ranking coletivo"
        subtitle={'Descubra as experi\u00eancias mais desejadas pelo grupo.'}
      />

      {checking ? (
        <p role="status" className="text-sm text-muted">
          Carregando...
        </p>
      ) : !session ? (
        <Card className="space-y-4 p-6 text-center">
          <p className="text-sm text-muted">
            Identifique-se para consultar as prefer&ecirc;ncias do grupo.
          </p>
          <Button onClick={identify}>Identificar-se</Button>
        </Card>
      ) : (
        <RankingContent
          key={session.token}
          token={session.token}
          catalog={catalog}
        />
      )}
    </div>
  )
}

function RankingContent({
  token,
  catalog,
}: {
  token: string
  catalog: Catalog
}) {
  const { signOut, identify } = useAuth()
  const { items: agendaItems } = useAgenda()

  const [result, setResult] = useState<RankingResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [onlyVoted, setOnlyVoted] = useState(true)

  useEffect(() => {
    const controller = new AbortController()

    loadRanking(token, controller.signal)
      .then(data => {
        if (!controller.signal.aborted) {
          setResult(data)
          setError('')
        }
      })
      .catch(err => {
        if (controller.signal.aborted) return

        if (err instanceof Error && err.message === 'API HTTP 401') {
          void signOut().then(identify)
          return
        }

        setError('N\u00e3o foi poss\u00edvel carregar o ranking.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, attempt])

  function reload() {
    setLoading(true)
    setError('')
    setAttempt(value => value + 1)
  }

  const activityMap = new Map(
    catalog.activities.map(activity => [activity.id, activity]),
  )

  const entries = (result?.items ?? []).flatMap(item => {
    const activity = activityMap.get(item.activity_id)

    return activity ? [{ item, activity }] : []
  })

  const votedActivities = entries.filter(
    ({ item }) => item.voted_count > 0,
  ).length

  const totalVotes = entries.reduce(
    (sum, { item }) => sum + item.voted_count,
    0,
  )

  const possibleVotes =
    (result?.participant_count ?? 0) * entries.length

  const search = normalizeSearch(query)

  const visible = entries
    .filter(({ item, activity }) =>
      (!onlyVoted || item.voted_count > 0) &&
      (!category || activity.category === category) &&
      (!search || normalizeSearch(activity.name).includes(search)),
    )
    .sort((a, b) =>
      (a.item.rank ?? Infinity) - (b.item.rank ?? Infinity) ||
      collator.compare(a.activity.name, b.activity.name),
    )

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted">
          Classifica&ccedil;&atilde;o pela soma dos pontos.
        </p>

        <Button
          variant="secondary"
          disabled={loading}
          onClick={reload}
        >
          {loading ? 'Atualizando...' : 'Atualizar'}
        </Button>
      </div>

      {error && (
        <Card className="p-4">
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        </Card>
      )}

      {loading && !result && (
        <p role="status" className="text-sm text-muted">
          Carregando ranking...
        </p>
      )}

      {result && (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              {
                label: 'Participantes',
                value: result.participant_count,
              },
              {
                label: 'Atividades avaliadas',
                value: `${votedActivities}/${entries.length}`,
              },
              {
                label: 'Votos registrados',
                value: `${totalVotes}/${possibleVotes}`,
              },
              {
                label: 'Participa\u00e7\u00e3o geral',
                value: `${possibleVotes
                  ? Math.round(totalVotes / possibleVotes * 100)
                  : 0}%`,
              },
            ].map(metric => (
              <Card key={metric.label} className="space-y-1 p-4">
                <p className="text-xs text-muted">{metric.label}</p>
                <p className="text-xl font-bold text-petroleum">
                  {metric.value}
                </p>
              </Card>
            ))}
          </div>

          <Card className="space-y-4 p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1">
                <span className="text-xs font-semibold text-petroleum">
                  Buscar
                </span>
                <input
                  type="search"
                  value={query}
                  onChange={event => setQuery(event.target.value)}
                  placeholder="Nome da atividade"
                  className={fieldClass}
                />
              </label>

              <label className="space-y-1">
                <span className="text-xs font-semibold text-petroleum">
                  Categoria
                </span>
                <select
                  value={category}
                  onChange={event => setCategory(event.target.value)}
                  className={fieldClass}
                >
                  <option value="">Todas</option>
                  {catalog.categories.map(value => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="flex min-h-11 items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={onlyVoted}
                onChange={event => setOnlyVoted(event.target.checked)}
                className="h-4 w-4 accent-petroleum"
              />
              Mostrar apenas atividades avaliadas
            </label>

            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {levels.map(level => (
                <span
                  key={level.value}
                  className="flex items-center gap-1.5 text-xs text-muted"
                >
                  <span className={`h-3 w-3 rounded-sm ${level.color}`} />
                  {level.label} ({level.value})
                </span>
              ))}
              <span className="flex items-center gap-1.5 text-xs text-muted">
                <span className="h-3 w-3 rounded-sm bg-slate-100 border border-black/10" />
                Sem voto
              </span>
            </div>
          </Card>

          <p className="text-xs text-muted">
            {visible.length} atividades exibidas.
            A posi&ccedil;&atilde;o considera todo o cat&aacute;logo.
          </p>

          {visible.length === 0 ? (
            <EmptyState
              title="Nenhuma atividade encontrada"
              description={'Ajuste os filtros ou comece a votar no cat\u00e1logo.'}
            />
          ) : (
            <div className="space-y-3">
              {visible.map(({ item, activity }) => (
                <RankingRow
                  key={item.activity_id}
                  item={item}
                  activity={activity}
                  total={result.participant_count}
                  maximum={result.maximum_score}
                  agendaItems={agendaItems}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

function RankingRow({
  item,
  activity,
  total,
  maximum,
  agendaItems,
}: {
  item: RankingItem
  activity: Activity
  total: number
  maximum: number
  agendaItems: AgendaItem[]
}) {
  return (
    <Card className="space-y-3 p-4">
      <div className="flex items-start gap-3">
        <div className="w-10 shrink-0 text-center">
          <p className="text-xl font-bold text-petroleum">
            {item.rank === null ? '-' : `${item.rank}\u00ba`}
          </p>
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <a
            href={routeHref('explorar', {
              activityId: activity.id,
            })}
            className="break-words font-semibold text-petroleum hover:underline"
          >
            {activity.name}
          </a>

          <div className="flex flex-wrap gap-1">
            <Tag>{activity.category}</Tag>
          </div>
        </div>

        <div className="shrink-0 text-right">
          <p className="text-xl font-bold text-petroleum">
            {item.rank === null ? '-' : item.score}
          </p>
          <p className="text-xs text-muted">
            de {maximum} pts
          </p>
        </div>
      </div>

      <div
        className="flex h-3 overflow-hidden rounded-full bg-slate-100"
        role="img"
        aria-label={levels.map(level =>
          `${level.label}: ${item.distribution[level.value]}`,
        ).join(', ') + `, Sem voto: ${item.pending_count}`}
      >
        {levels.map(level => (
          <div
            key={level.value}
            className={level.color}
            style={{
              width: `${total
                ? item.distribution[level.value] / total * 100
                : 0}%`,
            }}
          />
        ))}
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-2">
        {levels.map(level => (
          <span
            key={level.value}
            className="flex items-center gap-1 text-xs text-muted"
          >
            <span className={`h-2.5 w-2.5 rounded-sm ${level.color}`} />
            {item.distribution[level.value]}
          </span>
        ))}
        <span className="text-xs text-muted">
          Sem voto: {item.pending_count}
        </span>
      </div>

      <div className="flex flex-wrap justify-between gap-2 text-xs text-muted">
        <span>{item.voted_count}/{total} participantes votaram</span>
        <span>Favoritos: {item.favorite_count}</span>
      </div>
      <AgendaProposal activity={activity} items={agendaItems} />
    </Card>
  )
}
