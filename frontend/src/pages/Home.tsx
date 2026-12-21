import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Catalog } from '../lib/catalog'
import { categoryIcons, categoryOrder } from '../lib/catalog'
import { routeHref } from '../lib/navigation'
import { SectionHeading } from '../components/ui'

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
      <section className="overflow-hidden rounded-[28px] bg-petroleum text-white">
        <div className="grid h-[300px] grid-cols-[3fr_2fr] gap-1 bg-petroleum sm:h-[380px] lg:h-[460px]">
          <div className="relative min-h-0 overflow-hidden">
            <img
              src={`${import.meta.env.BASE_URL}images/home/morro-caes.webp`}
              alt="Três cães caminhando na praia, com o Morro do Careca ao fundo"
              className="h-full w-full object-cover object-[50%_65%]"
              fetchPriority="high"
            />
          </div>

          <div className="grid min-h-0 grid-rows-3 gap-1">
            <div className="min-h-0 overflow-hidden">
              <img
                src={`${import.meta.env.BASE_URL}images/home/coco.webp`}
                alt="Água de coco à beira-mar"
                className="h-full w-full object-cover object-center"
              />
            </div>

            <div className="min-h-0 overflow-hidden">
              <img
                src={`${import.meta.env.BASE_URL}images/home/natureza.webp`}
                alt="Água cristalina cercada de vegetação tropical"
                className="h-full w-full object-cover object-center"
              />
            </div>

            <div className="min-h-0 overflow-hidden">
              <img
                src={`${import.meta.env.BASE_URL}images/home/camaroes.webp`}
                alt="Camarões empanados com molhos"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>
        </div>

        <div className="px-6 py-7 md:px-10 md:py-9">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-sand md:text-xs">
            Adamo em Natal · Verão 2026/2027
          </p>

          <h1
            className="mt-4 max-w-3xl text-[32px] font-normal leading-[1.15] md:text-5xl"
            style={{ fontFamily: 'Georgia, serif' }}
          >
            Que a felicidade nos encontre distraídos.
          </h1>

          <p className="mt-4 text-sm text-sand">
            29 de dezembro — 8 de janeiro
          </p>
        </div>
      </section>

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
