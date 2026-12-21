import { loadEnrichment } from './enrichment'
import type { ActivityEnrichment } from './enrichment'

export interface PhotoCredit {
  path: string
  author: string
  license: string
  licenseUrl?: string
  sourceUrl: string
  alt?: string
  modifications?: string
  credit?: string
}

export interface EditorialRating {
  value: number
  scale: number
  source: string
  sourceUrl: string
  reviewCount?: number
  checkedAt: string
}

export interface EditorialSource {
  title: string
  url: string
  checkedAt: string
  fields?: string[]
}

export interface EditorialMetadata {
  level: 'basic' | 'detailed'
  updatedAt: string
  highlights?: string[]
  photoCredits?: PhotoCredit[]
  references?: EditorialSource[]
  rating?: EditorialRating
  openingHours?: string
  practicalTips?: string[]
  costBasis?: string
  distanceOrigin?: string
}

export interface TrailRoute {
  name: string
  distanceMReported?: number
  difficultyReported?: string | number
}

export interface TrailDetails {
  distanceKmReported?: number | number[]
  durationMinutesReported?: number | number[]
  difficultyReported?: string | number
  bookingRequired?: boolean
  bookingRequiredReported?: boolean
  bookingRequiredForGuidedVisitReported?: boolean
  guideRequiredReported?: boolean
  scheduleReported?: string
  cancelledOnRain?: boolean
  trailHoursReported?: string
  openingHoursReported?: string
  phoneReported?: string
  emailReported?: string
  contactUrl?: string
  admissionBRLReported?: number
  adultAdmissionBRLReported?: number
  childAge6To11AdmissionBRLReported?: number
  priceCaveat?: string
  difficultyScale?: string
  caution?: string
  metricCaveat?: string
  routes?: TrailRoute[]
  holidayAvailabilityConfirmed?: boolean
}

export interface Activity {
  trailDetails?: TrailDetails
  enrichment?: ActivityEnrichment
  editorial?: EditorialMetadata
  id: string
  name: string
  category: string
  subcategory: string | null
  description: string | null
  location: string | null
  coordinates: unknown
  distanceKm: number | null
  durationMinutes: number | null
  estimatedCost: number | null
  images: string[]
  links: string[]
  rating: unknown
  sources: string[]
  notes: string | null
  eventDate?: string | null
}

export interface Catalog {
  schemaVersion: number
  categories: string[]
  activities: Activity[]
}

export async function loadCatalog(signal?: AbortSignal): Promise<Catalog> {
  const response = await fetch(
    `${import.meta.env.BASE_URL}data/catalog.json`,
    { signal },
  )

  if (!response.ok) {
    throw new Error(`Não foi possível carregar o catálogo (${response.status}).`)
  }

  const data: Catalog = await response.json()

  if (
    data.schemaVersion !== 1 ||
    !Array.isArray(data.activities) ||
    !Array.isArray(data.categories)
  ) {
    throw new Error('Formato de catálogo inválido.')
  }

  const enrichment = await loadEnrichment(signal)

  return {
    ...data,
    activities: data.activities.map(activity => {
      const extra = enrichment.get(activity.id)

      return extra && extra.name === activity.name
        ? { ...activity, enrichment: extra }
        : activity
    }),
  }
}

export const categoryIcons: Record<string, string> = {
  'Praia': '🏖️',
  'Lagoa': '🌊',
  'Trilha': '🥾',
  'Pôr do sol': '🌅',
  'Atividades aquáticas': '🤿',
  'Gastronomia': '🍤',
  'Comprinhas': '🛍️',
  'Histórico e cultural': '🏛️',
  'Programação cultural': '🎵',
  'Noite de dança': '💃',
  'Buggy e quadriciclo': '🚙',
  'Barco ou catamarã': '⛵',
  'Turismo científico': '🔭',
  'Turismo esportivo': '⚽',
  'Turismo rural': '🌿',
}

export const categoryOrder = [
  'Praia',
  'Lagoa',
  'Gastronomia',
  'Buggy e quadriciclo',
  'Atividades aquáticas',
  'Pôr do sol',
  'Barco ou catamarã',
  'Histórico e cultural',
  'Programação cultural',
  'Noite de dança',
  'Comprinhas',
  'Trilha',
  'Turismo científico',
  'Turismo esportivo',
  'Turismo rural',
]

export function normalizeSearch(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR')
    .trim()
}
