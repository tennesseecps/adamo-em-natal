import { useEffect, useRef, useState } from 'react'
import type { Catalog, Activity } from '../lib/catalog'
import { normalizeSearch } from '../lib/catalog'
import { useAuth } from '../lib/authContext'
import { useAgenda } from '../lib/useAgenda'
import type { AgendaItem, Period, AdminAgendaAction } from '../lib/agenda'
import {
  periods,
  tripDays,
  withdrawProposal,
  changeAgendaStatus,
  notifyAgendaChanged,
} from '../lib/agenda'
import { loadRanking } from '../lib/ranking'
import type { RankingItem } from '../lib/ranking'
import { routeHref } from '../lib/navigation'
import { AgendaProposalDialog } from '../components/AgendaProposal'
import { AgendaAdminControls } from '../components/AgendaAdminControls'
import { AgendaFinance } from '../components/AgendaFinance'
import { AgendaDetailsDialog, AgendaDetailsSummary } from '../components/AgendaDetailsDialog'
import {
  Button,
  Card,
  EmptyState,
  SectionHeading,
  Tag,
} from '../components/ui'

type Mode = 'planning' | 'official' | 'finance'

type AgendaView = 'day' | 'trip'

const agendaViewKey = 'adamo.agenda.view'
const agendaDayKey = 'adamo.agenda.selectedDay'
const agendaModeKey = 'adamo.agenda.mode'
const tripCollapsedKey = 'adamo.agenda.trip.collapsed'
const tripFilterKey = 'adamo.agenda.trip.available'
const tripReturnKey = 'adamo.agenda.trip.return'

const tripPeriods = ['morning', 'afternoon', 'evening'] as const
const tripPeriodLabels = { morning: 'M', afternoon: 'T', evening: 'N' } as const

function periodOccupancy(items: AgendaItem[], period: Period) {
  const matching = items.filter(item =>
    item.period === period || item.period === 'all_day',
  )
  if (matching.some(item => item.status === 'confirmed')) return 'confirmed'
  if (matching.some(item => item.status === 'proposed')) return 'proposed'
  return 'free'
}

const occupancyLabels = {
  confirmed: 'Confirmada', proposed: 'Proposta', free: 'Livre',
}

const occupancySymbols = { confirmed: '●', proposed: '◐', free: '○' }

const occupancyStyles = {
  confirmed: 'bg-emerald-100 text-emerald-900',
  proposed: 'bg-amber-100 text-amber-900',
  free: 'bg-white text-petroleum ring-1 ring-inset ring-black/20',
}

function initialCollapsedDays() {
  const saved = readAgendaPreference(tripCollapsedKey)
  if (saved) {
    try {
      const parsed: unknown = JSON.parse(saved)
      if (Array.isArray(parsed)) {
        return tripDays.filter(day => parsed.includes(day.value)).map(day => day.value)
      }
    } catch {
      // Ignore outdated preferences.
    }
  }
  const selected = initialAgendaDay()
  return tripDays.filter(day => day.value !== selected).map(day => day.value)
}

function readAgendaPreference(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key)
  } catch {
    return null
  }
}

function saveAgendaPreference(key: string, value: string) {
  try {
    window.sessionStorage.setItem(key, value)
  } catch {
    // Navigation remains functional without storage.
  }
}

function currentTripDate() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Fortaleza',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())

  const part = (type: string) =>
    parts.find(value => value.type === type)?.value ?? ''

  return `${part('year')}-${part('month')}-${part('day')}`
}

function initialAgendaDay() {
  const saved = readAgendaPreference(agendaDayKey)

  if (tripDays.some(day => day.value === saved)) {
    return saved!
  }

  const today = currentTripDate()

  if (tripDays.some(day => day.value === today)) {
    return today
  }

  return today > tripDays[tripDays.length - 1].value
    ? tripDays[tripDays.length - 1].value
    : tripDays[0].value
}

function initialAgendaMode(): Mode {
  const saved = readAgendaPreference(agendaModeKey)

  return saved === 'official' || saved === 'finance'
    ? saved
    : 'planning'
}

type Editor =
  | { type: 'new'; day?: string; period?: Period }
  | { type: 'catalog'; activity: Activity; day?: string; period?: Period }
  | { type: 'custom'; day?: string; period?: Period }
  | { type: 'edit'; item: AgendaItem }

const periodOrder: Period[] = [
  'all_day', 'morning', 'afternoon', 'evening',
]

const fieldClass =
  'min-h-11 w-full rounded-xl border border-black/15 bg-white px-3 py-2 text-sm'

export function Agenda({ catalog }: { catalog: Catalog }) {
  const { session, viewerSession, checking, identify } = useAuth()

  return (
    <div className="space-y-5">
      <SectionHeading
        title="Agenda da viagem"
        subtitle={'29 de dezembro a 8 de janeiro'}
      />

      {checking ? (
        <p role="status" className="text-sm text-muted">
          Carregando...
        </p>
      ) : !session && !viewerSession ? (
        <Card className="space-y-4 p-6 text-center">
          <p className="text-sm text-muted">
            Identifique-se para consultar e organizar a agenda.
          </p>
          <Button onClick={identify}>Identificar-se</Button>
        </Card>
      ) : (
        <AgendaContent
          key={session?.token ?? viewerSession?.token}
          catalog={catalog}
          token={session?.token ?? viewerSession?.token ?? ''}
          participantId={session?.participant.id ?? -1}
        />
      )}
    </div>
  )
}

function AgendaContent({
  catalog,
  token,
  participantId,
}: {
  catalog: Catalog
  token: string
  participantId: number
}) {
  const { items, error, loading, reload } = useAgenda()
  const { session, viewerSession, signOut, identify } = useAuth()
  const viewer = Boolean(viewerSession)
  const isAdmin = session?.participant.role === 'admin'

  const [mode, setMode] = useState<Mode>(() => viewer ? 'official' : initialAgendaMode())
  const [selectedDay, setSelectedDay] = useState(initialAgendaDay)
  const [agendaView, setAgendaView] = useState<AgendaView>(
    () => readAgendaPreference(agendaViewKey) === 'trip'
      ? 'trip'
      : 'day',
  )

  useEffect(() => {
    saveAgendaPreference(agendaViewKey, agendaView)
  }, [agendaView])
  const [collapsedDays, setCollapsedDays] = useState(initialCollapsedDays)
  const [onlyAvailable, setOnlyAvailable] = useState(
    () => readAgendaPreference(tripFilterKey) === 'true',
  )
  const [tripJump, setTripJump] = useState<{ day: string } | null>(null)
  const tripNavigatorRef = useRef<HTMLDivElement>(null)
  const tripStripRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    saveAgendaPreference(tripCollapsedKey, JSON.stringify(collapsedDays))
  }, [collapsedDays])

  useEffect(() => {
    saveAgendaPreference(tripFilterKey, String(onlyAvailable))
  }, [onlyAvailable])

  useEffect(() => {
    if (agendaView !== 'trip' || mode === 'finance' || loading || error) return
    const strip = tripStripRef.current
    const active = strip?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (!strip || !active) return
    strip.scrollLeft += active.getBoundingClientRect().left - strip.getBoundingClientRect().left -
      (strip.clientWidth - active.getBoundingClientRect().width) / 2
  }, [selectedDay, agendaView, mode, loading, error])

  useEffect(() => {
    if (agendaView !== 'trip' || mode === 'finance' || loading || error) return
    const saved = readAgendaPreference(tripReturnKey)
    if (!saved) return
    let target: { id: string; offset: number; scroll: number }
    try {
      target = JSON.parse(saved)
      if (!target || typeof target.id !== 'string' ||
        !Number.isFinite(target.offset) || !Number.isFinite(target.scroll)) {
        saveAgendaPreference(tripReturnKey, '')
        return
      }
    } catch {
      saveAgendaPreference(tripReturnKey, '')
      return
    }
    const frame = window.requestAnimationFrame(() => {
      const anchor = document.getElementById(target.id)
      window.scrollTo({ top: anchor
        ? window.scrollY + anchor.getBoundingClientRect().top - target.offset
        : target.scroll, behavior: 'auto' })
      saveAgendaPreference(tripReturnKey, '')
    })
    return () => window.cancelAnimationFrame(frame)
  }, [agendaView, mode, loading, error])

  useEffect(() => {
    if (!tripJump || agendaView !== 'trip' || mode === 'finance' || loading || error) return
    const frame = window.requestAnimationFrame(() => {
      const anchor = document.getElementById('trip-day-' + tripJump.day)
      if (!anchor) {
        setTripJump(null)
        return
      }
      const offset = (tripNavigatorRef.current?.offsetHeight ?? 0) + 8
      window.scrollTo({ top: window.scrollY + anchor.getBoundingClientRect().top - offset, behavior: 'auto' })
      setTripJump(null)
    })
    return () => window.cancelAnimationFrame(frame)
  }, [tripJump, agendaView, mode, loading, error])

  function jumpToTripDay(day: string) {
    setSelectedDay(day)
    setCollapsedDays(previous => previous.filter(value => value !== day))
    setTripJump({ day })
  }

  function rememberTripPosition(day: string, id: string) {
    const anchor = document.getElementById(id)
    saveAgendaPreference(agendaViewKey, 'trip')
    saveAgendaPreference(agendaDayKey, day)
    saveAgendaPreference(tripReturnKey, JSON.stringify({
      id, offset: anchor?.getBoundingClientRect().top ?? 0, scroll: window.scrollY,
    }))
  }

  const dateStripRef = useRef<HTMLDivElement>(null)
  const dateNavigatorRef = useRef<HTMLDivElement>(null)

  const selectedDayIndex = tripDays.findIndex(
    day => day.value === selectedDay,
  )

  useEffect(() => {
    saveAgendaPreference(agendaDayKey, selectedDay)
  }, [selectedDay])

  useEffect(() => {
    if (!viewer) saveAgendaPreference(agendaModeKey, mode)
  }, [mode, viewer])

  useEffect(() => {
    if (mode === 'finance') return

    const strip = dateStripRef.current
    const active = strip?.querySelector<HTMLElement>(
      '[aria-pressed="true"]',
    )

    if (!strip || !active) return

    const stripRect = strip.getBoundingClientRect()
    const activeRect = active.getBoundingClientRect()

    strip.scrollLeft +=
      activeRect.left - stripRect.left -
      (strip.clientWidth - activeRect.width) / 2
  }, [selectedDay, mode, agendaView, loading, error])

  function openDay(value: string) {
    selectDay(value)
    setAgendaView('day')
    window.scrollTo({ top: 0, behavior: 'auto' })
  }

  function selectDay(value: string) {
    if (!tripDays.some(day => day.value === value)) return

    setSelectedDay(value)

    const navigator = dateNavigatorRef.current

    if (navigator && navigator.getBoundingClientRect().top <= 1) {
      navigator.scrollIntoView({ block: 'start' })
    }
  }
  const [editor, setEditor] = useState<Editor | null>(null)
  const [detailsItem, setDetailsItem] = useState<AgendaItem | null>(null)
  const [ranking, setRanking] = useState<RankingItem[]>([])
  const [rankingError, setRankingError] = useState(false)
  const [revision, setRevision] = useState(0)
  const [busyId, setBusyId] = useState<number | null>(null)
  const [withdrawId, setWithdrawId] = useState<number | null>(null)
  const [feedback, setFeedback] = useState('')
  const [failure, setFailure] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    if (viewer) return () => controller.abort()
    loadRanking(token, controller.signal)
      .then(result => {
        if (!controller.signal.aborted) {
          setRanking(result.items)
          setRankingError(false)
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setRankingError(true)
      })

    return () => controller.abort()
  }, [token, revision, viewer])

  const rankingMap = new Map(
    ranking.map(item => [item.activity_id, item]),
  )

  const confirmed = items.filter(
    item => item.status === 'confirmed',
  )

  const proposed = items.filter(
    item => item.status === 'proposed',
  )

  const visible = mode === 'official'
    ? confirmed
    : items.filter(item =>
        item.status === 'confirmed' ||
        item.status === 'proposed',
      )

  const activeTripItems = [...confirmed, ...proposed]
  const tripSummary = tripDays.map((day, index) => {
    const activeItems = activeTripItems.filter(item => item.day === day.value && item.period !== null)
    const dayItems = visible.filter(item => item.day === day.value && item.period !== null)
      .sort((a, b) => (a.start_time ?? '99:99').localeCompare(b.start_time ?? '99:99'))
    const freeCount = tripPeriods.filter(period => periodOccupancy(activeItems, period) === 'free').length
    return { day, index, activeItems, dayItems, freeCount }
  })
  const shownTripDays = onlyAvailable ? tripSummary.filter(summary => summary.freeCount > 0) : tripSummary

  const unscheduled = confirmed.filter(
    item => !item.day || !item.period,
  )

  const archived = items.filter(item =>
    item.status === 'not_selected' || item.status === 'cancelled',
  )

  async function administer(item: AgendaItem, action: AdminAgendaAction) {
    if (viewer || busyId !== null) return

    const questions: Partial<Record<AdminAgendaAction, string>> = {
      confirm: 'Confirmar esta atividade? As propostas alternativas serao descartadas.',
      reject: 'Recusar esta proposta?',
      cancel: 'Cancelar esta atividade confirmada?',
      unconfirm: 'Retornar esta atividade ao planejamento?',
    }

    const question = questions[action]
    if (question && !window.confirm(question)) return

    setBusyId(item.id)
    setFailure('')
    setFeedback('')

    try {
      await changeAgendaStatus(token, item.id, action)
      notifyAgendaChanged()
      setFeedback('Agenda atualizada.')
    } catch (err) {
      const message = err instanceof Error ? err.message : ''

      if (message === 'API HTTP 401') {
        await signOut()
        identify()
        return
      }

      setFailure(message === 'API HTTP 409'
        ? 'Existe um conflito com outra atividade ou o status foi alterado.'
        : 'Nao foi possivel atualizar a atividade.')
    } finally {
      setBusyId(null)
    }
  }

  function adminControls(item: AgendaItem) {
    if (!isAdmin) return null

    return (
      <details className="rounded-lg border border-black/10">
        <summary className="min-h-11 cursor-pointer px-3 py-3 text-xs font-semibold text-petroleum">
          Gerenciar atividade
        </summary>
        <div className="px-3 pb-3">
          <AgendaAdminControls
            item={item}
            busy={busyId !== null}
            onEdit={() => {
              setFailure('')
              setFeedback('')
              setEditor({ type: 'edit', item })
            }}
            onDetails={() => {
              setFailure('')
              setFeedback('')
              setDetailsItem(item)
            }}
            onAction={action => void administer(item, action)}
          />
        </div>
      </details>
    )
  }

  function refresh() {
    reload()
    setRevision(value => value + 1)
  }

  function add(day?: string, period?: Period) {
    if (viewer) return
    setFeedback('')
    setFailure('')
    setEditor({ type: 'new', day, period })
  }

  async function withdraw(item: AgendaItem) {
    if (viewer) return
    setBusyId(item.id)
    setFailure('')
    setFeedback('')

    try {
      await withdrawProposal(token, item.id)
      notifyAgendaChanged()
      setFeedback('Proposta retirada.')
      setWithdrawId(null)
    } catch (err) {
      if (err instanceof Error && err.message === 'API HTTP 401') {
        await signOut()
        identify()
        return
      }

      setFailure('N\u00e3o foi poss\u00edvel retirar a proposta.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-3" data-agenda-compact="true">
      <Card className="space-y-2 p-3">
        <div
          role="group"
          aria-label="Visualizacao da agenda"
          className="grid grid-cols-3 gap-1 rounded-xl bg-sand/70 p-1"
        >
          {([
            { value: 'planning', label: 'Planejamento' },
            { value: 'official', label: 'Oficial' },
            { value: 'finance', label: 'Custos' },
          ] as const).filter(option => !viewer || option.value === 'official').map(option => (
            <button
              key={option.value}
              type="button"
              aria-pressed={mode === option.value}
              onClick={() => setMode(option.value)}
              className={`min-h-11 rounded-lg px-2 text-sm font-semibold ${
                mode === option.value
                  ? 'bg-petroleum text-white'
                  : 'text-petroleum'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-1 text-xs text-muted">
          <span>
            <strong className="text-petroleum">
              {loading || error ? '-' : confirmed.length}
            </strong>{' '}
            confirmadas
          </span>
          <span>
            <strong className="text-petroleum">
              {loading || error ? '-' : proposed.length}
            </strong>{' '}
            pendentes
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {!viewer && (<Button onClick={() => add(
            mode === 'finance' || agendaView === 'trip'
              ? undefined
              : selectedDay,
          )}>
            + Adicionar atividade
          </Button>)}
          <Button variant="secondary" onClick={refresh}>
            Atualizar
          </Button>
        </div>
      </Card>

      {feedback && (
        <p role="status" className="text-sm text-emerald-700">
          {feedback}
        </p>
      )}

      {failure && (
        <p role="alert" className="text-sm text-red-700">
          {failure}
        </p>
      )}

      {rankingError && (
        <p className="text-xs text-muted">
          {'Pontua\u00e7\u00e3o do ranking temporariamente indispon\u00edvel.'}
        </p>
      )}

      {loading ? (
        <p role="status" className="text-sm text-muted">
          Carregando agenda...
        </p>
      ) : error ? (
        <Card className="space-y-3 p-4">
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
          <Button variant="secondary" onClick={refresh}>
            Tentar novamente
          </Button>
        </Card>
      ) : (
        <>
          {mode === 'finance' ? (
            <AgendaFinance
              items={items}
              catalog={catalog}
              isAdmin={isAdmin}
              onEdit={item => {
                setFailure('')
                setFeedback('')
                setDetailsItem(item)
              }}
            />
          ) : (
            <>
          <div
            role="group"
            aria-label="Visualiza&#231;&#227;o temporal"
            className="grid grid-cols-2 gap-1 rounded-xl bg-sand p-1"
          >
            <button
              type="button"
              aria-pressed={agendaView === 'day'}
              onClick={() => setAgendaView('day')}
              className={`min-h-11 rounded-lg px-3 text-sm font-semibold ${
                agendaView === 'day'
                  ? 'bg-white text-petroleum shadow-sm'
                  : 'text-muted'
              }`}
            >
              Dia
            </button>
            <button
              type="button"
              aria-pressed={agendaView === 'trip'}
              onClick={() => setAgendaView('trip')}
              className={`min-h-11 rounded-lg px-3 text-sm font-semibold ${
                agendaView === 'trip'
                  ? 'bg-white text-petroleum shadow-sm'
                  : 'text-muted'
              }`}
            >
              Viagem
            </button>
          </div>

          <div
            ref={dateNavigatorRef}
            className={agendaView === 'day'
              ? 'sticky top-0 z-30 space-y-2 border-b border-black/10 bg-ivory py-2 shadow-sm'
              : 'hidden'}
          >
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                aria-label="Dia anterior"
                disabled={selectedDayIndex <= 0}
                onClick={() => {
                  const day = tripDays[selectedDayIndex - 1]
                  if (day) selectDay(day.value)
                }}
                className="min-h-11 min-w-11 rounded-xl bg-sand text-xl font-bold text-petroleum disabled:opacity-30"
              >
                &#8249;
              </button>

              <div
                className="min-w-0 text-center"
                aria-live="polite"
                aria-atomic="true"
              >
                <p className="text-sm font-bold capitalize text-petroleum">
                  {new Date(`${selectedDay}T12:00:00Z`)
                    .toLocaleDateString('pt-BR', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      timeZone: 'UTC',
                    })}
                </p>
                <p className="text-xs text-muted">
                  Dia {selectedDayIndex + 1} de {tripDays.length}
                </p>
              </div>

              <button
                type="button"
                aria-label="Dia seguinte"
                disabled={selectedDayIndex >= tripDays.length - 1}
                onClick={() => {
                  const day = tripDays[selectedDayIndex + 1]
                  if (day) selectDay(day.value)
                }}
                className="min-h-11 min-w-11 rounded-xl bg-sand text-xl font-bold text-petroleum disabled:opacity-30"
              >
                &#8250;
              </button>
            </div>

            <div
              ref={dateStripRef}
              role="group"
              aria-label="Selecionar dia da viagem"
              className="flex gap-1 overflow-x-auto pb-1"
            >
              {tripDays.map(day => {
                const active = day.value === selectedDay
                const count = visible.filter(item =>
                  item.day === day.value && item.period !== null,
                ).length

                return (
                  <button
                    key={day.value}
                    type="button"
                    aria-pressed={active}
                    aria-label={`${day.label}, ${count} atividades`}
                    onClick={() => selectDay(day.value)}
                    className={`flex min-h-16 min-w-12 shrink-0 flex-col items-center justify-center rounded-xl px-2 py-1 ${
                      active
                        ? 'bg-petroleum text-white'
                        : 'bg-sand text-petroleum'
                    }`}
                  >
                    <span className="text-xs capitalize">
                      {day.label.split(',')[0].replace('.', '')}
                    </span>
                    <span className="text-base font-bold">
                      {day.value.slice(8, 10)}
                    </span>
                    <span className="text-[10px]">
                      {day.value.slice(5, 7) === '12' ? 'Dez' : 'Jan'}
                    </span>
                    <span className="text-[10px]">
                      {count > 0 ? count : '\u2014'}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {visible.length === 0 && (
            <EmptyState
              title={mode === 'official'
                ? 'Nenhuma atividade confirmada'
                : 'Nenhuma atividade planejada'}
              description={mode === 'official'
                ? 'As atividades confirmadas aparecer\u00e3o aqui.'
                : 'Comece adicionando uma atividade ou propondo uma experi\u00eancia do cat\u00e1logo.'}
            />
          )}

          {unscheduled.length > 0 && (
            <details className="rounded-xl border border-black/10 bg-white">
              <summary className="min-h-11 cursor-pointer px-3 py-3 text-sm font-semibold text-petroleum">
                A agendar ({unscheduled.length})
              </summary>

              <div className="space-y-2 px-3 pb-3">
                <p className="text-xs text-muted">
                  Atividades confirmadas sem agendamento completo.
                </p>

              {unscheduled.map(item => (
                <Card key={item.id} className="space-y-2 p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                      Confirmada
                    </span>
                    <Tag>
                      {item.day
                        ? tripDays.find(day => day.value === item.day)?.label
                          ?? item.day
                        : 'Data a definir'}
                    </Tag>
                    <Tag>
                      {item.period
                        ? periods.find(period => period.value === item.period)?.label
                        : 'Per\u00edodo a definir'}
                    </Tag>
                  </div>

                  {!viewer && item.activity_id ? (
                    <a
                      href={routeHref('explorar', {
                        origin: 'agenda',
                        activityId: item.activity_id,
                      })}
                      className="block font-semibold text-petroleum hover:underline"
                    >
                      {item.title}
                    </a>
                  ) : (
                    <h3 className="font-semibold text-petroleum">
                      {item.title}
                    </h3>
                  )}

                  {item.location && (
                    <p className="text-sm text-muted">
                      {item.location}
                    </p>
                  )}

                  {item.notes && (
                    <p className="whitespace-pre-wrap text-sm text-muted">
                      {item.notes}
                    </p>
                  )}
                  {viewer ? (item.address && <p className="text-sm text-muted">{item.address}</p>) : <AgendaDetailsSummary item={item} />}
                  {adminControls(item)}
                </Card>
              ))}
              </div>
            </details>
          )}



          {isAdmin && mode === 'planning' && archived.length > 0 && (
            <details className="rounded-xl bg-sand/40 p-4">
              <summary className="cursor-pointer font-semibold text-petroleum">
                Recusadas e canceladas ({archived.length})
              </summary>

              <div className="mt-3 space-y-2">
                {archived.map(item => (
                  <Card key={item.id} className="space-y-2 p-3">
                    <Tag>
                      {item.status === 'cancelled'
                        ? 'Cancelada'
                        : 'Nao selecionada'}
                    </Tag>
                    <p className="font-semibold">{item.title}</p>
                    <p className="text-xs text-muted">
                      {item.day ?? 'Data a definir'}
                    </p>
                    {viewer ? (item.address && <p className="text-sm text-muted">{item.address}</p>) : <AgendaDetailsSummary item={item} />}
                  {adminControls(item)}
                  </Card>
                ))}
              </div>
            </details>
          )}

          {agendaView === 'trip' && (
            <section aria-label="Resumo da viagem" className="space-y-3">
              <div ref={tripNavigatorRef} className="sticky top-0 z-30 space-y-2 border-b border-black/10 bg-ivory py-2 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-petroleum">Visão geral da viagem</h2>
                  <button
                    type="button"
                    aria-pressed={onlyAvailable}
                    onClick={() => {
                      setOnlyAvailable(!onlyAvailable)
                      if (!onlyAvailable) setCollapsedDays([])
                    }}
                    className={'min-h-11 rounded-xl px-3 text-xs font-semibold ' +
                      (onlyAvailable ? 'bg-petroleum text-white' : 'bg-sand text-petroleum')}
                  >
                    {onlyAvailable ? '✓ Só disponíveis' : 'Só disponíveis'}
                  </button>
                </div>
                <div ref={tripStripRef} role="group" aria-label="Ir para dia da viagem"
                  className="flex gap-1 overflow-x-auto pb-1">
                  {tripSummary.map(({ day, activeItems, freeCount }) => (
                    <button key={day.value} type="button"
                      aria-pressed={selectedDay === day.value}
                      aria-label={day.label + ', ' + tripPeriods.map(period =>
                        periods.find(value => value.value === period)?.label + ': ' +
                        occupancyLabels[periodOccupancy(activeItems, period)]
                      ).join(', ')}
                      disabled={onlyAvailable && freeCount === 0}
                      onClick={() => jumpToTripDay(day.value)}
                      className={'flex min-h-16 min-w-14 shrink-0 flex-col items-center justify-center gap-1 rounded-xl px-2 py-1 disabled:opacity-40 ' +
                        (selectedDay === day.value ? 'bg-petroleum text-white' : 'bg-sand text-petroleum')}
                    >
                      <span className="text-[11px] capitalize">{day.label.split(',')[0].replace('.', '')}</span>
                      <span className="text-sm font-bold">{day.value.slice(8, 10)}/{day.value.slice(5, 7)}</span>
                      <span aria-hidden="true" className="flex gap-0.5">
                        {tripPeriods.map(period => (
                          <span key={period} className={'rounded px-0.5 text-[10px] font-semibold ' + occupancyStyles[periodOccupancy(activeItems, period)]}>
                            {tripPeriodLabels[period]}{occupancySymbols[periodOccupancy(activeItems, period)]}
                          </span>
                        ))}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted">
                  <span>M/T/N = Manhã / Tarde / Noite</span>
                  <span className="rounded bg-emerald-100 px-1 text-emerald-900">● Confirmada</span>
                  <span className="rounded bg-amber-100 px-1 text-amber-900">◐ Proposta</span>
                  <span className="rounded bg-white px-1 ring-1 ring-black/20">○ Livre</span>
                </div>
              </div>

              {onlyAvailable && (
                <p role="status" className="text-xs text-muted">
                  {shownTripDays.length} de {tripDays.length} dias com períodos sem atividades ou propostas.
                </p>
              )}
              {shownTripDays.length === 0 && (
                <EmptyState title="Nenhum período disponível"
                  description="Desative o filtro para consultar todos os dias e incluir novas atividades." />
              )}

              <div className="space-y-2">
                {shownTripDays.map(({ day, index, activeItems, dayItems, freeCount }) => {
                  const expanded = !collapsedDays.includes(day.value)
                  const confirmedCount = activeItems.filter(item => item.status === 'confirmed').length
                  const proposedCount = activeItems.filter(item => item.status === 'proposed').length
                  const dayId = 'trip-day-' + day.value

                  return (
                    <article key={day.value} id={dayId} className="rounded-2xl border border-black/10 bg-white p-3">
                      <div className="flex items-center gap-2">
                        <button type="button" aria-expanded={expanded} aria-controls={dayId + '-body'}
                          onClick={() => {
                            setSelectedDay(day.value)
                            setCollapsedDays(previous => expanded
                              ? [...previous, day.value]
                              : previous.filter(value => value !== day.value))
                          }}
                          className="flex min-h-14 min-w-0 flex-1 items-center gap-3 rounded-xl text-left hover:bg-sand/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-petroleum"
                        >
                          <div className={'flex w-14 shrink-0 flex-col items-center rounded-xl px-2 py-2 ' +
                            (selectedDay === day.value ? 'bg-petroleum text-white' : 'bg-sand text-petroleum')}>
                            <span className="text-xs capitalize">{day.label.split(',')[0].replace('.', '')}</span>
                            <span className="text-lg font-bold">{day.value.slice(8, 10)}/{day.value.slice(5, 7)}</span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-petroleum">
                              Dia {index + 1}{index === 0 ? ' · Chegada' : ''}{index === tripDays.length - 1 ? ' · Retorno' : ''}
                            </p>
                            <p className="text-xs text-muted">{confirmedCount} confirmada(s) · {proposedCount} proposta(s)</p>
                            <div className="mt-1 flex flex-wrap items-center gap-1">
                              {tripPeriods.map(period => {
                                const occupancy = periodOccupancy(activeItems, period)
                                return (
                                  <span key={period} className={'rounded px-1 py-0.5 text-[10px] font-semibold ' + occupancyStyles[occupancy]}>
                                    <span aria-hidden="true">{tripPeriodLabels[period]}{occupancySymbols[occupancy]}</span>
                                    <span className="sr-only">{periods.find(value => value.value === period)?.label}: {occupancyLabels[occupancy]}</span>
                                  </span>
                                )
                              })}
                              <span className="text-[11px] text-muted">{freeCount}/3 livres</span>
                            </div>
                          </div>
                          <span aria-hidden="true" className="text-lg text-muted">{expanded ? '⌃' : '⌄'}</span>
                        </button>
                        <button type="button" aria-label={'Ver programação de ' + day.label}
                          onClick={() => openDay(day.value)}
                          className="min-h-11 shrink-0 rounded-lg px-2 text-xs font-semibold text-petroleum hover:bg-sand">
                          Ver dia ›
                        </button>
                      </div>

                      <div id={dayId + '-body'} hidden={!expanded} className="space-y-3">
                        {periodOrder.map(period => {
                          const entries = dayItems.filter(item => item.period === period)
                          const occupancy = periodOccupancy(activeItems, period)
                          const label = periods.find(value => value.value === period)?.label
                          if (period === 'all_day' && (entries.length === 0 || onlyAvailable)) return null
                          if (onlyAvailable && occupancy !== 'free') return null
                          return (
                            <div key={period} className="space-y-2 border-t border-black/10 pt-2">
                              <div className="flex items-center justify-between gap-2">
                                <h3 className="text-xs font-bold uppercase tracking-wide text-petroleum">{label}</h3>
                                {!viewer && occupancy !== 'free' && (<button type="button"
                                    aria-label={'Adicionar outra atividade: ' + day.label + ', ' + label}
                                    onClick={() => add(day.value, period)}
                                    className="min-h-11 min-w-11 rounded-lg bg-sand px-2 text-xs font-semibold text-petroleum">
                                    + Adicionar
                                  </button>)}
                              </div>
                              {entries.map(item => {
                                const itemId = 'trip-item-' + item.id
                                const itemTitle = (
                                  <>
                                    <span aria-hidden="true" className={'mt-1.5 h-2 w-2 shrink-0 rounded-full ' +
                                      (item.status === 'confirmed' ? 'bg-emerald-600' : 'bg-amber-500')} />
                                    <span className="min-w-0 flex-1 break-words text-sm font-medium text-petroleum">
                                      {item.start_time && <span className="mr-2 text-xs text-muted">{item.start_time.slice(0, 5)}</span>}
                                      {item.title}
                                      {item.status === 'proposed' && <span className="block text-xs text-muted">Proposta</span>}
                                      {item.status === 'confirmed' && <span className="sr-only">Confirmada</span>}
                                    </span>
                                    <span aria-hidden="true" className="text-muted">›</span>
                                  </>
                                )
                                return (
                                  <div key={item.id} id={itemId} className="rounded-xl bg-sand/30">
                                    {!viewer && item.activity_id ? (
                                      <a href={routeHref('explorar', { origin: 'agenda', activityId: item.activity_id })}
                                        onClick={event => {
                                          if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
                                            rememberTripPosition(day.value, itemId)
                                          }
                                        }}
                                        className="flex min-h-11 items-start gap-2 rounded-xl p-2 hover:bg-sand">
                                        {itemTitle}
                                      </a>
                                    ) : (
                                      <details>
                                        <summary className="flex min-h-11 cursor-pointer list-none items-start gap-2 rounded-xl p-2 hover:bg-sand">
                                          {itemTitle}
                                        </summary>
                                        <div className="space-y-2 px-3 pb-3">
                                          {item.location && <p className="break-words text-sm text-muted">{item.location}</p>}
                                          {item.notes && <p className="whitespace-pre-wrap break-words text-sm text-muted">{item.notes}</p>}
                                          {item.author && <p className="text-xs text-muted">Proposta por {item.author}</p>}
                                          {viewer ? (item.address && <p className="text-sm text-muted">{item.address}</p>) : <AgendaDetailsSummary item={item} />}
                                        </div>
                                      </details>
                                    )}
                                  </div>
                                )
                              })}
                              {entries.length === 0 && occupancy !== 'free' && (
                                <p className="pb-2 text-xs text-muted">
                                  {activeItems.some(item => item.period === 'all_day' && visible.includes(item))
                                    ? 'Atividade de dia inteiro'
                                    : 'Proposta no planejamento'}
                                </p>
                              )}
                              {occupancy === 'free' && (
                                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-black/15 px-3 py-1">
                                  <span className="text-xs text-muted">Período disponível</span>
                                  {!viewer && (<button type="button"
                                    aria-label={'Agendar atividade: ' + day.label + ', ' + label}
                                    onClick={() => add(day.value, period)}
                                    className="min-h-11 rounded-lg px-2 text-xs font-semibold text-petroleum hover:bg-sand">
                                    + Agendar atividade
                                  </button>)}
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    </article>
                  )
                })}
              </div>
            </section>
          )}

          {tripDays.filter(day =>
            agendaView === 'day' && day.value === selectedDay,
          ).map(day => {
            const dayItems = visible.filter(
              item => item.day === day.value && item.period !== null,
            )

            return (
              <section
                key={day.value}
                id={`day-${day.value}`}
                className="scroll-mt-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-petroleum">
                      {'Programa\u00e7\u00e3o do dia'}
                    </h2>
                    {day.value === '2026-12-29' && (
                      <p className="text-xs text-muted">Chegada</p>
                    )}
                    {day.value === '2027-01-08' && (
                      <p className="text-xs text-muted">Partida</p>
                    )}
                  </div>
                  {!viewer && (<Button variant="ghost" onClick={() => add(day.value)}>
                    + Adicionar
                  </Button>)}
                </div>

                {dayItems.length === 0 ? (
                  <Card className="p-4">
                    <p className="text-sm text-muted">
                      Nenhuma atividade neste dia.
                    </p>
                  </Card>
                ) : periodOrder.map(period => {
                  const entries = dayItems.filter(
                    item => item.period === period,
                  )

                  if (!entries.length) return null

                  return (
                    <div key={period} className="space-y-2">
                      <h3 className="text-xs font-bold uppercase tracking-wide text-muted">
                        {periods.find(value =>
                          value.value === period,
                        )?.label}
                      </h3>

                      {entries.map(item => {
                        const score = item.activity_id
                          ? rankingMap.get(item.activity_id)
                          : undefined

                        const editable =
                          item.status === 'proposed' &&
                          item.proposed_by === participantId

                        return (
                          <Card key={item.id} className="space-y-2 p-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                item.status === 'confirmed'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}>
                                {item.status === 'confirmed'
                                  ? 'Confirmada'
                                  : 'Pendente'}
                              </span>
                              {item.start_time && (
                                <Tag>{item.start_time}</Tag>
                              )}
                              {!item.activity_id && (
                                <Tag>Personalizada</Tag>
                              )}
                            </div>

                            {!viewer && item.activity_id ? (
                              <a
                                href={routeHref('explorar', {
                                  origin: 'agenda',
                                  activityId: item.activity_id,
                                })}
                                className="block break-words font-semibold text-petroleum hover:underline"
                              >
                                {item.title}
                              </a>
                            ) : (
                              <h4 className="break-words font-semibold text-petroleum">
                                {item.title}
                              </h4>
                            )}

                            {item.location && (
                              <p className="break-words text-sm text-muted">
                                {item.location}
                              </p>
                            )}

                            <details className="rounded-lg border border-black/10">
                              <summary className="min-h-11 cursor-pointer px-3 py-3 text-xs font-semibold text-petroleum">
                                Detalhes da atividade
                              </summary>
                              <div className="space-y-2 px-3 pb-3">

                            {item.notes && (
                              <p className="whitespace-pre-wrap break-words text-sm text-muted">
                                {item.notes}
                              </p>
                            )}

                            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                              {item.author && (
                                <span>Proposta por {item.author}</span>
                              )}
                              {score && (
                                <span>
                                  {score.voted_count > 0
                                    ? `Ranking: ${score.score} pts`
                                    : 'Ainda sem votos'}
                                </span>
                              )}
                            </div>

                              {viewer ? (item.address && <p className="text-sm text-muted">{item.address}</p>) : <AgendaDetailsSummary item={item} />}
                              </div>
                            </details>

                            {editable && !isAdmin && (
                              withdrawId === item.id ? (
                                <div className="space-y-2 rounded-xl bg-sand/50 p-3">
                                  <p className="text-sm">
                                    Retirar esta proposta?
                                  </p>
                                  <div className="flex flex-wrap gap-2">
                                    <Button
                                      disabled={busyId !== null}
                                      onClick={() => void withdraw(item)}
                                    >
                                      {busyId === item.id
                                        ? 'Retirando...'
                                        : 'Sim, retirar'}
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      disabled={busyId !== null}
                                      onClick={() => setWithdrawId(null)}
                                    >
                                      Cancelar
                                    </Button>
                                  </div>
                                </div>
                              ) : (
                                <div className="flex flex-wrap gap-2">
                                  <Button
                                    variant="secondary"
                                    disabled={busyId !== null}
                                    onClick={() => {
                                      setFeedback('')
                                      setFailure('')
                                      setEditor({ type: 'edit', item })
                                    }}
                                  >
                                    Editar
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    disabled={busyId !== null}
                                    onClick={() => setWithdrawId(item.id)}
                                  >
                                    Retirar
                                  </Button>
                                </div>
                              )
                            )}
                            {adminControls(item)}
                          </Card>
                        )
                      })}
                    </div>
                  )
                })}
              </section>
            )
          })}
            </>
          )}
        </>
      )}

      {detailsItem && isAdmin && (
        <AgendaDetailsDialog
          key={detailsItem.id}
          item={detailsItem}
          onClose={() => setDetailsItem(null)}
          onSaved={() => setFeedback('Detalhes salvos.')}
        />
      )}

      {!viewer && editor?.type === 'new' && (
        <ActivityPicker
          catalog={catalog}
          onClose={() => setEditor(null)}
          onCustom={() => setEditor({
            type: 'custom',
            day: editor.day,
            period: editor.period,
          })}
          onSelect={activity => setEditor({
            type: 'catalog',
            activity,
            day: editor.day,
            period: editor.period,
          })}
        />
      )}

      {!viewer && editor && editor.type !== 'new' && (
        <AgendaProposalDialog
          adminEnabled={isAdmin}
          key={editor.type === 'edit'
            ? `edit-${editor.item.id}`
            : editor.type}
          activity={editor.type === 'catalog'
            ? editor.activity
            : undefined}
          item={editor.type === 'edit'
            ? editor.item
            : undefined}
          initialDay={editor.type !== 'edit'
            ? editor.day
            : undefined}
          initialPeriod={editor.type !== 'edit'
            ? editor.period
            : undefined}
          onClose={() => setEditor(null)}
          onSaved={saved => {
            setMode('planning')
            if (editor.type !== 'edit' && editor.period) {
              setAgendaView('trip')
              if (saved.day) {
                setSelectedDay(saved.day)
                setCollapsedDays(previous => previous.filter(value => value !== saved.day))
                if (onlyAvailable || saved.day !== editor.day) {
                  setOnlyAvailable(false)
                  setTripJump({ day: saved.day })
                }
              }
            } else if (saved.day) {
              openDay(saved.day)
            }
            setFeedback(saved.status === 'confirmed' ? 'Atividade confirmada salva.' : 'Proposta salva.')
          }}
        />
      )}
    </div>
  )
}

function ActivityPicker({
  catalog,
  onClose,
  onSelect,
  onCustom,
}: {
  catalog: Catalog
  onClose: () => void
  onSelect: (activity: Activity) => void
  onCustom: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')

  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  const search = normalizeSearch(query)

  const matches = catalog.activities.filter(activity =>
    (!category || activity.category === category) &&
    (!search || normalizeSearch([
      activity.name,
      activity.category,
      activity.location,
    ].filter(Boolean).join(' ')).includes(search)),
  )

  return (
    <dialog
      ref={dialog}
      aria-labelledby="agenda-picker-title"
      onCancel={event => {
        event.preventDefault()
        onClose()
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-32px)] max-w-lg overflow-y-auto rounded-3xl border-0 bg-white p-5 shadow-2xl backdrop:bg-black/40"
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <h2 id="agenda-picker-title" className="section-title">
            Adicionar atividade
          </h2>
          <button
            type="button"
            aria-label="Fechar"
            onClick={onClose}
            className="min-h-11 min-w-11 text-2xl text-muted"
          >
            &times;
          </button>
        </div>

        <Button onClick={onCustom} className="w-full">
          + Criar atividade personalizada
        </Button>

        <p className="text-sm font-semibold text-petroleum">
          Ou escolha uma atividade do cat&aacute;logo
        </p>

        <input
          type="search"
          aria-label="Buscar atividade"
          placeholder="Buscar pelo nome ou local"
          value={query}
          onChange={event => setQuery(event.target.value)}
          className={fieldClass}
        />

        <select
          aria-label="Categoria"
          value={category}
          onChange={event => setCategory(event.target.value)}
          className={fieldClass}
        >
          <option value="">Todas as categorias</option>
          {catalog.categories.map(value => (
            <option key={value} value={value}>{value}</option>
          ))}
        </select>

        <p className="text-xs text-muted">
          {matches.length} atividades encontradas
        </p>

        <div className="max-h-[40dvh] space-y-2 overflow-y-auto">
          {matches.map(activity => (
            <button
              key={activity.id}
              type="button"
              onClick={() => onSelect(activity)}
              className="block min-h-11 w-full rounded-xl border border-black/10 p-3 text-left hover:bg-sand"
            >
              <span className="block text-sm font-semibold text-petroleum">
                {activity.name}
              </span>
              <span className="text-xs text-muted">
                {activity.category}
              </span>
            </button>
          ))}
        </div>
      </div>
    </dialog>
  )
}
