import type { ActivityEnrichment } from '../lib/enrichment'
import { Tag } from './ui'

function phoneDigits(value: string): string | null {
  if (!/^[+\d\s().-]+$/.test(value)) return null

  const digits = value.replace(/\D/g, '')

  if (digits.length === 10 || digits.length === 11) {
    return `55${digits}`
  }

  if (
    digits.startsWith('55') &&
    (digits.length === 12 || digits.length === 13)
  ) {
    return digits
  }

  return null
}

function Contact({
  label,
  value,
  whatsapp = false,
}: {
  label: string
  value: string
  whatsapp?: boolean
}) {
  const digits = phoneDigits(value)

  const mobile = digits?.length === 13 && digits[4] === '9'
  const useWhatsApp = whatsapp || mobile

  const href = digits
    ? useWhatsApp
      ? `https://wa.me/${digits}`
      : `tel:+${digits}`
    : undefined

  return (
    <div className="space-y-1">
      <h3 className="text-sm font-semibold text-petroleum">
        {label}
      </h3>
      {href ? (
        <a
          href={href}
          target={useWhatsApp ? '_blank' : undefined}
          rel={useWhatsApp ? 'noopener noreferrer' : undefined}
          className="inline-flex min-h-11 items-center break-words text-sm text-petroleum underline"
        >
          {value}
          {useWhatsApp && ' (WhatsApp)'}
        </a>
      ) : (
        <p className="break-words text-sm text-muted">
          {value}
        </p>
      )}
    </div>
  )
}

export function ActivitySpecialties({
  specialties,
}: {
  specialties?: string[]
}) {
  if (!specialties?.length) return null

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-petroleum">
        Especialidades
      </h3>
      <div className="flex flex-wrap gap-2">
        {specialties.map((item, index) => (
          <Tag key={`${index}-${item}`}>{item}</Tag>
        ))}
      </div>
    </div>
  )
}

export function ActivityEnrichmentDetails({
  enrichment,
}: {
  enrichment: ActivityEnrichment
}) {
  const {
    phone,
    whatsapp,
    reservation,
    links,
    notices,
  } = enrichment

  return (
    <div data-enrichment-details className="space-y-4">
      {(phone || whatsapp) && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {phone && (
            <Contact label="Telefone" value={phone} />
          )}
          {whatsapp && (
            <Contact
              label="WhatsApp"
              value={whatsapp}
              whatsapp
            />
          )}
        </div>
      )}

      {reservation && (
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-petroleum">
            Reservas
          </h3>
          <p className="whitespace-pre-line text-sm text-muted">
            {reservation}
          </p>
        </div>
      )}

      {Boolean(links?.length) && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-petroleum">
            Links {'\u00fateis'}
          </h3>
          {links?.map((link, index) => (
            <a
              key={`${index}-${link.url}`}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block break-words rounded-xl bg-sand/50 p-3 text-sm font-semibold text-petroleum hover:underline"
            >
              {link.label} {'\u2197'}
            </a>
          ))}
        </div>
      )}

      {Boolean(notices?.length) && (
        <div className="space-y-2 rounded-xl bg-sand/50 p-4">
          <h3 className="text-sm font-semibold text-petroleum">
            Antes de visitar
          </h3>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted">
            {notices?.map((notice, index) => (
              <li key={index}>{notice}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
