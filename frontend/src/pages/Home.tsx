import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Catalog } from '../lib/catalog'
import { categoryIcons, categoryOrder } from '../lib/catalog'
import { routeHref } from '../lib/navigation'
import { Card, SectionHeading } from '../components/ui'

export function Home({ catalog }: { catalog: Catalog }) {
  const [query, setQuery] = useState('')

  const categories = [
    ...categoryOrder.filter(c => catalog.categories.includes(c)),
    ...catalog.categories.filter(c => !categoryOrder.includes(c)),
  ]

  const counts = new Map<string, number>()

  for (const activity of catalog.activities) {
    counts.set(activity.category, (counts.get(activity.category) ?? 0) + 1)
  }

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    window.location.hash = routeHref('explorar', { query: query.trim() })
  }

  return (
    <div className="space-y-9">
      <section className="relative isolate overflow-hidden rounded-[28px] bg-petroleum px-6 py-10 text-white md:px-12 md:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full border-[40px] border-white/5"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-16 h-56 w-56 rounded-full bg-turquoise/20"
        />
        <div className="relative max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sand">
            Verão 2026 / 2027
          </p>
          <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight md:text-6xl">
            Nove dias.<br />Inúmeras descobertas.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-white/85 md:text-lg">
            Um guia para explorar Natal e o Rio Grande do Norte.
          </p>
          <p className="mt-3 text-sm text-sand">
            30 de dezembro a 7 de janeiro
          </p>
          <a
            href={routeHref('explorar')}
            className="mt-7 inline-flex min-h-12 items-center rounded-xl bg-sand px-5 py-3 text-sm font-bold text-petroleum hover:bg-white"
          >
            Explorar experiências
          </a>
        </div>
      </section>

      <div className="grid grid-cols-3 gap-2 md:gap-4">
        {[
          { value: catalog.activities.length, label: 'Experiências' },
          { value: catalog.categories.length, label: 'Categorias' },
          { value: 9, label: 'Dias de viagem' },
        ].map(item => (
          <Card key={item.label} className="p-3 text-center md:p-5">
            <p className="text-2xl font-bold text-petroleum md:text-3xl">
              {item.value}
            </p>
            <p className="mt-1 text-xs text-muted md:text-sm">
              {item.label}
            </p>
          </Card>
        ))}
      </div>

      <form
        onSubmit={search}
        role="search"
        className="flex items-center gap-2 rounded-2xl border border-black/10 bg-white p-2"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          width="22"
          height="22"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className="ml-2 shrink-0 text-muted"
        >
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m16 16 5 5" />
        </svg>
        <input
          type="search"
          aria-label="Buscar experiências"
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder="O que vamos fazer hoje?"
          className="min-w-0 flex-1 bg-transparent px-1 py-3 text-sm text-ink"
        />
        <button
          type="submit"
          className="min-h-11 rounded-xl bg-petroleum px-4 text-sm font-semibold text-white"
        >
          Buscar
        </button>
      </form>

      <section className="space-y-4">
        <SectionHeading
          title="Explore por categoria"
          subtitle="Escolha o tipo de experiência que mais combina com você."
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map(category => (
            <a
              key={category}
              href={routeHref('explorar', { category })}
              className="surface-card flex min-h-32 flex-col justify-center gap-2 p-4 transition-colors hover:border-turquoise hover:bg-sand/30"
            >
              <span className="text-3xl" aria-hidden="true">
                {categoryIcons[category] ?? '✨'}
              </span>
              <span className="text-sm font-semibold leading-tight text-petroleum">
                {category}
              </span>
              <span className="text-xs text-muted">
                {counts.get(category) ?? 0} opções
              </span>
            </a>
          ))}
        </div>
      </section>

      <section className="rounded-2xl bg-sand p-6">
        <p className="eyebrow">Planeje sua viagem</p>
        <h2 className="mt-2 text-xl font-bold text-petroleum">
          Cada dia, uma nova história.
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Em breve, organize seus passeios e combine as atividades
          favoritas em uma agenda compartilhada.
        </p>
        <a
          href={routeHref('agenda')}
          className="mt-4 inline-flex min-h-11 items-center font-semibold text-petroleum"
        >
          Conhecer a agenda →
        </a>
      </section>
    </div>
  )
}
