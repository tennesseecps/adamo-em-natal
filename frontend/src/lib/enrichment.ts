export interface EnrichmentBudget {
  min: number
  max: number
  currency: 'BRL'
  type: 'estimate'
}

export interface EnrichmentLink {
  label: string
  url: string
}

export interface ActivityEnrichment {
  id: string
  name: string
  durationMinutes: [number, number]
  description?: string
  specialties?: string[]
  address?: string
  phone?: string
  whatsapp?: string
  hours?: string
  reservation?: string
  budget?: EnrichmentBudget
  links?: EnrichmentLink[]
  notices?: string[]
}

interface EnrichmentCatalog {
  schemaVersion: 2
  reviewDate: string
  activities: ActivityEnrichment[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value)
}

function isText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function isTextList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(isText)
}

function isDuration(value: unknown): value is [number, number] {
  return Array.isArray(value) &&
    value.length === 2 &&
    value.every(item => Number.isInteger(item)) &&
    value[0] > 0 &&
    value[0] <= value[1] &&
    value[1] <= 1440
}

function isBudget(value: unknown): value is EnrichmentBudget {
  return isRecord(value) &&
    Object.keys(value).length === 4 &&
    typeof value.min === 'number' &&
    typeof value.max === 'number' &&
    Number.isFinite(value.min) &&
    Number.isFinite(value.max) &&
    value.min >= 0 &&
    value.max >= value.min &&
    value.max <= 100000 &&
    value.currency === 'BRL' &&
    value.type === 'estimate'
}

function isLink(value: unknown): value is EnrichmentLink {
  if (!isRecord(value) ||
      Object.keys(value).length !== 2 ||
      !isText(value.label) ||
      !isText(value.url)) return false

  try {
    const url = new URL(value.url)
    return url.protocol === 'https:' &&
      Boolean(url.hostname) &&
      !url.username &&
      !url.password
  } catch {
    return false
  }
}

function isActivity(value: unknown): value is ActivityEnrichment {
  if (!isRecord(value) ||
      !isText(value.id) ||
      !isText(value.name) ||
      !isDuration(value.durationMinutes)) return false

  const textFields = [
    'description', 'address', 'phone',
    'whatsapp', 'hours', 'reservation',
  ]

  const listFields = ['specialties', 'notices']

  for (const [key, field] of Object.entries(value)) {
    if (['id', 'name', 'durationMinutes'].includes(key)) continue

    if (textFields.includes(key) && isText(field)) continue
    if (listFields.includes(key) && isTextList(field)) continue
    if (key === 'budget' && isBudget(field)) continue

    if (key === 'links' &&
        Array.isArray(field) &&
        field.every(isLink)) continue

    return false
  }

  return true
}

export function parseEnrichment(value: unknown): EnrichmentCatalog {
  if (!isRecord(value) ||
      Object.keys(value).length !== 3 ||
      value.schemaVersion !== 2 ||
      !isText(value.reviewDate) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(value.reviewDate) ||
      !Array.isArray(value.activities) ||
      !value.activities.every(isActivity)) {
    throw new Error('Invalid enrichment format')
  }

  const ids = new Set(value.activities.map(item => item.id))

  if (ids.size !== value.activities.length) {
    throw new Error('Duplicate enrichment ID')
  }

  return {
    schemaVersion: 2,
    reviewDate: value.reviewDate,
    activities: value.activities,
  }
}

export async function loadEnrichment(
  signal?: AbortSignal,
): Promise<Map<string, ActivityEnrichment>> {
  // Production activation is deferred until E09.3E.
  if (!import.meta.env.DEV) return new Map()

  try {
    const response = await fetch(
      `${import.meta.env.BASE_URL}__local-enrichment`,
      { signal, cache: 'no-store' },
    )

    if (!response.ok) return new Map()

    const data = parseEnrichment(await response.json())

    return new Map(
      data.activities.map(item => [item.id, item]),
    )
  } catch {
    // Enrichment is optional; the original catalog remains usable.
    return new Map()
  }
}
