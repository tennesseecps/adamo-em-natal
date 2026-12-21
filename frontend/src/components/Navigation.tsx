import type { Page } from '../lib/navigation'
import { routeHref } from '../lib/navigation'

const items: { page: Page; label: string; path: string }[] = [
  {
    page: 'inicio',
    label: 'Início',
    path: 'M3 10 12 3l9 7v11h-6v-7H9v7H3z',
  },
  {
    page: 'explorar',
    label: 'Explorar',
    path: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M16 8l-3 5-5 3 3-5z',
  },
  {
    page: 'ranking',
    label: 'Ranking',
    path: 'M4 21h16 M5 21V11h4v10 M10 21V3h4v18 M15 21v-7h4v7',
  },
  {
    page: 'agenda',
    label: 'Agenda',
    path: 'M4 5h16v16H4z M8 2v6 M16 2v6 M4 10h16',
  },
  {
    page: 'mapa',
    label: 'Mapa',
    path: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15',
  },
  {
    page: 'favoritos',
    label: 'Favoritos',
    path: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z',
  },
]

export function Navigation({ active }: { active: Page }) {
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-black/10 bg-white pb-[env(safe-area-inset-bottom)] md:static md:border-0 md:bg-transparent md:pb-0"
    >
      <div className="mx-auto flex max-w-lg items-center justify-around md:max-w-none md:gap-1">
        {items.map(item => (
          <a
            key={item.page}
            href={routeHref(item.page)}
            aria-current={active === item.page ? 'page' : undefined}
            className={`flex min-h-16 flex-1 flex-col items-center justify-center gap-1 px-0.5 text-[10px] font-medium transition-colors md:min-h-11 md:flex-row md:gap-2 md:rounded-xl md:px-3 md:text-sm ${
              active === item.page
                ? 'text-petroleum md:bg-sand'
                : 'text-muted hover:text-petroleum'
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d={item.path} />
            </svg>
            {item.label}
          </a>
        ))}
      </div>
    </nav>
  )
}
