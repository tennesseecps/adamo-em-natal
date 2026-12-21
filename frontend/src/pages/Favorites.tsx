import type { Catalog } from '../lib/catalog'
import { useAuth } from '../lib/authContext'
import { useCollaboration } from '../lib/collaborationContext'
import { routeHref } from '../lib/navigation'
import { ActivityMedia } from '../components/ActivityMedia'
import { PreferenceControls } from '../components/PreferenceControls'
import { Button, Card, EmptyState, SectionHeading } from '../components/ui'

export function Favorites({ catalog }: { catalog: Catalog }) {
  const { session, checking, identify } = useAuth()
  const { preferences, loading, error, reload } = useCollaboration()

  const activities = catalog.activities.filter(activity =>
    preferences.favorites.includes(activity.id),
  )

  return (
    <div className="space-y-5">
      <SectionHeading title="Seus favoritos" />

      {checking || loading ? (
        <p role="status" className="text-sm text-muted">
          Carregando...
        </p>
      ) : !session ? (
        <Card className="space-y-4 p-6 text-center">
          <p className="text-sm text-muted">
            Identifique-se para acessar seus favoritos.
          </p>
          <Button onClick={identify}>Identificar-se</Button>
        </Card>
      ) : error ? (
        <Card className="space-y-3 p-5">
          <p role="alert" className="text-sm text-red-700">{error}</p>
          <Button onClick={reload}>Tentar novamente</Button>
        </Card>
      ) : activities.length === 0 ? (
        <EmptyState
          title="Nenhum favorito"
          description="Marque as atividades que deseja guardar."
        />
      ) : (
        <>
          <p className="text-sm text-muted">
            {activities.length} atividades favoritas
          </p>

          <div className="grid gap-4 md:grid-cols-2">
            {activities.map(activity => (
              <Card key={activity.id} className="flex items-start gap-4 p-4">
                <ActivityMedia
                  activity={activity}
                  compact
                  className="h-20 w-20 shrink-0"
                />

                <div className="min-w-0 flex-1 space-y-2">
                  <a
                    href={routeHref('explorar', {
                      activityId: activity.id,
                    })}
                    className="font-semibold text-petroleum hover:underline"
                  >
                    {activity.name}
                  </a>

                  <p className="text-xs text-muted">
                    {activity.category}
                  </p>

                  <PreferenceControls activityId={activity.id} />
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      <a
        href={routeHref('explorar')}
        className="inline-flex min-h-11 items-center font-semibold text-petroleum"
      >
        Explorar atividades
      </a>
    </div>
  )
}
