import type { AgendaItem, AdminAgendaAction } from '../lib/agenda'
import { Button } from './ui'

interface Props {
  item: AgendaItem
  busy: boolean
  onEdit: () => void
  onDetails: () => void
  onAction: (action: AdminAgendaAction) => void
}

export function AgendaAdminControls({
  item, busy, onEdit, onDetails, onAction,
}: Props) {
  const actions: {
    action: AdminAgendaAction
    label: string
  }[] = []

  if (item.status === 'proposed') {
    actions.push(
      { action: 'confirm', label: 'Confirmar' },
      { action: 'reject', label: 'Recusar' },
    )
  }

  if (item.status === 'confirmed') {
    if (item.day && item.period) {
      actions.push({
        action: 'unconfirm',
        label: 'Desconfirmar',
      })
    }

    actions.push({
      action: 'cancel',
      label: 'Cancelar atividade',
    })
  }

  if (item.status === 'not_selected') {
    actions.push({ action: 'reopen', label: 'Reabrir' })
  }

  if (item.status === 'cancelled') {
    actions.push({ action: 'restore', label: 'Restaurar' })
  }

  const editable =
    item.status === 'proposed' || item.status === 'confirmed'

  return (
    <div className="space-y-2 border-t border-black/10 pt-3">
      <p className="text-xs font-semibold text-muted">
        {'Administra\u00e7\u00e3o'}
      </p>

      <div className="flex flex-wrap gap-2">
        {editable && (
          <Button
            variant="secondary"
            disabled={busy}
            onClick={onEdit}
          >
            {item.status === 'proposed'
              ? 'Editar proposta'
              : item.day && item.period
                ? 'Remanejar'
                : 'Agendar'}
          </Button>
        )}

        {editable && (
          <Button
            variant="secondary"
            disabled={busy}
            onClick={onDetails}
          >
            Editar detalhes
          </Button>
        )}

        {actions.map(({ action, label }) => (
          <Button
            key={action}
            variant={action === 'confirm' ? 'primary' : 'secondary'}
            disabled={busy}
            onClick={() => onAction(action)}
          >
            {label}
          </Button>
        ))}
      </div>
    </div>
  )
}
