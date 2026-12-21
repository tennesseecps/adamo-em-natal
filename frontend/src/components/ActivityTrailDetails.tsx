import { formatTrailMetric } from '../lib/trailFormat'
import type { TrailDetails } from '../lib/catalog'
import { Card } from './ui'

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

function formatPrice(value: number | undefined) {
  if (typeof value !== 'number' ||
      !Number.isFinite(value) ||
      value < 0) return null

  return value === 0
    ? 'Gratuita'
    : currency.format(value)
}

function httpsUrl(value: string | undefined) {
  if (!value) return null

  try {
    const url = new URL(value)

    return url.protocol === 'https:' &&
      !url.username &&
      !url.password
      ? url.href
      : null
  } catch {
    return null
  }
}

export function ActivityTrailDetails({
  details,
}: {
  details: TrailDetails
}) {
  const facts = [
    {
      label: 'Distância do percurso',
      value: formatTrailMetric(
        details.distanceKmReported, 'km',
      ),
    },
    {
      label: 'Duração informada',
      value: formatTrailMetric(
        details.durationMinutesReported, 'min',
      ),
    },
    {
      label: 'Dificuldade',
      value: details.difficultyReported !== undefined
        ? String(details.difficultyReported)
        : 'A confirmar',
    },
  ]

  const practical = [
    details.bookingRequired ||
    details.bookingRequiredReported
      ? 'Agendamento prévio necessário.'
      : null,
    details.bookingRequiredForGuidedVisitReported
      ? 'Agendamento necessário para visita guiada.'
      : null,
    details.guideRequiredReported
      ? 'Acompanhamento de guia obrigatório.'
      : null,
    details.scheduleReported
      ? `Saída informada: ${details.scheduleReported}`
      : null,
    details.openingHoursReported
      ? `Funcionamento informado: ${details.openingHoursReported}`
      : null,
    details.trailHoursReported
      ? `Horário das trilhas: ${details.trailHoursReported}`
      : null,
    details.cancelledOnRain
      ? 'Atividade sujeita a cancelamento em caso de chuva.'
      : null,
    details.caution,
  ].filter(Boolean)

  const admission = formatPrice(details.admissionBRLReported)
  const adult = formatPrice(details.adultAdmissionBRLReported)
  const child = formatPrice(
    details.childAge6To11AdmissionBRLReported,
  )

  const contact = httpsUrl(details.contactUrl)

  return (
    <Card className="space-y-5 p-5 md:p-6">
      <h2 className="section-title">Detalhes da trilha</h2>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {facts.map(fact => (
          <div key={fact.label} className="space-y-1">
            <p className="text-xs text-muted">{fact.label}</p>
            <p className="text-sm font-semibold text-petroleum">
              {fact.value}
            </p>
          </div>
        ))}
      </div>

      {details.metricCaveat && (
        <p className="text-xs leading-relaxed text-muted">
          {details.metricCaveat}
        </p>
      )}

      {practical.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-petroleum">
            Acesso e preparação
          </h3>
          <ul className="list-disc space-y-1 pl-5 text-sm text-muted">
            {practical.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-petroleum">
          Custos informados
        </h3>

        <div className="space-y-1 text-sm text-muted">
          {admission && <p>Entrada: {admission}</p>}
          {adult && <p>Adultos: {adult}</p>}
          {child && <p>Crianças de 6 a 11 anos: {child}</p>}

          {!admission && !adult && !child && (
            <p>Valores a confirmar.</p>
          )}

          {details.guideRequiredReported && (
            <p>Valor do acompanhamento: a confirmar.</p>
          )}

          {details.priceCaveat && (
            <p className="text-xs">{details.priceCaveat}</p>
          )}
        </div>
      </div>

      {Boolean(details.routes?.length) && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-petroleum">
            Percursos internos
          </h3>

          {details.difficultyScale && (
            <p className="text-xs text-muted">
              Escala de dificuldade: {details.difficultyScale}
            </p>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b text-xs text-muted">
                  <th scope="col" className="p-2">Percurso</th>
                  <th scope="col" className="p-2">Extensão</th>
                  <th scope="col" className="p-2">Nível</th>
                </tr>
              </thead>
              <tbody>
                {details.routes?.map((route, index) => (
                  <tr
                    key={`${route.name}-${index}`}
                    className="border-b last:border-0"
                  >
                    <td className="p-2 font-medium text-petroleum">
                      {route.name}
                    </td>
                    <td className="whitespace-nowrap p-2 text-muted">
                      {formatTrailMetric(route.distanceMReported, 'm')}
                    </td>
                    <td className="p-2 text-muted">
                      {route.difficultyReported ?? 'A confirmar'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {(details.phoneReported || details.emailReported || contact) && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-petroleum">
            Contatos informados
          </h3>

          {details.phoneReported && (
            <p className="text-sm">
              <a
                className="text-petroleum underline"
                href={`tel:${details.phoneReported.replace(/\D/g, '')}`}
              >
                {details.phoneReported}
              </a>
            </p>
          )}

          {details.emailReported && (
            <p className="break-all text-sm">
              <a
                className="text-petroleum underline"
                href={`mailto:${details.emailReported}`}
              >
                {details.emailReported}
              </a>
            </p>
          )}

          {contact && (
            <a
              className="text-sm font-semibold text-petroleum underline"
              href={contact}
              target="_blank"
              rel="noopener noreferrer"
            >
              Consultar canal de contato
            </a>
          )}
        </div>
      )}

      {!details.holidayAvailabilityConfirmed && (
        <p className="text-xs leading-relaxed text-muted">
          Funcionamento no período de fim de ano não confirmado.
          Consulte o responsável antes de sair.
        </p>
      )}
    </Card>
  )
}
