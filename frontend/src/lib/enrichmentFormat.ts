import type { ActivityEnrichment } from './enrichment'

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
})

export function formatEnrichmentDuration(
  range: [number, number],
): string {
  const [min, max] = range
  return min === max
    ? `${min} min`
    : `${min}\u2013${max} min`
}

export function formatEnrichmentBudget(
  budget: NonNullable<ActivityEnrichment['budget']>,
): string {
  const min = currency.format(budget.min)
  const max = currency.format(budget.max)

  return budget.min === budget.max
    ? `${min} por pessoa`
    : `${min}\u2013${max} por pessoa`
}

