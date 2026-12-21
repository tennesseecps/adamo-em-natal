import type {
  ActivityEnrichment,
  EnrichmentMenuItem,
} from '../lib/enrichment'
import { Card } from './ui'

const money = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

const units: Record<EnrichmentMenuItem['unit'], string> = {
  item: 'por unidade',
  portion: 'por por\u00e7\u00e3o',
  kg: 'por kg',
  person: 'por pessoa',
}

function referenceDate(value: string) {
  return value.split('-').reverse().join('/')
}

export function ActivityGastronomy({
  enrichment,
}: {
  enrichment: ActivityEnrichment
}) {
  const {
    history,
    experience,
    practicalInfo,
    menuItems,
    budgetBasis,
  } = enrichment

  if (!history && !experience && !practicalInfo?.length &&
      !menuItems?.length && !budgetBasis) return null

  return (
    <div data-gastronomy-details className="space-y-5">
      {(history || experience) && (
        <Card className="space-y-4 p-5 md:p-6">
          <h2 className="section-title">
            {'Conhe\u00e7a o lugar'}
          </h2>

          {history && (
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-petroleum">
                {'Hist\u00f3ria'}
              </h3>
              <p className="whitespace-pre-line text-sm leading-relaxed text-muted">
                {history}
              </p>
            </div>
          )}

          {experience && (
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-petroleum">
                {'Ambiente e experi\u00eancia'}
              </h3>
              <p className="whitespace-pre-line text-sm leading-relaxed text-muted">
                {experience}
              </p>
            </div>
          )}
        </Card>
      )}

      {Boolean(menuItems?.length) && (
        <Card className="space-y-4 p-5 md:p-6">
          <h2 className="section-title">
            {'Pratos e refer\u00eancias de pre\u00e7os'}
          </h2>

          <p className="text-xs leading-relaxed text-muted">
            {'Sele\u00e7\u00e3o de itens pesquisados, n\u00e3o um card\u00e1pio completo. Confirme os valores antes da visita.'}
          </p>

          <div className="divide-y divide-black/10">
            {menuItems?.map((item, index) => (
              <div
                key={`${item.name}-${index}`}
                className="space-y-2 py-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="min-w-0 break-words text-sm font-semibold text-petroleum">
                    {item.name}
                  </h3>
                  <div className="shrink-0 text-right">
                    <p className="font-semibold text-petroleum">
                      {money.format(item.price)}
                    </p>
                    <p className="text-xs text-muted">
                      {units[item.unit]}
                    </p>
                  </div>
                </div>

                {item.serves !== undefined && (
                  <p className="text-xs text-muted">
                    Serve {item.serves}{' '}
                    {item.serves === 1 ? 'pessoa' : 'pessoas'}
                  </p>
                )}

                {item.note && (
                  <p className="text-xs leading-relaxed text-muted">
                    {item.note}
                  </p>
                )}

                <p className="text-xs text-muted">
                  {item.evidence === 'historical'
                    ? 'Pre\u00e7o hist\u00f3rico'
                    : 'Pre\u00e7o publicado'}
                  {' \u00b7 '}
                  {referenceDate(item.referenceDate)}
                  {' \u00b7 '}
                  <a
                    href={item.source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="break-words underline"
                  >
                    {item.source.label}
                  </a>
                </p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {budgetBasis && (
        <Card className="space-y-2 p-5">
          <h2 className="section-title">
            {'Refer\u00eancia de consumo'}
          </h2>
          <p className="whitespace-pre-line text-sm leading-relaxed text-muted">
            {budgetBasis}
          </p>
        </Card>
      )}

      {Boolean(practicalInfo?.length) && (
        <Card className="space-y-3 p-5">
          <h2 className="section-title">
            {'Informa\u00e7\u00f5es pr\u00e1ticas'}
          </h2>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted">
            {practicalInfo?.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  )
}
