import { safeExternalUrl } from '../lib/urls'
import { useState } from 'react'
import type { Activity } from '../lib/catalog'
import { categoryIcons } from '../lib/catalog'

function resolveImage(value: string): string | null {
  if (
    value.startsWith('images/activities/') &&
    !value.includes('..') &&
    !value.includes('\\')
  ) {
    return `${import.meta.env.BASE_URL}${value}`
  }

  return null
}

export function ActivityMedia({
  activity,
  compact = false,
  className = '',
}: {
  activity: Activity
  compact?: boolean
  className?: string
}) {
  const [failedUrls, setFailedUrls] = useState<string[]>([])

  const photos = (activity.images ?? [])
    .map(path => ({
      url: resolveImage(path),
      credit: activity.editorial?.photoCredits?.find(
        item => item.path === path,
      ),
    }))
    .filter(photo =>
      Boolean(
        photo.url &&
        photo.credit?.author &&
        photo.credit?.license &&
        safeExternalUrl(photo.credit?.sourceUrl),
      ),
    )

  const photo = photos.find(
    item => item.url && !failedUrls.includes(item.url),
  )

  return (
    <figure className={`min-w-0 ${className}`}>
      <div className={`overflow-hidden rounded-xl bg-sand ${
        compact ? 'min-h-14' : 'aspect-video'
      }`}>
        {photo?.url ? (
          <img
            src={photo.url}
            alt={photo.credit?.alt || activity.name}
            loading={compact ? 'lazy' : 'eager'}
            decoding="async"
            onError={() => {
              const url = photo.url
              if (url) setFailedUrls(previous => [...previous, url])
            }}
            className={`w-full object-cover ${
              compact ? 'aspect-[4/3]' : 'aspect-video'
            }`}
          />
        ) : (
          <div className={`flex items-center justify-center ${
            compact ? 'min-h-14 text-2xl' : 'aspect-video text-6xl'
          }`}>
            <span aria-hidden="true">
              {categoryIcons[activity.category] ?? '✨'}
            </span>
          </div>
        )}
      </div>

      {photo?.credit ? (
        <figcaption className={`mt-1 break-words leading-relaxed text-muted ${
          compact ? 'text-[10px]' : 'text-xs'
        }`}>
          Foto: {photo.credit.author}
          {' · '}
          {safeExternalUrl(photo.credit.licenseUrl) ? (
            <a
              href={safeExternalUrl(photo.credit.licenseUrl) ?? undefined}
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              {photo.credit.license}
            </a>
          ) : photo.credit.license}
          {' · '}
          <a
            href={safeExternalUrl(photo.credit.sourceUrl) ?? undefined}
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            Fonte
          </a>
          {photo.credit.modifications && (
            <span> · {photo.credit.modifications}</span>
          )}
          {photo.credit.credit && (
            <span> · {photo.credit.credit}</span>
          )}
          {compact && (
            <span> · {photo.credit.alt}</span>
          )}
        </figcaption>
      ) : !compact ? (
        <figcaption className="mt-2 text-xs text-muted">
          Fotografia em preparação.
        </figcaption>
      ) : null}
    </figure>
  )
}
