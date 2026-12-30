import { Agenda } from './pages/Agenda'
import { Ranking } from './pages/Ranking'
import { CollaborationProvider } from './components/CollaborationProvider'
import { Favorites } from './pages/Favorites'
import { useAuth } from './lib/authContext'
import { AuthProvider } from './components/AuthProvider'
import { IdentityControl } from './components/IdentityControl'
import { useEffect, useState } from 'react'
import type { Catalog } from './lib/catalog'
import { loadCatalog } from './lib/catalog'
import { checkApi } from './lib/api'
import { readRoute, routeHref } from './lib/navigation'
import { Navigation } from './components/Navigation'
import { Button, EmptyState } from './components/ui'
import { Home } from './pages/Home'
import { Explore } from './pages/Explore'
import { ActivityDetail } from './pages/ActivityDetail'

const placeholders = {
  agenda: {
    title: 'Agenda da viagem',
    description: 'A programação compartilhada dos nove dias será disponibilizada aqui.',
  },
  mapa: {
    title: 'Mapa de experiências',
    description: 'Explore a localização dos passeios quando o mapa estiver disponível.',
  },
  favoritos: {
    title: 'Seus favoritos',
    description: 'A seleção de experiências e a votação serão incorporadas nas próximas etapas.',
  },
}

function AppContent() {
  const { viewerSession } = useAuth()
  const [route, setRoute] = useState(readRoute)
  useEffect(() => {
    if (viewerSession && route.page !== 'agenda') window.location.hash = routeHref('agenda')
  }, [viewerSession, route.page])
  const [catalog, setCatalog] = useState<Catalog | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  const [apiStatus, setApiStatus] = useState<
    'checking' | 'online' | 'offline'
  >('checking')

  useEffect(() => {
    const controller = new AbortController()

    checkApi(controller.signal)
      .then(available => {
        if (!controller.signal.aborted) {
          setApiStatus(available ? 'online' : 'offline')
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setApiStatus('offline')
        }
      })

    return () => controller.abort()
  }, [])


  useEffect(() => {
    function handleHashChange() {
      setRoute(readRoute())
      window.scrollTo(0, 0)
    }

    function handleCatalogRouteChange() {
      setRoute(readRoute())
    }

    window.addEventListener('hashchange', handleHashChange)
    window.addEventListener('catalog-route-change', handleCatalogRouteChange)

    return () => {
      window.removeEventListener('hashchange', handleHashChange)
      window.removeEventListener('catalog-route-change', handleCatalogRouteChange)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    loadCatalog(controller.signal)
      .then(setCatalog)
      .catch((err: unknown) => {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : 'Erro ao carregar catálogo.')
        }
      })

    return () => controller.abort()
  }, [attempt])

  return (
    <div className="min-h-screen">
      <header className="border-b border-black/5 bg-ivory">
        <div className="app-shell flex min-h-20 items-center justify-between gap-2 py-3 md:flex-wrap md:gap-4">
          <a href={routeHref(viewerSession ? 'agenda' : 'inicio')} className="shrink-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted">
              Nosso guia de viagem
            </p>
            <p className="mt-1 text-xl font-bold tracking-tight text-petroleum">
              Adamo em Natal
            </p>
          </a>
          {!viewerSession && <Navigation active={route.page} />}
          <IdentityControl />
        </div>
      </header>

      <main className="app-shell pb-28 pt-5 md:pb-12 md:pt-8">
        {viewerSession || route.page === 'inicio' || route.page === 'explorar' || route.page === 'favoritos' || route.page === 'ranking' || route.page === 'agenda' ? (
          error ? (
            <div className="space-y-4 text-center" role="alert">
              <EmptyState
                title="Catálogo indisponível"
                description={error}
              />
              <Button onClick={() => {
                setError('')
                setAttempt(value => value + 1)
              }}>
                Tentar novamente
              </Button>
            </div>
          ) : !catalog ? (
            <p role="status" className="py-12 text-center text-muted">
              Carregando experiências...
            </p>
          ) : viewerSession ? (
            <Agenda catalog={catalog} />
          ) : route.page === 'inicio' ? (
            <Home catalog={catalog} />
          ) : route.page === 'ranking' ? (
            <Ranking catalog={catalog} />
          ) : route.page === 'agenda' ? (
            <Agenda catalog={catalog} />
          ) : route.page === 'favoritos' ? (
            <Favorites catalog={catalog} />
          ) : route.activityId ? (
            <ActivityDetail
              key={route.activityId}
              catalog={catalog}
              route={route}
            />
          ) : (
            <Explore catalog={catalog} route={route} />
          )
        ) : (
          <div className="space-y-5">
            <h1 className="section-title">{placeholders[route.page].title}</h1>
            <EmptyState
              title="Em desenvolvimento"
              description={placeholders[route.page].description}
            />
            <a
              href={routeHref('explorar')}
              className="inline-flex min-h-11 items-center font-semibold text-petroleum"
            >
              Explorar experiências →
            </a>
          </div>
        )}
      </main>

      <footer className="app-shell pb-28 text-center text-xs text-muted md:pb-8">
        Adamo em Natal · Verão 2026 / 2027
        <p className="mt-2" role="status">
          {apiStatus === 'checking'
            ? 'Verificando conexão...'
            : apiStatus === 'online'
              ? 'Serviço colaborativo online'
              : 'Serviço colaborativo indisponível'}
        </p>
      </footer>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <CollaborationProvider>
        <AppContent />
      </CollaborationProvider>
    </AuthProvider>
  )
}
