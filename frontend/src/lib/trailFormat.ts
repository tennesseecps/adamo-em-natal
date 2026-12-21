function numberText(value: number): string {
  return value.toLocaleString('pt-BR', {
    maximumFractionDigits: 2,
  })
}

export function formatTrailMetric(
  value: number | number[] | undefined,
  unit: string,
): string {
  const values = (
    Array.isArray(value) ? value : [value]
  ).filter(
    (item): item is number =>
      typeof item === 'number' &&
      Number.isFinite(item) &&
      item > 0,
  )

  if (!values.length) return 'A confirmar'

  const min = Math.min(...values)
  const max = Math.max(...values)

  return min === max
    ? `${numberText(min)} ${unit}`
    : `${numberText(min)}–${numberText(max)} ${unit}`
}
