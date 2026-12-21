import type { ActivityEnrichment } from '../lib/enrichment'

const money = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
})

function formatDuration(range: [number, number]) {
  const [min, max] = range
  return min === max
    ? `${min} min`
    : `${min}\u2013${max} min`
}

export function ActivityEnrichmentSummary({
  enrichment,
}: {
  enrichment: ActivityEnrichment
}) {
  const { specialties, durationMinutes, budget, notices } = enrichment

  return (
    <div
      data-enrichment-summary
      className="space-y-2 border-t border-black/5 pt-2"
    >
      {specialties && specialties.length > 0 && (
        <p className="line-clamp-2 break-words text-xs leading-relaxed text-muted">
          {specialties.slice(0, 3).join(' \u00b7 ')}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-petroleum">
        <span className="inline-flex items-center gap-1">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            width="15"
            height="15"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
          {formatDuration(durationMinutes)}
        </span>
      </div>

      {budget && (
        <p className="break-words text-xs font-semibold leading-relaxed text-petroleum">
          {money.format(budget.min)}
          {' \u2013 '}
          {money.format(budget.max)}
          {' por pessoa'}
          <span className="font-normal text-muted">
            {' (estimativa)'}
          </span>
        </p>
      )}

      {notices && notices.length > 0 && (
        <div className="flex items-start gap-1.5 text-xs leading-relaxed text-muted">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            width="15"
            height="15"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            className="mt-0.5 shrink-0"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 11v5M12 7.5v1" />
          </svg>
          <p className="line-clamp-2 break-words">
            {notices[0]}
          </p>
        </div>
      )}
    </div>
  )
}
