import { authenticatedRequest } from './auth'

export type Period =
  'morning' | 'afternoon' | 'evening' | 'all_day'

export type AgendaStatus =
  'proposed' | 'confirmed' | 'not_selected' | 'cancelled'

export const periods: { value: Period; label: string }[] = [
  { value: 'morning', label: 'Manh\u00e3' },
  { value: 'afternoon', label: 'Tarde' },
  { value: 'evening', label: 'Noite' },
  { value: 'all_day', label: 'Dia inteiro' },
]

export const tripDays = Array.from({ length: 11 }, (_, index) => {
  const date = new Date(Date.UTC(2026, 11, 29 + index))

  return {
    value: date.toISOString().slice(0, 10),
    label: date.toLocaleDateString('pt-BR', {
      weekday: 'short',
      day: '2-digit',
      month: '2-digit',
      timeZone: 'UTC',
    }),
  }
})

export interface AgendaInput {
  activity_id: string | null
  title: string
  day: string
  period: Period
  start_time: string | null
  location: string | null
  notes: string | null
}

export interface AgendaItem extends Omit<AgendaInput, 'day' | 'period'> {
  day: string | null
  period: Period | null
  id: number
  status: AgendaStatus
  proposed_by: number | null
  author: string | null
  created_at: string
  end_time: string | null
  estimated_cost_cents: number | null
  reservation_status: ReservationStatus | null
  cost_type: CostType
  participant_count: number
  reservation_contact: string | null
  address: string | null
}

export async function loadViewerAgenda(token: string, signal?: AbortSignal): Promise<AgendaItem[]> {
  const rows = await authenticatedRequest<Pick<AgendaItem, 'id' | 'activity_id' | 'title' | 'day' | 'period' | 'start_time' | 'end_time' | 'location' | 'status' | 'address'>[]>(token, '/agenda/viewer', { signal })
  return rows.filter(row => row.status === 'confirmed').map(row => ({
    id: row.id, activity_id: row.activity_id, title: row.title, day: row.day,
    period: row.period, start_time: row.start_time, end_time: row.end_time,
    location: row.location, address: row.address, status: 'confirmed',
    notes: null, author: null, proposed_by: null, created_at: '',
    estimated_cost_cents: null, reservation_status: null, cost_type: 'unknown',
    participant_count: 0, reservation_contact: null,
  }))
}

export function loadAgenda(token: string, signal?: AbortSignal) {
  return authenticatedRequest<AgendaItem[]>(
    token, '/agenda', { signal },
  )
}

export function saveProposal(
  token: string,
  input: AgendaInput,
  id?: number,
) {
  return authenticatedRequest<AgendaItem>(
    token,
    id === undefined ? '/agenda' : `/agenda/${id}`,
    {
      method: id === undefined ? 'POST' : 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    },
  )
}

export function withdrawProposal(token: string, id: number) {
  return authenticatedRequest<{ status: string }>(
    token, `/agenda/${id}`, { method: 'DELETE' },
  )
}

export const agendaChangedEvent = 'adamo-agenda-changed'

export function notifyAgendaChanged() {
  window.dispatchEvent(new Event(agendaChangedEvent))
}


export type AdminAgendaInput = Omit<AgendaInput, 'day' | 'period'> & {
  day: string | null
  period: Period | null
}

export type AdminAgendaAction =
  'confirm' | 'reject' | 'cancel' |
  'unconfirm' | 'reopen' | 'restore'

export function saveAdminAgenda(
  token: string,
  input: AdminAgendaInput,
  id?: number,
) {
  return authenticatedRequest<AgendaItem>(
    token,
    id === undefined ? '/agenda/admin' : `/agenda/admin/${id}`,
    {
      method: id === undefined ? 'POST' : 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    },
  )
}

export function changeAgendaStatus(
  token: string,
  id: number,
  action: AdminAgendaAction,
) {
  return authenticatedRequest<AgendaItem>(
    token,
    `/agenda/admin/${id}/action`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    },
  )
}


export type CostType =
  'individual' | 'collective' | 'free' | 'unknown'

export type ReservationStatus =
  'none' | 'pending' | 'booked' | 'unknown'

export interface AgendaDetailsInput {
  cost_type: CostType
  estimated_cost_cents: number | null
  participant_count: number
  reservation_status: ReservationStatus
  reservation_contact: string | null
  address: string | null
  notes: string | null
}

export const reservationLabels: Record<ReservationStatus, string> = {
  none: 'Dispensada',
  pending: 'Pendente',
  booked: 'Realizada',
  unknown: 'A verificar',
}

export function activityTotal(item: AgendaItem): number | null {
  if (item.cost_type === 'free') return 0

  if (
    item.cost_type !== 'individual' &&
    item.cost_type !== 'collective'
  ) return null

  if (item.estimated_cost_cents == null) return null

  return item.estimated_cost_cents *
    (item.cost_type === 'individual'
      ? item.participant_count ?? 4
      : 1)
}

export function formatMoney(cents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(cents / 100)
}

export function saveAgendaDetails(
  token: string,
  id: number,
  input: AgendaDetailsInput,
) {
  return authenticatedRequest<AgendaItem>(
    token,
    `/agenda/admin/${id}/details`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    },
  )
}
