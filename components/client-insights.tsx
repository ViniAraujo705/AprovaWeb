'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { AlertTriangle, BarChart3, ExternalLink, Image as ImageIcon, RefreshCw } from 'lucide-react'
import { useAuth } from '@/components/auth-provider'
import { StatCard } from '@/components/page-header'
import { EmptyState, ErrorState, Skeleton } from '@/components/states'
import { PlatformIcon, ProfileAvatar } from '@/components/social-ui'
import { ApiError } from '@/lib/api'
import { planService, socialInsightsService } from '@/lib/services'
import type { ClientSocialInsights, PlanStatus, SocialInsightsPost, SocialMetrics } from '@/lib/types'
import { useQuery } from '@/lib/use-query'
import { cn } from '@/lib/utils'

const PERIODS = [7, 30, 90] as const
type Sort = 'recent' | 'views' | 'engagement'

const compact = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 })
const full = new Intl.NumberFormat('pt-BR')

function fmt(value: number | undefined | null): string {
  if (value === undefined || value === null) return '—'
  return value >= 10_000 ? compact.format(value) : full.format(value)
}

/** Interações: usa o total da Meta; sem ele, soma o que houver. */
function engagement(m: SocialMetrics): number | undefined {
  if (m.interactions !== undefined) return m.interactions
  const parts = [m.likes, m.comments, m.shares, m.saves].filter((v): v is number => v !== undefined)
  return parts.length ? parts.reduce((a, b) => a + b, 0) : undefined
}

function sumOf(values: (number | undefined | null)[]): number | undefined {
  const nums = values.filter((v): v is number => typeof v === 'number')
  return nums.length ? nums.reduce((a, b) => a + b, 0) : undefined
}

const KIND_LABEL: Record<string, string> = { REELS: 'Reels', FEED: 'Feed', STORY: 'Story', post: 'Post' }

function relative(iso: string | null): string {
  if (!iso) return 'nunca'
  const diff = Date.now() - new Date(iso).getTime()
  const min = Math.round(diff / 60_000)
  if (min < 1) return 'agora'
  if (min < 60) return `há ${min} min`
  const h = Math.round(min / 60)
  if (h < 24) return `há ${h} h`
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
}

/**
 * Aba "Redes" da central do cliente: desempenho de TODAS as publicações do
 * Instagram/Facebook vinculados ao cliente (não só as que saíram pelo
 * Check). Os números vêm do cache do back (atualizado 1x/dia).
 */
export function ClientInsights({ clientId }: { clientId: string }) {
  const { user } = useAuth()
  const isOwner = user?.teamRole === 'owner'
  const [days, setDays] = useState<number>(30)
  const [profileFilter, setProfileFilter] = useState<string>('all')
  const [sort, setSort] = useState<Sort>('recent')
  const [refreshing, setRefreshing] = useState(false)
  const [refreshError, setRefreshError] = useState<string | null>(null)

  const plan = useQuery<PlanStatus>((signal) => planService.me(signal), [])
  const allowed = plan.data?.limits.publishContent ?? true
  const insights = useQuery<ClientSocialInsights>(
    (signal) => socialInsightsService.forClient(clientId, days, signal),
    [clientId, days],
    { enabled: allowed },
  )

  const data = insights.data
  const profiles = useMemo(() => data?.profiles ?? [], [data])
  const visibleProfiles = profileFilter === 'all' ? profiles : profiles.filter((p) => p.id === profileFilter)
  const profileById = useMemo(() => new Map(profiles.map((p) => [p.id, p])), [profiles])

  const posts = useMemo(() => {
    const list = (data?.posts ?? []).filter((post) => profileFilter === 'all' || post.profileId === profileFilter)
    if (sort === 'views') return [...list].sort((a, b) => (b.metrics.views ?? -1) - (a.metrics.views ?? -1))
    if (sort === 'engagement') return [...list].sort((a, b) => (engagement(b.metrics) ?? -1) - (engagement(a.metrics) ?? -1))
    return list
  }, [data, profileFilter, sort])

  async function refresh() {
    if (refreshing) return
    setRefreshing(true)
    setRefreshError(null)
    try {
      insights.setData(await socialInsightsService.refresh(clientId, days))
    } catch (err) {
      setRefreshError(err instanceof ApiError ? err.message : 'Não foi possível atualizar agora.')
    } finally {
      setRefreshing(false)
    }
  }

  if (plan.data && !allowed) {
    return (
      <div className="mt-6">
        <EmptyState
          icon={<BarChart3 className="size-7" />}
          title="Insights das redes não estão no seu plano"
          description="Faça upgrade para conectar o Instagram e o Facebook dos clientes e acompanhar o desempenho das publicações."
          action={<Link href="/planos" className="mt-2 inline-flex min-h-10 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground">Ver planos</Link>}
        />
      </div>
    )
  }

  if (insights.loading && !data) {
    return (
      <div className="mt-6 space-y-3">
        <div className="grid gap-3 sm:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}</div>
        {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}
      </div>
    )
  }
  if (insights.error) return <div className="mt-6"><ErrorState message={insights.error} onRetry={insights.refetch} /></div>

  if (profiles.length === 0) {
    return (
      <div className="mt-6">
        <EmptyState
          icon={<BarChart3 className="size-7" />}
          title="Nenhuma rede vinculada a este cliente"
          description={isOwner
            ? 'Conecte a Meta e vincule o Instagram e a Página do Facebook do cliente para ver os insights das publicações.'
            : 'Peça ao dono da conta para vincular o Instagram e a Página do Facebook deste cliente em Integrações.'}
          action={isOwner ? <Link href="/configuracoes/integracoes" className="mt-2 inline-flex min-h-10 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground">Abrir integrações</Link> : undefined}
        />
      </div>
    )
  }

  const totals = {
    posts: sumOf(visibleProfiles.map((p) => p.totals.posts)) ?? 0,
    views: sumOf(visibleProfiles.map((p) => p.totals.views)),
    reach: sumOf(visibleProfiles.map((p) => p.totals.reach)),
    engagement: sumOf(visibleProfiles.map((p) => engagement(p.totals))),
    followers: sumOf(visibleProfiles.map((p) => p.followers)),
  }
  const engagementRate = totals.engagement !== undefined && totals.reach ? (totals.engagement / totals.reach) * 100 : undefined
  const lastSync = visibleProfiles.map((p) => p.syncedAt).filter(Boolean).sort().at(0) ?? null
  const errors = visibleProfiles.filter((p) => p.error)
  const neverSynced = visibleProfiles.every((p) => !p.syncedAt)

  return (
    <div className="mt-6 space-y-6">
      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-xl border border-border bg-card p-1" role="group" aria-label="Período">
          {PERIODS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setDays(p)}
              aria-pressed={days === p}
              className={cn(
                'min-h-8 rounded-lg px-3 text-xs font-medium transition-colors',
                days === p ? 'bg-selected font-semibold text-selected-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {p} dias
            </button>
          ))}
        </div>

        {profiles.length > 1 && (
          <div className="flex flex-wrap gap-1.5">
            <ProfileChip active={profileFilter === 'all'} onClick={() => setProfileFilter('all')}>Todos</ProfileChip>
            {profiles.map((p) => (
              <ProfileChip key={p.id} active={profileFilter === p.id} onClick={() => setProfileFilter(p.id)}>
                <PlatformIcon platform={p.platform} className="size-3" />
                {p.username ? `@${p.username}` : p.name}
              </ProfileChip>
            ))}
          </div>
        )}

        <div className="ml-auto flex items-center gap-3">
          <span className="text-xs text-muted-foreground">Atualizado {relative(lastSync)}</span>
          <button
            type="button"
            onClick={refresh}
            disabled={refreshing}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-sm font-medium text-foreground transition-colors hover:bg-secondary disabled:opacity-60"
          >
            <RefreshCw className={cn('size-3.5', refreshing && 'animate-spin')} />
            {refreshing ? 'Atualizando…' : 'Atualizar'}
          </button>
        </div>
      </div>

      {refreshError && <p className="text-sm text-danger-ink" role="alert">{refreshError}</p>}

      {errors.map((p) => (
        <div key={p.id} className="flex items-start gap-3 rounded-2xl border border-warning/40 bg-warning-soft p-4 text-sm">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning-ink" />
          <p className="text-foreground">
            <span className="font-semibold">{p.username ? `@${p.username}` : p.name}:</span> {p.error}
          </p>
        </div>
      ))}

      {/* Resumo */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Publicações" value={fmt(totals.posts)} hint={`nos últimos ${days} dias`} />
        <StatCard label="Visualizações" value={fmt(totals.views)} />
        <StatCard label="Alcance" value={fmt(totals.reach)} hint="soma por publicação" />
        <StatCard
          label="Interações"
          value={fmt(totals.engagement)}
          hint={engagementRate !== undefined ? `${engagementRate.toFixed(1).replace('.', ',')}% do alcance` : undefined}
          tone="success"
        />
        <StatCard label="Seguidores" value={fmt(totals.followers)} hint="hoje" />
      </div>

      {/* Publicações */}
      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-foreground">Publicações</h3>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            aria-label="Ordenar publicações"
            className="min-h-9 rounded-xl border border-border bg-card px-3 text-sm text-foreground"
          >
            <option value="recent">Mais recentes</option>
            <option value="views">Mais vistas</option>
            <option value="engagement">Mais interações</option>
          </select>
        </div>

        {posts.length === 0 ? (
          <EmptyState
            icon={<ImageIcon className="size-7" />}
            title={neverSynced ? 'Ainda buscando os dados' : 'Nenhuma publicação no período'}
            description={neverSynced
              ? 'Os insights são lidos da Meta uma vez por dia. Clique em Atualizar para buscar agora.'
              : 'Escolha um período maior ou confira se o perfil publicou nesses dias.'}
          />
        ) : (
          <ul className="space-y-2">
            {posts.map((post) => {
              const profile = profileById.get(post.profileId)
              return <PostRow key={post.id} post={post} profile={profile ? { platform: profile.platform, name: profile.name, photoUrl: profile.photoUrl } : null} />
            })}
          </ul>
        )}
      </section>
    </div>
  )
}

function ProfileChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors',
        active ? 'border-transparent bg-selected font-semibold text-selected-foreground' : 'border-border bg-card text-muted-foreground hover:text-foreground',
      )}
    >
      {children}
    </button>
  )
}

function PostRow({
  post,
  profile,
}: {
  post: SocialInsightsPost
  profile: { platform: SocialInsightsPost['platform']; name: string; photoUrl: string | null } | null
}) {
  const m = post.metrics
  const stats: { label: string; value: number | undefined }[] = [
    { label: 'Views', value: m.views },
    { label: 'Alcance', value: m.reach },
    { label: 'Curtidas', value: m.likes },
    { label: 'Coment.', value: m.comments },
    { label: 'Compart.', value: m.shares },
    { label: 'Salvos', value: m.saves },
  ].filter((s) => s.value !== undefined)
  const date = new Date(post.publishedAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })

  const body = (
    <>
      <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-secondary">
        {post.thumbUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.thumbUrl} alt="" className="size-full object-cover" loading="lazy" />
        ) : (
          <span className="grid size-full place-items-center text-muted-foreground"><ImageIcon className="size-5" /></span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          {profile && <ProfileAvatar profile={profile} size="sm" />}
          <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold text-foreground">{KIND_LABEL[post.kind] ?? post.kind}</span>
          <span className="text-xs text-muted-foreground">{date}</span>
          {m.avgWatchMs !== undefined && (
            <span className="text-xs text-muted-foreground">· {(m.avgWatchMs / 1000).toFixed(1).replace('.', ',')}s assistidos em média</span>
          )}
        </div>
        <p className="mt-1 truncate text-sm text-foreground">{post.caption?.trim() || <span className="text-muted-foreground">Sem legenda</span>}</p>
        <dl className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          {stats.length === 0 ? (
            <span className="text-xs text-muted-foreground">Sem métricas disponíveis ainda</span>
          ) : (
            stats.map((s) => (
              <div key={s.label} className="flex items-baseline gap-1">
                <dt className="text-[11px] text-muted-foreground">{s.label}</dt>
                <dd className="text-sm font-semibold tabular-nums text-foreground">{fmt(s.value)}</dd>
              </div>
            ))
          )}
        </dl>
      </div>
      {post.permalink && <ExternalLink className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />}
    </>
  )

  const className = 'flex items-center gap-4 rounded-2xl border border-border bg-card p-4 transition-colors'
  return (
    <li>
      {post.permalink ? (
        <a href={post.permalink} target="_blank" rel="noopener noreferrer" className={cn(className, 'hover:border-primary-ink/50')} aria-label={`Abrir publicação de ${date} na rede`}>
          {body}
        </a>
      ) : (
        <div className={className}>{body}</div>
      )}
    </li>
  )
}
