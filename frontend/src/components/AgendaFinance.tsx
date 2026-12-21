import type { AgendaItem } from '../lib/agenda'
import type { Catalog } from '../lib/catalog'
import {
  activityTotal,
  formatMoney,
  reservationLabels,
} from '../lib/agenda'
import { Button, Card } from './ui'

interface Props {
  items: AgendaItem[]
  catalog: Catalog
  isAdmin: boolean
  onEdit: (item: AgendaItem) => void
}

export function AgendaFinance({
  items,
  catalog,
  isAdmin,
  onEdit,
}: Props) {
  const confirmed = items.filter(
    item => item.status === 'confirmed',
  )

  const entries = confirmed.map(item => ({
    item,
    total: activityTotal(item),
  }))

  const known = entries.filter(entry => entry.total !== null)
  const unknown = entries.filter(entry => entry.total === null)

  const total = known.reduce(
    (sum, entry) => sum + (entry.total ?? 0),
    0,
  )

  const pending = confirmed.filter(
    item => item.reservation_status === 'pending',
  )

  const unchecked = confirmed.filter(
    item => !item.reservation_status ||
      item.reservation_status === 'unknown',
  )

  const activityMap = new Map(
    catalog.activities.map(activity => [
      activity.id,
      activity,
    ]),
  )

  const categories = new Map<string, number>()

  for (const entry of known) {
    const category = (
      entry.item.activity_id
        ? activityMap.get(entry.item.activity_id)?.category
        : undefined
    ) ?? 'Atividades personalizadas'

    categories.set(
      category,
      (categories.get(category) ?? 0) + (entry.total ?? 0),
    )
  }

  const categoryTotals = [...categories.entries()]
    .sort((a, b) => b[1] - a[1])

  function editButton(item: AgendaItem) {
    return isAdmin ? (
      <Button
        variant="secondary"
        onClick={() => onEdit(item)}
      >
        Editar detalhes
      </Button>
    ) : null
  }

  return (
    <div className="space-y-4">
      <Card className="space-y-4 p-4">
        <h2 className="text-lg font-bold text-petroleum">
          Resumo financeiro
        </h2>

        <div className="rounded-xl bg-sand/50 p-4">
          <p className="text-xs text-muted">
            Total estimado conhecido
          </p>
          <p className="text-2xl font-bold text-petroleum">
            {known.length ? formatMoney(total) : 'A definir'}
          </p>
          <p className="mt-1 text-xs text-muted">
            {known.length} de {confirmed.length} atividades
            com custo definido
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-sand/40 p-3">
            <p className="text-xl font-bold text-petroleum">
              {unknown.length}
            </p>
            <p className="text-xs text-muted">
              Sem estimativa
            </p>
          </div>

          <div className="rounded-xl bg-sand/40 p-3">
            <p className="text-xl font-bold text-petroleum">
              {pending.length}
            </p>
            <p className="text-xs text-muted">
              Reservas pendentes
            </p>
          </div>
        </div>

        {unknown.length > 0 && (
          <p className="text-sm text-amber-800">
            O total ainda pode aumentar. Existem atividades
            sem custo definido.
          </p>
        )}

        {categoryTotals.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-semibold text-petroleum">
              Custos por categoria
            </h3>

            {categoryTotals.map(([category, value]) => (
              <div key={category} className="space-y-1">
                <div className="flex justify-between gap-2 text-sm">
                  <span>{category}</span>
                  <span className="font-semibold">
                    {formatMoney(value)}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-sand">
                  <div
                    className="h-full rounded-full bg-petroleum"
                    style={{
                      width: `${total > 0 ? value / total * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="space-y-3 p-4">
        <h2 className="text-lg font-bold text-petroleum">
          Reservas pendentes ({pending.length})
        </h2>

        {!pending.length && (
          <p className="text-sm text-muted">
            Nenhuma reserva marcada como pendente.
          </p>
        )}

        {pending.map(item => (
          <div
            key={item.id}
            className="space-y-2 rounded-xl bg-sand/40 p-3"
          >
            <p className="font-semibold">{item.title}</p>

            <p className="text-xs text-muted">
              {item.day ?? 'Data a definir'}
            </p>

            {item.reservation_contact && (
              <p className="break-words text-sm">
                {item.reservation_contact}
              </p>
            )}

            {editButton(item)}
          </div>
        ))}

        {unchecked.length > 0 && (
          <details className="rounded-xl bg-sand/40 p-3">
            <summary className="cursor-pointer text-sm font-semibold">
              Reservas a verificar ({unchecked.length})
            </summary>

            <div className="mt-3 space-y-3">
              {unchecked.map(item => (
                <div
                  key={item.id}
                  className="space-y-2 border-t border-black/10 pt-2"
                >
                  <p className="text-sm">{item.title}</p>
                  {editButton(item)}
                </div>
              ))}
            </div>
          </details>
        )}
      </Card>

      <Card className="space-y-3 p-4">
        <h2 className="text-lg font-bold text-petroleum">
          Custos por atividade
        </h2>

        {!entries.length && (
          <p className="text-sm text-muted">
            Nenhuma atividade confirmada.
          </p>
        )}

        {entries.map(({ item, total }) => (
          <div
            key={item.id}
            className="space-y-2 border-t border-black/10 pt-3"
          >
            <div className="flex flex-wrap justify-between gap-2">
              <p className="font-semibold">{item.title}</p>
              <p className="font-semibold text-petroleum">
                {total === null
                  ? 'A definir'
                  : item.cost_type === 'free'
                    ? 'Gratuita'
                    : formatMoney(total)}
              </p>
            </div>

            {item.cost_type === 'individual' &&
              item.estimated_cost_cents != null && (
                <p className="text-xs text-muted">
                  {formatMoney(item.estimated_cost_cents)}
                  {' por pessoa \u00d7 '}
                  {item.participant_count ?? 4}
                </p>
              )}

            <p className="text-xs text-muted">
              Reserva: {
                reservationLabels[
                  item.reservation_status ?? 'unknown'
                ]
              }
            </p>

            {editButton(item)}
          </div>
        ))}
      </Card>
    </div>
  )
}
