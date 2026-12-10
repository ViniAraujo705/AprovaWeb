'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  AlertTriangle,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  List,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react'
import { metaService, planService, socialPostService } from '@/lib/services'
import type { MetaStatus, PlanStatus, ScheduledPost, SocialPostStatus } from '@/lib/types'
import { useQuery } from '@/lib/use-query'
import { ApiError } from '@/lib/api'
import { toast } from '@/lib/toast'
import { cn } from '@/lib/utils'
import { WEEKDAYS, buildMonthGrid, dateKey } from '@/lib/format'
import { useAuth } from '@/components/auth-provider'
import { AnimatePresence, FadeIn, motion } from '@/components/motion'
import { EmptyState, ErrorState, LoadingState } from '@/components/states'
import { PageHeader } from '@/components/page-header'
import { Poster, SocialPostComposer } from '@/components/social-post-composer'
import { FORMAT_LABEL, PlatformIcon, ProfileAvatar, STATUS_STYLE, StatusPill } from '@/components/social-ui'

type View = 'week' | 'month' | 'list'
type ListTab = 'scheduled' | 'published' | 'problems'

function startOfWeek(d: Date) {
  const s = new Date(d)
  s.setHours(0, 0, 0, 0)
  s.setDate(s.getDate() - s.getDay())
  return s
}
function addDays(d: Date, n: number) {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}
function timeLabel(iso: string) {
  return new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}
function platformsOf(post: ScheduledPost) {
  return [...new Set(post.targets.filter((t) => t.status !== 'cancelado').map((t) => t.profile.platform))]
}

/**
 * Planejador de publicações (Instagram + Facebook), no espírito do
 * Planejador do Meta Business Suite: semana / mês / lista, cards com
 * miniatura, horário e redes, e o detalhe ao lado.
 */
export function PublicationsView() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user } = useAuth()
  const isOwner = user?.teamRole === 'owner'

  const [view, setView] = useState<View>('week')
  const [anchor, setAnchor] = useState(() => new Date())
  const [listTab, setListTab] = useState<ListTab>('scheduled')
  const [clientFilter, setClientFilter] = useState<string>('')
  const [composer, setComposer] = useState<{ videoId?: string | null; editing?: ScheduledPost | null } | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const plan = useQuery<PlanStatus>((signal) => planService.me(signal), [])
  const meta = useQuery<MetaStatus>((signal) => metaService.getStatus(signal), [])
  const allowed = plan.data?.limits.publishContent ?? true

  const range = useMemo(() => {
    if (view === 'week') {
      const from = startOfWeek(anchor)
      return { from, to: addDays(from, 7), days: Array.from({ length: 7 }, (_, i) => addDays(from, i)) }
    }
    if (view === 'month') {
      const days = buildMonthGrid(new Date(anchor.getFullYear(), anchor.getMonth(), 1))
      return { from: days[0], to: addDays(days[days.length - 1], 1), days }
    }
    // Lista: 60 dias pra trás e 180 pra frente (limite do agendamento).
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return { from: addDays(today, -60), to: addDays(today, 181), days: [] as Date[] }
  }, [view, anchor])

  const posts = useQuery<ScheduledPost[]>(
    (signal) => socialPostService.list({ from: range.from.toISOString(), to: range.to.toISOString() }, signal),
    [range.from.getTime(), range.to.getTime()],
    { refetchOnFocus: true, enabled: allowed },
  )

  // `/publicacoes?criar=<videoId>` (Kanban / revisão) abre o composer já com o vídeo.
  useEffect(() => {
    const videoId = searchParams.get('criar')
    if (!videoId) return
    setComposer({ videoId })
    router.replace('/publicacoes')
  }, [searchParams, router])

  const clients = useMemo(() => {
    const map = new Map<string, string>()
    for (const p of posts.data ?? []) if (p.client) map.set(p.client.id, p.client.name)
    return [...map.entries()].sort((a, b) => a[1].localeCompare(b[1]))
  }, [posts.data])

  const visible = useMemo(
    () =>
      (posts.data ?? [])
        .filter((p) => !clientFilter || p.client?.id === clientFilter)
        .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt)),
    [posts.data, clientFilter],
  )
  const byDay = useMemo(() => {
    const map = new Map<string, ScheduledPost[]>()
    for (const p of visible) {
      const key = dateKey(new Date(p.scheduledAt))
      map.set(key, [...(map.get(key) ?? []), p])
    }
    return map
  }, [visible])

  const selected = (posts.data ?? []).find((p) => p.id === selectedId) ?? null

  function upsert(saved: ScheduledPost) {
    posts.setData((prev) => {
      const list = prev ?? []
      return list.some((p) => p.id === saved.id) ? list.map((p) => (p.id === saved.id ? saved : p)) : [...list, saved]
    })
  }

  function shift(delta: number) {
    setAnchor((prev) =>
      view === 'week' ? addDays(prev, 7 * delta) : new Date(prev.getFullYear(), prev.getMonth() + delta, 1),
    )
  }

  const periodLabel = useMemo(() => {
    if (view === 'month') {
      return anchor.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).replace(/^\w/, (c) => c.toUpperCase())
    }
    if (view === 'week') {
      const s = range.days[0]
      const e = range.days[6]
      const sameMonth = s.getMonth() === e.getMonth()
      const left = s.toLocaleDateString('pt-BR', sameMonth ? { day: 'numeric' } : { day: 'numeric', month: 'short' })
      const right = e.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
      return `${left} – ${right}`
    }
    return ''
  }, [view, anchor, range.days])

  const today = dateKey(new Date())
  const connected = meta.data?.connected ?? false

  return (
    <div className="px-4 py-6 sm:px-6 lg:py-10">
      <PageHeader
        eyebrow="Instagram e Facebook"
        title="Publicações"
        description="Agende os vídeos aprovados e o Check publica sozinho no horário."
        actions={
          allowed && (
            <button
              type="button"
              onClick={() => setComposer({})}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 font-display text-base text-primary-foreground hover:opacity-90"
            >
              <Plus className="size-4" /> Criar publicação
            </button>
          )
        }
      />

      {plan.loading ? (
        <div className="mt-10 grid place-items-center">
          <LoadingState />
        </div>
      ) : !allowed ? (
        <EmptyState
          className="mt-8"
          icon={<Sparkles className="size-8" />}
          title="Publicação nas redes faz parte dos planos Pro e Agência"
          description="Agende os vídeos aprovados no Instagram e no Facebook dos clientes, sem sair do Check."
          action={
            isOwner && (
              <Link
                href="/planos"
                className="inline-flex min-h-10 items-center rounded-xl bg-primary px-4 font-display text-primary-foreground hover:opacity-90"
              >
                Ver planos
              </Link>
            )
          }
        />
      ) : (
        <>
          {meta.data && !connected && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
              <span className="flex items-center gap-3">
                <span className="relative size-8">
                  <PlatformIcon platform="instagram" className="absolute left-0 top-0 size-5" />
                  <PlatformIcon platform="facebook" className="absolute bottom-0 right-0 size-5" />
                </span>
                <span className="text-sm text-foreground">
                  {isOwner
                    ? 'Conecte o Facebook da agência para publicar nas Páginas e Instagram dos clientes.'
                    : 'A agência ainda não conectou Instagram e Facebook. Peça ao dono da conta.'}
                </span>
              </span>
              {isOwner && (
                <Link
                  href="/configuracoes/integracoes"
                  className="inline-flex min-h-10 items-center rounded-xl border border-border bg-card px-4 text-sm font-medium text-foreground hover:bg-secondary"
                >
                  Conectar
                </Link>
              )}
            </div>
          )}

          {/* ----------------------------- barra ----------------------------- */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1">
              {view !== 'list' && (
                <>
                  <button
                    type="button"
                    onClick={() => setAnchor(new Date())}
                    className="mr-1 inline-flex min-h-10 items-center rounded-xl border border-border bg-card px-4 text-sm font-medium text-foreground hover:bg-secondary"
                  >
                    Hoje
                  </button>
                  <button
                    type="button"
                    onClick={() => shift(-1)}
                    aria-label="Anterior"
                    className="grid size-10 place-items-center rounded-xl text-foreground hover:bg-secondary"
                  >
                    <ChevronLeft className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => shift(1)}
                    aria-label="Próximo"
                    className="grid size-10 place-items-center rounded-xl text-foreground hover:bg-secondary"
                  >
                    <ChevronRight className="size-4" />
                  </button>
                  <h2 className="ml-2 font-display text-xl text-foreground">{periodLabel}</h2>
                </>
              )}
              {view === 'list' && (
                <div className="flex gap-1 rounded-xl bg-secondary p-1">
                  {(
                    [
                      ['scheduled', 'Agendadas'],
                      ['published', 'Publicadas'],
                      ['problems', 'Com problema'],
                    ] as [ListTab, string][]
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setListTab(key)}
                      className={cn(
                        'min-h-8 rounded-lg px-3 text-sm font-medium transition-colors',
                        listTab === key ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {clients.length > 1 && (
                <select
                  value={clientFilter}
                  onChange={(e) => setClientFilter(e.target.value)}
                  aria-label="Filtrar por cliente"
                  className="min-h-10 rounded-xl border border-border bg-card px-3 text-sm text-foreground outline-none"
                >
                  <option value="">Todos os clientes</option>
                  {clients.map(([id, name]) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
                </select>
              )}
              <div className="flex gap-1 rounded-xl bg-secondary p-1">
                {(
                  [
                    ['week', 'Semana', CalendarDays],
                    ['month', 'Mês', CalendarDays],
                    ['list', 'Lista', List],
                  ] as [View, string, typeof List][]
                ).map(([key, label, Icon]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setView(key)}
                    aria-pressed={view === key}
                    className={cn(
                      'inline-flex min-h-8 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors',
                      view === key ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <Icon className="size-3.5" />
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ---------------------------- conteúdo --------------------------- */}
          {posts.loading && !posts.data ? (
            <div className="mt-10 grid place-items-center">
              <LoadingState label="Carregando publicações…" />
            </div>
          ) : posts.error ? (
            <div className="mt-10">
              <ErrorState message={posts.error} onRetry={posts.refetch} />
            </div>
          ) : view === 'week' ? (
            <FadeIn className="mt-4 overflow-x-auto rounded-2xl border border-border bg-card">
              <div className="grid min-w-[880px] grid-cols-7">
                {range.days.map((d) => {
                  const key = dateKey(d)
                  const list = byDay.get(key) ?? []
                  const isToday = key === today
                  const past = key < today
                  return (
                    <div key={key} className="flex min-h-[420px] flex-col border-r border-border last:border-r-0">
                      <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
                        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                          {WEEKDAYS[d.getDay()]}
                        </span>
                        <span
                          className={cn(
                            'grid size-7 place-items-center rounded-lg text-sm font-semibold',
                            isToday ? 'bg-primary text-primary-foreground' : 'text-foreground',
                          )}
                        >
                          {d.getDate()}
                        </span>
                      </div>
                      <div className="group flex flex-1 flex-col gap-2 p-2">
                        {list.map((p) => (
                          <WeekCard key={p.id} post={p} onOpen={() => setSelectedId(p.id)} />
                        ))}
                        {!past && (
                          <button
                            type="button"
                            onClick={() => setComposer({})}
                            className="mt-auto hidden min-h-9 items-center justify-center gap-1 rounded-lg border border-dashed border-border text-xs font-medium text-muted-foreground hover:text-foreground group-hover:flex"
                          >
                            <Plus className="size-3.5" /> Criar
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </FadeIn>
          ) : view === 'month' ? (
            <FadeIn className="mt-4 overflow-x-auto rounded-2xl border border-border bg-card">
              <div className="min-w-[760px]">
                <div className="grid grid-cols-7 border-b border-border">
                  {WEEKDAYS.map((w) => (
                    <div
                      key={w}
                      className="px-2 py-3 text-center text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground"
                    >
                      {w}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-7">
                  {range.days.map((d) => {
                    const key = dateKey(d)
                    const list = byDay.get(key) ?? []
                    const inMonth = d.getMonth() === anchor.getMonth()
                    return (
                      <div
                        key={key}
                        className={cn(
                          'flex min-h-[116px] flex-col gap-1 border-b border-r border-border p-1.5 [&:nth-child(7n)]:border-r-0',
                          !inMonth && 'bg-background/60',
                        )}
                      >
                        <span
                          className={cn(
                            'grid size-7 place-items-center rounded-lg text-xs font-semibold',
                            key === today ? 'bg-primary text-primary-foreground' : inMonth ? 'text-foreground' : 'text-muted-foreground',
                          )}
                        >
                          {d.getDate()}
                        </span>
                        {list.slice(0, 3).map((p) => (
                          <MonthChip key={p.id} post={p} onOpen={() => setSelectedId(p.id)} />
                        ))}
                        {list.length > 3 && (
                          <button
                            type="button"
                            onClick={() => {
                              setAnchor(d)
                              setView('week')
                            }}
                            className="px-1 text-left text-[11px] font-medium text-muted-foreground hover:text-foreground"
                          >
                            +{list.length - 3} mais
                          </button>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            </FadeIn>
          ) : (
            <ListView posts={visible} tab={listTab} onOpen={(p) => setSelectedId(p.id)} onCreate={() => setComposer({})} />
          )}
        </>
      )}

      <AnimatePresence>
        {selected && (
          <PostDrawer
            key={selected.id}
            post={selected}
            onClose={() => setSelectedId(null)}
            onChanged={upsert}
            onEdit={() => setComposer({ editing: selected })}
          />
        )}
        {composer && (
          <SocialPostComposer
            initialVideoId={composer.videoId}
            editing={composer.editing}
            onClose={() => setComposer(null)}
            onSaved={(saved) => {
              upsert(saved)
              setComposer(null)
              if (!composer.editing) {
                setAnchor(new Date(saved.scheduledAt))
                if (view === 'list') setListTab('scheduled')
              }
            }}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

/* -------------------------------------------------------------------------- */

function PlatformIcons({ post, className }: { post: ScheduledPost; className?: string }) {
  return (
    <span className={cn('flex items-center gap-1', className)}>
      {platformsOf(post).map((pl) => (
        <PlatformIcon key={pl} platform={pl} className="size-3.5" />
      ))}
    </span>
  )
}

function WeekCard({ post, onOpen }: { post: ScheduledPost; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={cn(
        'flex flex-col overflow-hidden rounded-xl border border-border bg-background text-left transition-shadow hover:shadow-md',
        post.status === 'cancelado' && 'opacity-50',
      )}
    >
      <div className="flex items-center gap-1.5 px-2 py-1.5">
        <span className={cn('size-2 rounded-full', STATUS_STYLE[post.status].dot)} aria-hidden="true" />
        <span className="text-xs font-semibold text-foreground">{timeLabel(post.scheduledAt)}</span>
        <PlatformIcons post={post} className="ml-auto" />
      </div>
      <Poster url={post.video.posterUrl} className="aspect-[4/5] w-full" />
      <div className="px-2 py-1.5">
        <p className="line-clamp-2 text-[11px] leading-snug text-foreground">{post.caption || post.video.title}</p>
        {post.client && <p className="mt-0.5 truncate text-[10px] text-muted-foreground">{post.client.name}</p>}
      </div>
    </button>
  )
}

function MonthChip({ post, onOpen }: { post: ScheduledPost; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      title={post.caption || post.video.title}
      className={cn(
        'flex items-center gap-1.5 rounded-lg bg-secondary p-1 text-left hover:bg-secondary/70',
        post.status === 'cancelado' && 'opacity-50',
      )}
    >
      <Poster url={post.video.posterUrl} className="size-7 rounded-md" />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1">
          <span className={cn('size-1.5 rounded-full', STATUS_STYLE[post.status].dot)} aria-hidden="true" />
          <span className="text-[11px] font-semibold text-foreground">{timeLabel(post.scheduledAt)}</span>
        </span>
        <PlatformIcons post={post} />
      </span>
    </button>
  )
}

const LIST_FILTER: Record<ListTab, SocialPostStatus[]> = {
  scheduled: ['agendado', 'publicando'],
  published: ['publicado', 'parcial'],
  problems: ['erro', 'parcial'],
}

function ListView({
  posts,
  tab,
  onOpen,
  onCreate,
}: {
  posts: ScheduledPost[]
  tab: ListTab
  onOpen: (p: ScheduledPost) => void
  onCreate: () => void
}) {
  const list = posts.filter((p) => LIST_FILTER[tab].includes(p.status))
  if (tab === 'published') list.reverse()
  if (list.length === 0) {
    return (
      <EmptyState
        className="mt-4"
        title={
          tab === 'scheduled' ? 'Nada agendado' : tab === 'published' ? 'Nada publicado ainda' : 'Nenhum problema'
        }
        description={tab === 'scheduled' ? 'Crie uma publicação a partir de um vídeo aprovado.' : undefined}
        action={
          tab === 'scheduled' && (
            <button
              type="button"
              onClick={onCreate}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-primary px-4 font-display text-primary-foreground hover:opacity-90"
            >
              <Plus className="size-4" /> Criar publicação
            </button>
          )
        }
      />
    )
  }
  return (
    <FadeIn className="mt-4 overflow-hidden rounded-2xl border border-border bg-card">
      <ul className="divide-y divide-border">
        {list.map((p) => (
          <li key={p.id}>
            <button type="button" onClick={() => onOpen(p)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-secondary/50">
              <Poster url={p.video.posterUrl} className="h-16 w-12 rounded-lg" />
              <span className="min-w-0 flex-1">
                <span className="line-clamp-1 text-sm font-medium text-foreground">{p.caption || p.video.title}</span>
                <span className="mt-1 flex flex-wrap items-center gap-1.5">
                  {p.targets
                    .filter((t) => t.status !== 'cancelado')
                    .map((t) => (
                      <span key={t.id} className="inline-flex items-center gap-1 rounded-full bg-secondary py-0.5 pl-0.5 pr-2">
                        <ProfileAvatar profile={t.profile} size="sm" />
                        <span className="text-[11px] text-foreground">{FORMAT_LABEL[t.format]}</span>
                      </span>
                    ))}
                  {p.client && <span className="text-xs text-muted-foreground">· {p.client.name}</span>}
                </span>
              </span>
              <span className="hidden shrink-0 text-right sm:block">
                <span className="block text-sm font-medium text-foreground">
                  {new Date(p.scheduledAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
                </span>
                <span className="block text-xs text-muted-foreground">{timeLabel(p.scheduledAt)}</span>
              </span>
              <StatusPill status={p.status} className="shrink-0" />
            </button>
          </li>
        ))}
      </ul>
    </FadeIn>
  )
}

/** Detalhe da publicação (painel lateral, como no Planejador da Meta). */
function PostDrawer({
  post,
  onClose,
  onChanged,
  onEdit,
}: {
  post: ScheduledPost
  onClose: () => void
  onChanged: (p: ScheduledPost) => void
  onEdit: () => void
}) {
  const [busy, setBusy] = useState<string | null>(null)
  const [confirmCancel, setConfirmCancel] = useState(false)
  const pending = post.targets.some((t) => t.status === 'agendado')
  const editable = pending && !post.targets.some((t) => t.status === 'publicando')

  async function run(key: string, action: () => Promise<ScheduledPost>, ok: string) {
    setBusy(key)
    try {
      onChanged(await action())
      toast.success(ok)
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Não foi possível concluir.')
    } finally {
      setBusy(null)
      setConfirmCancel(false)
    }
  }

  const when = new Date(post.scheduledAt).toLocaleString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <motion.div
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />
      <motion.aside
        role="dialog"
        aria-label="Detalhes da publicação"
        className="relative flex h-full w-full max-w-md flex-col border-l border-border bg-card"
        initial={{ x: 40, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 40, opacity: 0 }}
        transition={{ duration: 0.18 }}
      >
        <header className="flex items-center justify-between border-b border-border px-5 py-3.5">
          <h2 className="text-base font-semibold text-foreground">Detalhes da publicação</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <X className="size-5" />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          <div className="flex gap-4">
            <Poster url={post.video.posterUrl} className="h-36 w-24 rounded-xl" />
            <div className="min-w-0">
              <StatusPill status={post.status} />
              <p className="mt-2 text-sm font-semibold text-foreground first-letter:uppercase">{when}</p>
              <p className="mt-1 truncate text-xs text-muted-foreground">{post.video.title}</p>
              {post.client && <p className="truncate text-xs text-muted-foreground">{post.client.name}</p>}
              {post.createdBy && <p className="mt-2 text-xs text-muted-foreground">Agendado por {post.createdBy.name}</p>}
            </div>
          </div>

          {post.caption && (
            <p className="mt-5 whitespace-pre-line break-words rounded-xl bg-secondary/60 p-3 text-sm text-foreground">
              {post.caption}
            </p>
          )}

          <h3 className="mt-6 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">Onde</h3>
          <ul className="mt-2 flex flex-col gap-2">
            {post.targets.map((t) => (
              <li key={t.id} className="rounded-xl border border-border p-3">
                <div className="flex items-center gap-2.5">
                  <ProfileAvatar profile={t.profile} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-foreground">
                      {t.profile.username ? `@${t.profile.username}` : t.profile.name}
                    </span>
                    <span className="block text-xs text-muted-foreground">{FORMAT_LABEL[t.format]}</span>
                  </span>
                  <StatusPill status={t.status} />
                </div>
                {t.status === 'erro' && t.error && (
                  <p className="mt-2 flex gap-1.5 rounded-lg bg-danger-soft p-2 text-xs text-danger-ink">
                    <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
                    {t.error}
                  </p>
                )}
                {(t.permalink || t.status === 'erro') && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {t.permalink && (
                      <a
                        href={t.permalink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-8 items-center gap-1.5 rounded-lg bg-secondary px-3 text-xs font-medium text-foreground hover:bg-secondary/70"
                      >
                        <ExternalLink className="size-3.5" /> Ver publicação
                      </a>
                    )}
                    {t.status === 'erro' && (
                      <button
                        type="button"
                        disabled={busy !== null}
                        onClick={() => run(t.id, () => socialPostService.retry(post.id, t.id), 'Tentando publicar de novo')}
                        className="inline-flex min-h-8 items-center gap-1.5 rounded-lg bg-secondary px-3 text-xs font-medium text-foreground hover:bg-secondary/70 disabled:opacity-50"
                      >
                        {busy === t.id ? <Loader2 className="size-3.5 animate-spin" /> : <RotateCcw className="size-3.5" />}
                        Tentar de novo
                      </button>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>

        {pending && (
          <footer className="flex items-center justify-end gap-2 border-t border-border px-5 py-3">
            {confirmCancel ? (
              <>
                <span className="mr-auto text-sm text-foreground">Cancelar o que ainda não saiu?</span>
                <button
                  type="button"
                  onClick={() => setConfirmCancel(false)}
                  className="inline-flex min-h-10 items-center rounded-xl px-3 text-sm font-medium text-foreground hover:bg-secondary"
                >
                  Não
                </button>
                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={() => run('cancel', () => socialPostService.cancel(post.id), 'Agendamento cancelado')}
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-danger px-4 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
                >
                  {busy === 'cancel' && <Loader2 className="size-4 animate-spin" />}
                  Sim, cancelar
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setConfirmCancel(true)}
                  className="mr-auto inline-flex min-h-10 items-center rounded-xl px-3 text-sm font-medium text-danger-ink hover:bg-danger-soft"
                >
                  Cancelar agendamento
                </button>
                {editable && (
                  <button
                    type="button"
                    onClick={onEdit}
                    className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-medium text-foreground hover:bg-secondary"
                  >
                    <Pencil className="size-4" /> Editar
                  </button>
                )}
              </>
            )}
          </footer>
        )}
      </motion.aside>
    </div>
  )
}
