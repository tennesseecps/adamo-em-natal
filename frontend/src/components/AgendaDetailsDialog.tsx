import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type {
  AgendaItem,
  CostType,
  ReservationStatus,
} from '../lib/agenda'
import {
  activityTotal,
  formatMoney,
  notifyAgendaChanged,
  reservationLabels,
  saveAgendaDetails,
} from '../lib/agenda'
import { useAuth } from '../lib/authContext'
import { Button } from './ui'

const fieldClass =
  'min-h-11 w-full rounded-xl border border-black/15 bg-white px-3 py-2 text-sm'

const costOptions: { value: CostType; label: string }[] = [
  { value: 'individual', label: 'Valor por pessoa' },
  { value: 'collective', label: 'Valor total do grupo' },
  { value: 'free', label: 'Atividade gratuita' },
  { value: 'unknown', label: 'Ainda n\u00e3o estimado' },
]

export function AgendaDetailsSummary({
  item,
}: {
  item: AgendaItem
}) {
  const total = activityTotal(item)
  const count = item.participant_count ?? 4

  return (
    <div className="space-y-2 rounded-xl bg-sand/40 p-3 text-sm">
      <div className="flex flex-wrap justify-between gap-2">
        <span className="text-muted">Custo previsto</span>
        <span className="font-semibold text-petroleum">
          {total === null
            ? 'A definir'
            : item.cost_type === 'free'
              ? 'Gratuita'
              : formatMoney(total)}
        </span>
      </div>

      {item.cost_type === 'individual' &&
        item.estimated_cost_cents != null && (
          <p className="text-xs text-muted">
            {formatMoney(item.estimated_cost_cents)}
            {' por pessoa \u00d7 '}{count}
          </p>
      )}

      <div className="flex flex-wrap justify-between gap-2">
        <span className="text-muted">Reserva</span>
        <span className={
          item.reservation_status === 'pending'
            ? 'font-semibold text-amber-800'
            : 'font-medium text-petroleum'
        }>
          {reservationLabels[item.reservation_status ?? 'unknown']}
        </span>
      </div>

      {item.address && (
        <p className="break-words text-xs text-muted">
          {'Endere\u00e7o: '}{item.address}
        </p>
      )}

      {item.reservation_contact && (
        <p className="break-words text-xs text-muted">
          Contato: {item.reservation_contact}
        </p>
      )}
    </div>
  )
}

export function AgendaDetailsDialog({
  item,
  onClose,
  onSaved,
}: {
  item: AgendaItem
  onClose: () => void
  onSaved: () => void
}) {
  const { session, signOut, identify } = useAuth()
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  const [costType, setCostType] = useState<CostType>(
    item.cost_type ?? 'unknown',
  )

  const [amount, setAmount] = useState(
    item.estimated_cost_cents == null
      ? ''
      : (item.estimated_cost_cents / 100).toFixed(2),
  )

  const [people, setPeople] = useState(
    String(item.participant_count ?? 4),
  )

  const [reservation, setReservation] =
    useState<ReservationStatus>(
      item.reservation_status ?? 'unknown',
    )

  const [address, setAddress] = useState(item.address ?? '')
  const [contact, setContact] = useState(
    item.reservation_contact ?? '',
  )
  const [notes, setNotes] = useState(item.notes ?? '')
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState('')

  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  const paid =
    costType === 'individual' || costType === 'collective'

  const normalizedAmount = amount.trim().replace(',', '.')
  const cents = Math.round(Number(normalizedAmount) * 100)
  const count = Number(people)

  const validAmount =
    /^\d+(?:\.\d{1,2})?$/.test(normalizedAmount) &&
    Number.isSafeInteger(cents) &&
    cents >= 0 &&
    cents <= 100000000

  const validCount =
    Number.isInteger(count) && count >= 1 && count <= 100

  const valid =
    (!paid || validAmount) &&
    (costType !== 'individual' || validCount)

  const total = costType === 'free'
    ? 0
    : paid && valid
      ? cents * (costType === 'individual' ? count : 1)
      : null

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!session || busy || !valid) return

    setBusy(true)
    setFailure('')

    try {
      await saveAgendaDetails(session.token, item.id, {
        cost_type: costType,
        estimated_cost_cents: costType === 'free'
          ? 0
          : paid ? cents : null,
        participant_count: validCount
          ? count
          : item.participant_count ?? 4,
        reservation_status: reservation,
        address: address.trim() || null,
        reservation_contact: contact.trim() || null,
        notes: notes.trim() || null,
      })

      notifyAgendaChanged()
      onSaved()
      onClose()

    } catch (err) {
      const message = err instanceof Error ? err.message : ''

      if (message === 'API HTTP 401') {
        onClose()
        await signOut()
        identify()
        return
      }

      setFailure(
        message === 'API HTTP 409'
          ? 'O status da atividade mudou. Atualize a agenda.'
          : message === 'API HTTP 422'
            ? 'Confira os valores informados.'
            : 'N\u00e3o foi poss\u00edvel salvar os detalhes.',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={event => {
        event.preventDefault()
        if (!busy) onClose()
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-32px)] max-w-lg overflow-y-auto rounded-3xl border-0 bg-white p-5 shadow-2xl backdrop:bg-black/40"
    >
      <form onSubmit={submit} className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id={titleId} className="section-title">
              Detalhes da atividade
            </h2>
            <p className="mt-1 text-sm text-muted">{item.title}</p>
          </div>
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

        <fieldset disabled={busy} className="space-y-3">
          <legend className="font-semibold text-petroleum">
            Custos
          </legend>

          {costOptions.map(option => (
            <label
              key={option.value}
              className="flex min-h-10 items-center gap-3 text-sm"
            >
              <input
                type="radio"
                name="cost-type"
                value={option.value}
                checked={costType === option.value}
                onChange={() => setCostType(option.value)}
              />
              {option.label}
            </label>
          ))}

          {paid && (
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1 text-sm">
                <span>Valor estimado (R$)</span>
                <input
                  type="text"
                  inputMode="decimal"
                  required
                  value={amount}
                  onChange={event => setAmount(event.target.value)}
                  className={fieldClass}
                  placeholder="0,00"
                />
              </label>

              {costType === 'individual' && (
                <label className="space-y-1 text-sm">
                  <span>Pessoas</span>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    step="1"
                    required
                    value={people}
                    onChange={event => setPeople(event.target.value)}
                    className={fieldClass}
                  />
                </label>
              )}
            </div>
          )}

          <div className="rounded-xl bg-sand/50 p-3">
            <p className="text-xs text-muted">
              Custo total previsto
            </p>
            <p className="text-xl font-bold text-petroleum">
              {total === null ? 'A definir' : formatMoney(total)}
            </p>
          </div>
        </fieldset>

        <fieldset disabled={busy} className="space-y-3">
          <legend className="font-semibold text-petroleum">
            Reserva e log&iacute;stica
          </legend>

          <label className="block space-y-1 text-sm">
            <span>Situa&ccedil;&atilde;o da reserva</span>
            <select
              value={reservation}
              onChange={event =>
                setReservation(event.target.value as ReservationStatus)
              }
              className={fieldClass}
            >
              {Object.entries(reservationLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>

          <label className="block space-y-1 text-sm">
            <span>Endere&ccedil;o</span>
            <input
              value={address}
              maxLength={500}
              onChange={event => setAddress(event.target.value)}
              className={fieldClass}
            />
          </label>

          <label className="block space-y-1 text-sm">
            <span>Contato ou link de reserva</span>
            <input
              value={contact}
              maxLength={1000}
              onChange={event => setContact(event.target.value)}
              className={fieldClass}
            />
          </label>

          <label className="block space-y-1 text-sm">
            <span>Observa&ccedil;&otilde;es</span>
            <textarea
              value={notes}
              maxLength={2000}
              rows={3}
              onChange={event => setNotes(event.target.value)}
              className={fieldClass}
            />
          </label>
        </fieldset>

        {failure && (
          <p role="alert" className="text-sm text-red-700">
            {failure}
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={busy || !valid}>
            {busy ? 'Salvando...' : 'Salvar detalhes'}
          </Button>
          <Button
            variant="secondary"
            disabled={busy}
            onClick={onClose}
          >
            Cancelar
          </Button>
        </div>
      </form>
    </dialog>
  )
}
