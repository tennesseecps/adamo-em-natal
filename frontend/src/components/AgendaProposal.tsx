import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { Activity } from '../lib/catalog'
import type { AgendaItem, Period } from '../lib/agenda'
import {
  notifyAgendaChanged,
  periods,
  saveProposal,
  saveAdminAgenda,
  tripDays,
} from '../lib/agenda'
import { useAuth } from '../lib/authContext'
import { Button } from './ui'

type ProposalActivity = Pick<Activity, 'id' | 'name' | 'location'>

interface DialogProps {
  activity?: ProposalActivity
  item?: AgendaItem
  initialDay?: string
  initialPeriod?: Period
  adminEnabled?: boolean
  onClose: () => void
  onSaved?: (item: AgendaItem) => void
}

const fieldClass =
  'mt-1 min-h-11 w-full rounded-xl border border-black/15 bg-white px-3 py-2 text-sm'

export function AgendaProposalDialog({
  activity,
  item,
  initialDay,
  initialPeriod,
  adminEnabled = false,
  onClose,
  onSaved,
}: DialogProps) {
  const { session, signOut, identify } = useAuth()
  const dialog = useRef<HTMLDialogElement>(null)
  const headingId = useId()

  const [title, setTitle] = useState(
    item?.title ?? activity?.name ?? '',
  )
  const [day, setDay] = useState(item?.day ?? initialDay ?? '')
  const [period, setPeriod] = useState<Period | ''>(
    item?.period ?? initialPeriod ?? '',
  )
  const [time, setTime] = useState(item?.start_time ?? '')
  const [location, setLocation] = useState(
    item?.location ?? activity?.location ?? '',
  )
  const [notes, setNotes] = useState(item?.notes ?? '')
  const [directConfirmed, setDirectConfirmed] = useState(false)
  const isAdmin = adminEnabled && session?.participant.role === 'admin'
  const adminMode = isAdmin && (Boolean(item) || directConfirmed)
  const requiresSchedule = !adminMode || item?.status === 'proposed'
  const validSchedule = requiresSchedule
    ? Boolean(day && period)
    : !time || Boolean(day && period)

  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  const activityId = item?.activity_id ?? activity?.id ?? null

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!session || !validSchedule || !title.trim() || busy) {
      return
    }

    setBusy(true)
    setError('')

    try {
      const input = {
        activity_id: activityId,
        title: title.trim(),
        start_time: time || null,
        location: location.trim() || null,
        notes: notes.trim() || null,
      }

      const saved = adminMode
        ? await saveAdminAgenda(session.token, {
            ...input,
            day: day || null,
            period: period || null,
          }, item?.id)
        : await saveProposal(session.token, {
            ...input,
            day,
            period: period as Period,
          }, item?.id)

      notifyAgendaChanged()
      onSaved?.(saved)
      onClose()
    } catch (err) {
      const message = err instanceof Error ? err.message : ''

      if (message === 'API HTTP 401') {
        onClose()
        await signOut()
        identify()
        return
      }

      setError(message === 'API HTTP 409'
        ? 'J\u00e1 existe uma proposta igual ou ela n\u00e3o pode mais ser editada.'
        : 'N\u00e3o foi poss\u00edvel salvar. Tente novamente.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby={headingId}
      onCancel={event => {
        event.preventDefault()
        if (!busy) onClose()
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-32px)] max-w-md overflow-y-auto rounded-3xl border-0 bg-white p-5 shadow-2xl backdrop:bg-black/40"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 id={headingId} className="section-title">
          {item ? 'Editar atividade' : 'Adicionar atividade'}
        </h2>
        <button
          type="button"
          aria-label="Fechar"
          disabled={busy}
          onClick={onClose}
          className="min-h-11 min-w-11 text-2xl text-muted"
        >
          &times;
        </button>
      </div>

      <form onSubmit={submit} className="mt-4 space-y-4">
        {activityId ? (
          <p className="break-words font-semibold text-petroleum">
            {title}
          </p>
        ) : (
          <label className="block text-sm font-semibold">
            Nome da atividade
            <input
              required
              maxLength={200}
              value={title}
              disabled={busy}
              onChange={event => setTitle(event.target.value)}
              className={fieldClass}
            />
          </label>
        )}

        {isAdmin && !item && (
          <label className="flex items-center gap-3 rounded-xl bg-sand/50 p-3 text-sm font-semibold">
            <input
              type="checkbox"
              checked={directConfirmed}
              disabled={busy}
              onChange={event => setDirectConfirmed(event.target.checked)}
              className="h-5 w-5"
            />
            Adicionar diretamente como confirmada
          </label>
        )}

        <label className="block text-sm font-semibold">
          Dia
          <select
            required={requiresSchedule}
            value={day}
            disabled={busy}
            onChange={event => setDay(event.target.value)}
            className={fieldClass}
          >
            <option value="">{requiresSchedule ? "Selecione o dia" : "Data a definir"}</option>
            {tripDays.map(value => (
              <option key={value.value} value={value.value}>
                {value.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-semibold">
          {'Per\u00edodo'}
          <select
            required={requiresSchedule}
            value={period}
            disabled={busy}
            onChange={event =>
              setPeriod(event.target.value as Period | '')
            }
            className={fieldClass}
          >
            <option value="">{requiresSchedule ? "Selecione" : "A definir"}</option>
            {periods.map(value => (
              <option key={value.value} value={value.value}>
                {value.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-semibold">
          {'Hor\u00e1rio (opcional)'}
          <input
            type="time"
            value={time}
            disabled={busy}
            onChange={event => setTime(event.target.value)}
            className={fieldClass}
          />
        </label>

        <label className="block text-sm font-semibold">
          Local (opcional)
          <input
            value={location}
            maxLength={300}
            disabled={busy}
            onChange={event => setLocation(event.target.value)}
            className={fieldClass}
          />
        </label>

        <label className="block text-sm font-semibold">
          {'Observa\u00e7\u00f5es (opcional)'}
          <textarea
            value={notes}
            maxLength={2000}
            rows={3}
            disabled={busy}
            onChange={event => setNotes(event.target.value)}
            className={fieldClass}
          />
        </label>

        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}

        <Button
          type="submit"
          disabled={busy || !validSchedule || !title.trim()}
          className="w-full"
        >
          {busy ? 'Salvando...' : adminMode ? 'Salvar atividade' : 'Salvar proposta'}
        </Button>

        <p className="text-xs text-muted">
          {adminMode ? 'Alteracao administrativa da agenda.' : 'A proposta ficar\u00e1 pendente de confirma\u00e7\u00e3o.'}
        </p>
      </form>
    </dialog>
  )
}

export function AgendaProposal({
  activity,
  items,
}: {
  activity: ProposalActivity
  items: AgendaItem[]
}) {
  const { session, checking, identify } = useAuth()
  const [open, setOpen] = useState(false)
  const [saved, setSaved] = useState(false)

  const related = items.filter(item =>
    item.activity_id === activity.id &&
    (item.status === 'proposed' || item.status === 'confirmed'),
  )

  if (checking) return null

  return (
    <div className="relative z-20 cursor-default space-y-2">
      {session && related.length > 0 && (
        <div className="space-y-1">
          {related.map(item => (
            <p key={item.id} className="text-xs text-muted">
              {item.day ? item.day.slice(8, 10) + "/" + item.day.slice(5, 7) : "Data a definir"}
              {' \u00b7 '}
              {periods.find(p => p.value === item.period)?.label}
              {item.start_time && ` \u00b7 ${item.start_time}`}
              {' \u00b7 '}
              {item.status === 'confirmed'
                ? 'Confirmada'
                : 'Proposta pendente'}
            </p>
          ))}
        </div>
      )}

      <Button
        variant="secondary"
        className="w-full px-2"
        onClick={() => {
          if (!session) {
            identify()
            return
          }

          setSaved(false)
          setOpen(true)
        }}
      >
        {related.length && session
          ? 'Propor outra data'
          : 'Propor na agenda'}
      </Button>

      {saved && session && (
        <p role="status" className="text-xs text-emerald-700">
          Proposta salva.
        </p>
      )}

      {open && session && (
        <AgendaProposalDialog
          key={`${session.token}:${activity.id}`}
          activity={activity}
          onClose={() => setOpen(false)}
          onSaved={() => setSaved(true)}
        />
      )}
    </div>
  )
}