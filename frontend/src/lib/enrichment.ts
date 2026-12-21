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

export interface EnrichmentMenuItem {
  name: string
  price: number
  unit: 'item' | 'portion' | 'kg' | 'person'
  evidence: 'published' | 'historical'
  referenceDate: string
  source: EnrichmentLink
  serves?: number
  note?: string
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
  history?: string
  experience?: string
  practicalInfo?: string[]
  menuItems?: EnrichmentMenuItem[]
  budgetBasis?: string
}

interface EnrichmentCatalog {
  schemaVersion: 2 | 3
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

function isMenuItem(value: unknown): value is EnrichmentMenuItem {
  if (!isRecord(value)) return false

  const allowed = [
    'name', 'price', 'unit', 'evidence',
    'referenceDate', 'source', 'serves', 'note',
  ]

  if (!Object.keys(value).every(key => allowed.includes(key))) {
    return false
  }

  return isText(value.name) &&
    typeof value.price === 'number' &&
    Number.isFinite(value.price) &&
    value.price >= 0 &&
    value.price <= 100000 &&
    typeof value.unit === 'string' &&
    ['item', 'portion', 'kg', 'person'].includes(value.unit) &&
    typeof value.evidence === 'string' &&
    ['published', 'historical'].includes(value.evidence) &&
    isText(value.referenceDate) &&
    /^\d{4}-\d{2}(-\d{2})?$/.test(value.referenceDate) &&
    isLink(value.source) &&
    (value.serves === undefined ||
      (typeof value.serves === 'number' &&
        Number.isInteger(value.serves) &&
        value.serves >= 1 &&
        value.serves <= 100)) &&
    (value.note === undefined || isText(value.note))
}

function isActivity(value: unknown): value is ActivityEnrichment {
  if (!isRecord(value) ||
      !isText(value.id) ||
      !isText(value.name) ||
      !isDuration(value.durationMinutes)) return false

  const textFields = [
    'description', 'address', 'phone',
    'whatsapp', 'hours', 'reservation',
    'history', 'experience', 'budgetBasis',
  ]

  const listFields = ['specialties', 'notices', 'practicalInfo']

  for (const [key, field] of Object.entries(value)) {
    if (['id', 'name', 'durationMinutes'].includes(key)) continue

    if (textFields.includes(key) && isText(field)) continue
    if (listFields.includes(key) && isTextList(field)) continue
    if (key === 'budget' && isBudget(field)) continue

    if (key === 'menuItems' &&
        Array.isArray(field) &&
        field.every(isMenuItem)) continue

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
      (value.schemaVersion !== 2 && value.schemaVersion !== 3) ||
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
    schemaVersion: value.schemaVersion,
    reviewDate: value.reviewDate,
    activities: value.activities,
  }
}

export async function loadEnrichment(
  signal?: AbortSignal,
): Promise<Map<string, ActivityEnrichment>> {
  // Production activation is deferred until E09.3E.
try {
    const response = await fetch(
      `${import.meta.env.BASE_URL}data/enrichment.json`,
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
