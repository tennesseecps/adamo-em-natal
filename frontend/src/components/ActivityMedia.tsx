import { safeExternalUrl } from '../lib/urls'
import { useState } from 'react'
import type { Activity } from '../lib/catalog'
import { categoryIcons } from '../lib/catalog'

function resolveImage(value: string): string | null {
  if (!value.trim()) return null

  // Local images are relative to the GitHub Pages base path.
  if (
    value.startsWith('images/activities/') &&
    !value.includes('..') &&
    !value.includes('\\')
  ) {
    return `${import.meta.env.BASE_URL}${value}`
  }

  return safeExternalUrl(value)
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
  const [failedUrl, setFailedUrl] = useState('')

  const photos = (activity.images ?? [])
    .map(path => ({
      path,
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

  const photo = photos.find(item => item.url !== failedUrl)
  const visible = Boolean(photo?.url)

  return (
    <figure className={`min-w-0 ${className}`}>
      <div className={`overflow-hidden rounded-xl bg-sand ${
        compact ? 'h-full min-h-14' : 'aspect-video'
      }`}>
        {visible && photo?.url ? (
          <img
            src={photo.url}
            alt={photo.credit?.alt || activity.name}
            loading={compact ? 'lazy' : 'eager'}
            decoding="async"
            onError={() => setFailedUrl(photo.url ?? '')}
            className={`w-full object-cover ${
              compact ? 'h-full' : 'aspect-video'
            }`}
          />
        ) : (
          <div className={`flex items-center justify-center ${
            compact ? 'h-full min-h-14 text-2xl' : 'aspect-video text-6xl'
          }`}>
            <span aria-hidden="true">
              {categoryIcons[activity.category] ?? '✨'}
            </span>
          </div>
        )}
      </div>

      {!compact && (
        <figcaption className="mt-2 break-words text-xs leading-relaxed text-muted">
          {visible && photo?.credit ? (
            <>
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
              ) : (
                photo.credit.license
              )}
              {' · '}
              <a
                href={safeExternalUrl(photo.credit.sourceUrl) ?? undefined}
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                Fonte da imagem
              </a>
            </>
          ) : (
            'Fotografia em preparação.'
          )}
        </figcaption>
      )}
    </figure>
  )
}
