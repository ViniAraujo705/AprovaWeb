'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import {
  Bookmark,
  Check,
  ChevronDown,
  Clock,
  Film,
  Globe,
  Heart,
  Loader2,
  MessageCircle,
  MoreHorizontal,
  Music2,
  Search,
  Send,
  Share2,
  ThumbsUp,
  X,
} from 'lucide-react'
import { metaService, projectService, socialPostService, videoService } from '@/lib/services'
import type { MetaStatus, Project, ScheduledPost, SocialFormat, SocialProfile, Video } from '@/lib/types'
import { useQuery } from '@/lib/use-query'
import { ApiError } from '@/lib/api'
import { toast } from '@/lib/toast'
import { cn } from '@/lib/utils'
import { motion } from '@/components/motion'
import {
  FORMAT_HINT,
  FORMAT_LABEL,
  FORMATS_BY_PLATFORM,
  ProfileAvatar,
  platformOf,
} from '@/components/social-ui'

const CAPTION_MAX = 2200

/** Prévias disponíveis, na ordem do seletor (como no Business Suite). */
const PREVIEW_LABEL: Record<SocialFormat, string> = {
  ig_feed: 'Feed do Instagram',
  ig_reels: 'Reels do Instagram',
  ig_story: 'Story do Instagram',
  fb_video: 'Feed do Facebook',
  fb_reel: 'Reels do Facebook',
}
const PREVIEW_ORDER: SocialFormat[] = ['fb_video', 'fb_reel', 'ig_feed', 'ig_reels', 'ig_story']

function pad(n: number) {
  return String(n).padStart(2, '0')
}
function toDateInput(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
function toTimeInput(d: Date) {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}
/** Próximo horário "redondo" com folga: agora + 30min, arredondado pra meia hora. */
function defaultWhen(): Date {
  const d = new Date(Date.now() + 30 * 60_000)
  d.setSeconds(0, 0)
  d.setMinutes(d.getMinutes() < 30 ? 30 : 60)
  return d
}
function at(daysFromToday: number, hour: number): Date {
  const d = new Date()
  d.setDate(d.getDate() + daysFromToday)
  d.setHours(hour, 0, 0, 0)
  return d
}

type Selection = Record<string, SocialFormat[]>

export interface ComposerProps {
  /** Vídeo já escolhido (ex.: veio do Kanban). */
  initialVideoId?: string | null
  /** Edição de uma publicação agendada: só legenda e horário mudam. */
  editing?: ScheduledPost | null
  onClose: () => void
  onSaved: (post: ScheduledPost) => void
}

/**
 * "Criar publicação" no estilo do Meta Business Suite: à esquerda Publicar
 * em → Mídia → Texto → Agendamento; à direita a prévia por rede; no rodapé
 * o botão muda entre "Publicar agora" e "Agendar".
 */
export function SocialPostComposer({ initialVideoId, editing, onClose, onSaved }: ComposerProps) {
  const isEdit = Boolean(editing)
  const meta = useQuery<MetaStatus>((signal) => metaService.getStatus(signal), [])
  const videos = useQuery<Video[]>((signal) => videoService.list(undefined, signal), [])
  const projects = useQuery<Project[]>((signal) => projectService.list(undefined, signal), [])

  const [videoId, setVideoId] = useState<string | null>(editing?.video.id ?? initialVideoId ?? null)
  const [pickingVideo, setPickingVideo] = useState(false)
  const [selection, setSelection] = useState<Selection>(() => {
    if (!editing) return {}
    const sel: Selection = {}
    for (const t of editing.targets) {
      if (t.status === 'cancelado') continue
      sel[t.profile.id] = [...(sel[t.profile.id] ?? []), t.format]
    }
    return sel
  })
  const [caption, setCaption] = useState(editing?.caption ?? '')
  const initialWhen = editing ? new Date(editing.scheduledAt) : defaultWhen()
  const [scheduleOn, setScheduleOn] = useState(true)
  const [date, setDate] = useState(toDateInput(initialWhen))
  const [time, setTime] = useState(toTimeInput(initialWhen))
  const [previewFormat, setPreviewFormat] = useState<SocialFormat | null>(null)
  const [saving, setSaving] = useState(false)

  const profiles = useMemo(() => (meta.data?.profiles ?? []).filter((p) => p.active), [meta.data])
  const approvedVideos = useMemo(
    () =>
      (videos.data ?? []).filter(
        (v) => v.status === 'aprovado' && v.latestVersionId === v.id && !v.fileRemovedAt && v.originalUrl,
      ),
    [videos.data],
  )
  const video = useMemo(() => (videos.data ?? []).find((v) => v.id === videoId) ?? null, [videos.data, videoId])
  const clientId = useMemo(
    () => (projects.data ?? []).find((p) => p.id === video?.projectId)?.clientId ?? null,
    [projects.data, video],
  )

  // Ao escolher o vídeo, já marca os perfis do cliente dele (como a Página
  // padrão no Business Suite): Instagram no feed, Facebook como vídeo.
  const preselectedFor = useRef<string | null>(null)
  useEffect(() => {
    if (isEdit || !video || !meta.data || !projects.data) return
    if (preselectedFor.current === video.id) return
    preselectedFor.current = video.id
    const own = profiles.filter((p) => clientId && p.client?.id === clientId)
    if (own.length === 0) return
    setSelection(Object.fromEntries(own.map((p) => [p.id, [FORMATS_BY_PLATFORM[p.platform][0]]])))
  }, [isEdit, video, meta.data, projects.data, profiles, clientId])

  const targets = useMemo(
    () => Object.entries(selection).flatMap(([profileId, formats]) => formats.map((format) => ({ profileId, format }))),
    [selection],
  )
  const selectedFormats = useMemo(() => new Set(targets.map((t) => t.format)), [targets])
  const previewOptions = PREVIEW_ORDER.filter((f) => selectedFormats.has(f))
  const activePreview = previewFormat && selectedFormats.has(previewFormat) ? previewFormat : previewOptions[0] ?? null
  const previewProfile =
    profiles.find((p) => activePreview && selection[p.id]?.includes(activePreview)) ??
    (editing?.targets.find((t) => t.format === activePreview)?.profile as SocialProfile | undefined) ??
    null

  const when = new Date(`${date}T${time}`)
  const whenInvalid = scheduleOn && (Number.isNaN(when.getTime()) || when.getTime() < Date.now() - 60_000)
  const onlyStories = targets.length > 0 && targets.every((t) => t.format === 'ig_story')

  function toggleProfile(profile: SocialProfile) {
    setSelection((prev) => {
      const next = { ...prev }
      if (next[profile.id]) delete next[profile.id]
      else next[profile.id] = [FORMATS_BY_PLATFORM[profile.platform][0]]
      return next
    })
  }
  function toggleFormat(profileId: string, format: SocialFormat) {
    setSelection((prev) => {
      const current = prev[profileId] ?? []
      const formats = current.includes(format) ? current.filter((f) => f !== format) : [...current, format]
      const next = { ...prev }
      if (formats.length === 0) delete next[profileId]
      else next[profileId] = formats
      return next
    })
  }

  async function submit() {
    if (saving) return
    setSaving(true)
    try {
      let saved: ScheduledPost
      if (editing) {
        saved = await socialPostService.update(editing.id, {
          caption,
          scheduledAt: when.toISOString(),
        })
        toast.success('Publicação atualizada')
      } else {
        if (!videoId) return
        saved = await socialPostService.create({
          videoId,
          caption,
          scheduledAt: scheduleOn ? when.toISOString() : null,
          targets,
        })
        toast.success(
          scheduleOn ? 'Publicação agendada' : 'Publicando agora',
          scheduleOn
            ? when.toLocaleString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', hour: '2-digit', minute: '2-digit' })
            : 'Você recebe uma notificação quando sair.',
        )
      }
      onSaved(saved)
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Não foi possível salvar a publicação.')
    } finally {
      setSaving(false)
    }
  }

  const canSubmit =
    !saving &&
    !whenInvalid &&
    caption.length <= CAPTION_MAX &&
    (isEdit || (Boolean(videoId) && targets.length > 0))

  const loading = meta.loading || videos.loading
  const notConnected = !loading && meta.data && !meta.data.connected

  return (
    <div className="fixed inset-0 z-50 flex items-stretch justify-center sm:items-center sm:p-4">
      <motion.div
        className="absolute inset-0 bg-black/70"
        onClick={onClose}
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={isEdit ? 'Editar publicação' : 'Criar publicação'}
        className="relative flex h-full w-full max-w-6xl flex-col overflow-hidden bg-card sm:h-[92vh] sm:rounded-2xl sm:border sm:border-border"
        initial={{ y: 12, opacity: 0.6 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 12, opacity: 0 }}
        transition={{ duration: 0.18 }}
      >
        <header className="flex items-center justify-between border-b border-border px-5 py-3.5">
          <h2 className="font-display text-xl text-foreground">{isEdit ? 'Editar publicação' : 'Criar publicação'}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <X className="size-5" />
          </button>
        </header>

        <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_420px]">
          {/* --------------------------- formulário --------------------------- */}
          <div className="min-h-0 overflow-y-auto bg-background/60 p-4 sm:p-5">
            {loading ? (
              <div className="grid h-full place-items-center">
                <Loader2 className="size-6 animate-spin text-muted-foreground" />
              </div>
            ) : notConnected ? (
              <Section title="Publicar em">
                <p className="text-sm text-muted-foreground">
                  Nenhum Instagram ou Facebook conectado ainda.{' '}
                  <Link href="/configuracoes/integracoes" className="font-medium text-primary-ink hover:underline">
                    Conectar em Integrações
                  </Link>
                </p>
              </Section>
            ) : (
              <div className="flex flex-col gap-3">
                <Section title="Publicar em">
                  {isEdit ? (
                    <LockedTargets post={editing!} />
                  ) : (
                    <>
                      <ProfilePicker
                        profiles={profiles}
                        clientId={clientId}
                        selection={selection}
                        onToggle={toggleProfile}
                      />
                      {Object.keys(selection).length > 0 && (
                        <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4">
                          <p className="text-xs font-semibold text-muted-foreground">Posicionamento</p>
                          {profiles
                            .filter((p) => selection[p.id])
                            .map((p) => (
                              <div key={p.id} className="flex flex-wrap items-center gap-2">
                                <span className="flex min-w-0 basis-44 items-center gap-2">
                                  <ProfileAvatar profile={p} size="sm" />
                                  <span className="truncate text-sm font-medium text-foreground">
                                    {p.username ? `@${p.username}` : p.name}
                                  </span>
                                </span>
                                <span className="flex flex-wrap gap-1.5">
                                  {FORMATS_BY_PLATFORM[p.platform].map((f) => {
                                    const on = selection[p.id]?.includes(f) ?? false
                                    return (
                                      <button
                                        key={f}
                                        type="button"
                                        title={FORMAT_HINT[f]}
                                        aria-pressed={on}
                                        onClick={() => toggleFormat(p.id, f)}
                                        className={cn(
                                          'inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors',
                                          on
                                            ? 'border-foreground bg-foreground text-background'
                                            : 'border-border bg-card text-muted-foreground hover:text-foreground',
                                        )}
                                      >
                                        {on && <Check className="size-3" />}
                                        {FORMAT_LABEL[f]}
                                      </button>
                                    )
                                  })}
                                </span>
                              </div>
                            ))}
                        </div>
                      )}
                    </>
                  )}
                </Section>

                <Section title="Mídia">
                  {pickingVideo && !isEdit ? (
                    <VideoPicker
                      videos={approvedVideos}
                      selectedId={videoId}
                      onPick={(id) => {
                        setVideoId(id)
                        setPickingVideo(false)
                      }}
                      onCancel={() => setPickingVideo(false)}
                    />
                  ) : video || editing ? (
                    <div className="flex items-center gap-3">
                      <Poster url={video?.posterUrl ?? editing?.video.posterUrl ?? null} className="h-20 w-14 rounded-lg" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {video?.title ?? editing?.video.title}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {video?.clientName ?? editing?.client?.name ?? ''}
                          {video?.duration ? ` · ${formatDuration(video.duration)}` : ''}
                        </p>
                        <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-success-ink">
                          <Check className="size-3" /> Aprovado pelo cliente
                        </p>
                      </div>
                      {!isEdit && (
                        <button
                          type="button"
                          onClick={() => setPickingVideo(true)}
                          className="inline-flex min-h-9 items-center rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground hover:bg-secondary"
                        >
                          Trocar
                        </button>
                      )}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPickingVideo(true)}
                      className="flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed border-border px-4 py-8 text-sm text-muted-foreground transition-colors hover:border-primary-ink/50 hover:text-foreground"
                    >
                      <Film className="size-6" />
                      <span className="font-medium">Adicionar vídeo aprovado</span>
                    </button>
                  )}
                </Section>

                <Section title="Detalhes da publicação">
                  <label htmlFor="social-caption" className="text-sm font-medium text-foreground">
                    Texto
                  </label>
                  <textarea
                    id="social-caption"
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    rows={6}
                    placeholder="Escreva a legenda… use #hashtags e @menções"
                    className="mt-1.5 w-full resize-y rounded-xl border border-border bg-card px-3 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary-ink"
                  />
                  <div className="mt-1 flex items-center justify-between gap-2 text-xs">
                    <span className="text-muted-foreground">
                      {selectedFormats.has('ig_story') && (onlyStories ? 'Stories não levam legenda.' : 'O Story sai sem a legenda.')}
                    </span>
                    <span className={cn('tabular-nums', caption.length > CAPTION_MAX ? 'text-danger-ink' : 'text-muted-foreground')}>
                      {caption.length}/{CAPTION_MAX}
                    </span>
                  </div>
                </Section>

                <Section
                  title="Opções de agendamento"
                  aside={
                    !isEdit && (
                      <Switch checked={scheduleOn} onChange={setScheduleOn} label="Definir data e hora" />
                    )
                  }
                >
                  {scheduleOn ? (
                    <>
                      <p className="text-sm text-muted-foreground">
                        Escolha quando a publicação vai ao ar. O Check publica sozinho no horário.
                      </p>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <input
                          type="date"
                          value={date}
                          min={toDateInput(new Date())}
                          onChange={(e) => setDate(e.target.value)}
                          className="min-h-10 rounded-xl border border-border bg-card px-3 text-sm text-foreground outline-none focus:border-primary-ink"
                        />
                        <input
                          type="time"
                          value={time}
                          onChange={(e) => setTime(e.target.value)}
                          className="min-h-10 rounded-xl border border-border bg-card px-3 text-sm text-foreground outline-none focus:border-primary-ink"
                        />
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="size-3.5" /> horário local
                        </span>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {[
                          { label: 'Hoje, 18:00', d: at(0, 18) },
                          { label: 'Amanhã, 12:00', d: at(1, 12) },
                          { label: 'Amanhã, 18:00', d: at(1, 18) },
                        ]
                          .filter((s) => s.d.getTime() > Date.now())
                          .map((s) => (
                            <button
                              key={s.label}
                              type="button"
                              onClick={() => {
                                setDate(toDateInput(s.d))
                                setTime(toTimeInput(s.d))
                              }}
                              className="inline-flex min-h-8 items-center rounded-full bg-secondary px-3 text-xs font-medium text-foreground hover:bg-secondary/70"
                            >
                              {s.label}
                            </button>
                          ))}
                      </div>
                      {whenInvalid && <p className="mt-2 text-xs text-danger-ink">Escolha um horário no futuro.</p>}
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground">A publicação vai ao ar assim que você clicar em Publicar.</p>
                  )}
                </Section>
              </div>
            )}
          </div>

          {/* ------------------------------ prévia ----------------------------- */}
          <aside className="hidden min-h-0 flex-col border-l border-border bg-secondary/40 lg:flex">
            <div className="flex items-center justify-between gap-2 px-5 py-3.5">
              <p className="text-sm font-semibold text-foreground">Prévia da publicação</p>
              {previewOptions.length > 0 && (
                <div className="relative">
                  <select
                    value={activePreview ?? ''}
                    onChange={(e) => setPreviewFormat(e.target.value as SocialFormat)}
                    aria-label="Escolher prévia"
                    className="min-h-9 appearance-none rounded-lg border border-border bg-card py-1 pl-3 pr-8 text-xs font-medium text-foreground outline-none"
                  >
                    {previewOptions.map((f) => (
                      <option key={f} value={f}>
                        {PREVIEW_LABEL[f]}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                </div>
              )}
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6">
              {activePreview ? (
                <PostPreview
                  format={activePreview}
                  profile={previewProfile}
                  caption={caption}
                  videoUrl={video?.url ?? null}
                  posterUrl={video?.posterUrl ?? editing?.video.posterUrl ?? null}
                />
              ) : (
                <div className="grid h-full place-items-center px-6 text-center text-sm text-muted-foreground">
                  Escolha onde publicar para ver como o post vai aparecer.
                </div>
              )}
            </div>
          </aside>
        </div>

        <footer className="flex items-center justify-end gap-2 border-t border-border px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-10 items-center rounded-xl px-4 text-sm font-medium text-foreground hover:bg-secondary"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={!canSubmit}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-primary px-5 font-display text-base text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving && <Loader2 className="size-4 animate-spin" />}
            {isEdit ? 'Salvar' : scheduleOn ? 'Agendar' : 'Publicar agora'}
          </button>
        </footer>
      </motion.div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */

function Section({ title, aside, children }: { title: string; aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="text-base font-semibold text-foreground">{title}</h3>
        {aside}
      </div>
      {children}
    </section>
  )
}

function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-muted-foreground">
      {label}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative h-6 w-10 rounded-full transition-colors',
          checked ? 'bg-primary' : 'bg-secondary ring-1 ring-inset ring-border',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 size-5 rounded-full bg-white shadow transition-transform',
            checked ? 'translate-x-[18px]' : 'translate-x-0.5',
          )}
        />
      </button>
    </label>
  )
}

/** Perfis selecionados em chips + lista para marcar (os do cliente primeiro). */
function ProfilePicker({
  profiles,
  clientId,
  selection,
  onToggle,
}: {
  profiles: SocialProfile[]
  clientId: string | null
  selection: Selection
  onToggle: (p: SocialProfile) => void
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const selected = profiles.filter((p) => selection[p.id])
  const sorted = [...profiles].sort((a, b) => {
    const aOwn = clientId && a.client?.id === clientId ? 0 : 1
    const bOwn = clientId && b.client?.id === clientId ? 0 : 1
    return aOwn - bOwn || a.name.localeCompare(b.name)
  })
  const q = query.trim().toLowerCase()
  const filtered = q
    ? sorted.filter((p) =>
        [p.name, p.username ?? '', p.client?.name ?? ''].some((s) => s.toLowerCase().includes(q)),
      )
    : sorted

  if (profiles.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Nenhum perfil disponível.{' '}
        <Link href="/configuracoes/integracoes" className="font-medium text-primary-ink hover:underline">
          Atualizar perfis em Integrações
        </Link>
      </p>
    )
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex min-h-12 w-full flex-wrap items-center gap-1.5 rounded-xl border border-border bg-card px-2.5 py-2 text-left hover:border-primary-ink/50"
      >
        {selected.length === 0 ? (
          <span className="px-1 text-sm text-muted-foreground">Escolha os perfis</span>
        ) : (
          selected.map((p) => (
            <span key={p.id} className="inline-flex items-center gap-1.5 rounded-full bg-secondary py-0.5 pl-0.5 pr-2.5">
              <ProfileAvatar profile={p} size="sm" />
              <span className="max-w-[160px] truncate text-xs font-medium text-foreground">
                {p.username ? `@${p.username}` : p.name}
              </span>
            </span>
          ))
        )}
        <ChevronDown className={cn('ml-auto size-4 text-muted-foreground transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div className="mt-2 rounded-xl border border-border bg-card">
          {profiles.length > 6 && (
            <div className="flex items-center gap-2 border-b border-border px-3">
              <Search className="size-4 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar perfil ou cliente"
                className="min-h-10 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
              />
            </div>
          )}
          <ul className="max-h-64 overflow-y-auto py-1">
            {filtered.map((p) => {
              const on = Boolean(selection[p.id])
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => onToggle(p)}
                    className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-secondary"
                  >
                    <ProfileAvatar profile={p} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-foreground">{p.name}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {p.platform === 'instagram' ? `Instagram${p.username ? ` · @${p.username}` : ''}` : 'Página do Facebook'}
                        {p.client ? ` · ${p.client.name}` : ''}
                      </span>
                    </span>
                    <span
                      className={cn(
                        'grid size-5 place-items-center rounded-md border',
                        on ? 'border-foreground bg-foreground text-background' : 'border-border',
                      )}
                    >
                      {on && <Check className="size-3.5" />}
                    </span>
                  </button>
                </li>
              )
            })}
            {filtered.length === 0 && <li className="px-3 py-3 text-sm text-muted-foreground">Nada encontrado.</li>}
          </ul>
        </div>
      )}
    </div>
  )
}

function LockedTargets({ post }: { post: ScheduledPost }) {
  return (
    <div className="flex flex-col gap-2">
      {post.targets
        .filter((t) => t.status !== 'cancelado')
        .map((t) => (
          <div key={t.id} className="flex items-center gap-2">
            <ProfileAvatar profile={t.profile} size="sm" />
            <span className="truncate text-sm font-medium text-foreground">
              {t.profile.username ? `@${t.profile.username}` : t.profile.name}
            </span>
            <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              {FORMAT_LABEL[t.format]}
            </span>
          </div>
        ))}
      <p className="text-xs text-muted-foreground">Para mudar perfis ou formatos, cancele e crie de novo.</p>
    </div>
  )
}

function VideoPicker({
  videos,
  selectedId,
  onPick,
  onCancel,
}: {
  videos: Video[]
  selectedId: string | null
  onPick: (id: string) => void
  onCancel: () => void
}) {
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const list = q
    ? videos.filter((v) => v.title.toLowerCase().includes(q) || v.clientName.toLowerCase().includes(q))
    : videos
  return (
    <div>
      <div className="flex items-center gap-2">
        <div className="flex flex-1 items-center gap-2 rounded-xl border border-border bg-card px-3">
          <Search className="size-4 text-muted-foreground" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar vídeo aprovado ou cliente"
            className="min-h-10 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex min-h-10 items-center rounded-xl px-3 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
        >
          Fechar
        </button>
      </div>
      {list.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">
          {videos.length === 0 ? 'Nenhum vídeo aprovado ainda. Só dá para publicar o que o cliente aprovou.' : 'Nada encontrado.'}
        </p>
      ) : (
        <div className="mt-3 grid max-h-80 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-4">
          {list.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => onPick(v.id)}
              className={cn(
                'group flex flex-col gap-1 rounded-xl p-1 text-left transition-colors hover:bg-secondary',
                v.id === selectedId && 'bg-secondary ring-2 ring-primary-ink',
              )}
            >
              <Poster url={v.posterUrl} className="aspect-[9/16] w-full rounded-lg" />
              <span className="line-clamp-2 text-xs font-medium text-foreground">{v.title}</span>
              <span className="truncate text-[11px] text-muted-foreground">{v.clientName}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export function Poster({ url, className }: { url: string | null; className?: string }) {
  return url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} alt="" className={cn('shrink-0 bg-black object-cover', className)} />
  ) : (
    <span className={cn('grid shrink-0 place-items-center bg-deep text-white/60', className)}>
      <Film className="size-5" />
    </span>
  )
}

function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = Math.round(seconds % 60)
  return `${m}:${pad(s)}`
}

/* ------------------------------- prévias -------------------------------- */

function PreviewMedia({
  videoUrl,
  posterUrl,
  className,
}: {
  videoUrl: string | null
  posterUrl: string | null
  className?: string
}) {
  return videoUrl ? (
    // Prévia silenciosa em loop, como o feed mostra.
    // eslint-disable-next-line jsx-a11y/media-has-caption
    <video
      src={videoUrl}
      poster={posterUrl ?? undefined}
      muted
      loop
      autoPlay
      playsInline
      className={cn('bg-black object-cover', className)}
    />
  ) : (
    <Poster url={posterUrl} className={className} />
  )
}

function CaptionText({
  name,
  caption,
  tagClass = 'text-[#00376b] dark:text-[#e0f1ff]',
}: {
  name?: string
  caption: string
  tagClass?: string
}) {
  if (!caption.trim() && !name) return null
  return (
    <p className="line-clamp-3 whitespace-pre-line break-words text-[13px] leading-snug">
      {name && <span className="mr-1 font-semibold">{name}</span>}
      {caption.split(/(\s+)/).map((part, i) =>
        /^[#@]\w/.test(part) ? (
          <span key={i} className={tagClass}>
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </p>
  )
}

function PostPreview({
  format,
  profile,
  caption,
  videoUrl,
  posterUrl,
}: {
  format: SocialFormat
  profile: Pick<SocialProfile, 'platform' | 'name' | 'username' | 'photoUrl'> | null
  caption: string
  videoUrl: string | null
  posterUrl: string | null
}) {
  const platform = platformOf(format)
  const fallback = { platform, name: platform === 'instagram' ? 'seu_perfil' : 'Sua Página', username: null, photoUrl: null }
  const p = profile ?? fallback
  const handle = p.username ?? p.name

  if (format === 'ig_feed') {
    return (
      <div className="mx-auto w-full max-w-[340px] overflow-hidden rounded-xl border border-border bg-white text-black dark:bg-black dark:text-white">
        <div className="flex items-center gap-2 px-3 py-2.5">
          <ProfileAvatar profile={p} size="sm" />
          <span className="flex-1 truncate text-[13px] font-semibold">{handle}</span>
          <MoreHorizontal className="size-4" />
        </div>
        <PreviewMedia videoUrl={videoUrl} posterUrl={posterUrl} className="aspect-[4/5] w-full" />
        <div className="flex items-center gap-3.5 px-3 pt-2.5">
          <Heart className="size-5" />
          <MessageCircle className="size-5" />
          <Send className="size-5" />
          <Bookmark className="ml-auto size-5" />
        </div>
        <div className="px-3 pb-3 pt-2">
          <CaptionText name={handle} caption={caption} />
          <p className="mt-1 text-[11px] uppercase tracking-wide text-neutral-500">Agora</p>
        </div>
      </div>
    )
  }

  if (format === 'fb_video') {
    return (
      <div className="mx-auto w-full max-w-[360px] overflow-hidden rounded-xl border border-border bg-white text-[#050505] dark:bg-[#242526] dark:text-[#e4e6eb]">
        <div className="flex items-center gap-2 px-3 py-2.5">
          <ProfileAvatar profile={p} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[14px] font-semibold">{p.name}</span>
            <span className="flex items-center gap-1 text-[12px] text-neutral-500">
              Agora · <Globe className="size-3" />
            </span>
          </span>
          <MoreHorizontal className="size-5 text-neutral-500" />
        </div>
        {caption.trim() && (
          <div className="px-3 pb-2.5">
            <CaptionText caption={caption} />
          </div>
        )}
        <PreviewMedia videoUrl={videoUrl} posterUrl={posterUrl} className="aspect-video w-full" />
        <div className="mx-3 grid grid-cols-3 border-t border-neutral-200 py-1 text-[13px] font-semibold text-neutral-500 dark:border-neutral-700">
          <span className="flex items-center justify-center gap-1.5 py-1.5">
            <ThumbsUp className="size-4" /> Curtir
          </span>
          <span className="flex items-center justify-center gap-1.5 py-1.5">
            <MessageCircle className="size-4" /> Comentar
          </span>
          <span className="flex items-center justify-center gap-1.5 py-1.5">
            <Share2 className="size-4" /> Compartilhar
          </span>
        </div>
      </div>
    )
  }

  // Formatos verticais em tela cheia: Reels (IG/FB) e Story.
  const isStory = format === 'ig_story'
  return (
    <div className="relative mx-auto aspect-[9/16] w-full max-w-[300px] overflow-hidden rounded-[22px] border border-border bg-black text-white">
      <PreviewMedia videoUrl={videoUrl} posterUrl={posterUrl} className="absolute inset-0 h-full w-full" />
      {isStory ? (
        <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/50 to-transparent p-3">
          <div className="h-0.5 w-full rounded-full bg-white/40">
            <div className="h-full w-1/3 rounded-full bg-white" />
          </div>
          <div className="mt-2.5 flex items-center gap-2">
            <ProfileAvatar profile={p} size="sm" />
            <span className="truncate text-[13px] font-semibold">{handle}</span>
            <span className="text-[12px] text-white/70">agora</span>
          </div>
        </div>
      ) : (
        <>
          <div className="absolute right-2.5 bottom-24 flex flex-col items-center gap-5">
            {platform === 'facebook' ? <ThumbsUp className="size-6" /> : <Heart className="size-6" />}
            <MessageCircle className="size-6" />
            {platform === 'facebook' ? <Share2 className="size-6" /> : <Send className="size-6" />}
            <MoreHorizontal className="size-6" />
          </div>
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 pr-12">
            <div className="flex items-center gap-2">
              <ProfileAvatar profile={p} size="sm" />
              <span className="truncate text-[13px] font-semibold">{platform === 'facebook' ? p.name : handle}</span>
              <span className="rounded-md border border-white/70 px-1.5 text-[11px] font-semibold">Seguir</span>
            </div>
            <div className="mt-2">
              <CaptionText caption={caption} tagClass="font-semibold" />
            </div>
            <p className="mt-1.5 flex items-center gap-1 text-[11px] text-white/80">
              <Music2 className="size-3" /> Áudio original
            </p>
          </div>
        </>
      )}
    </div>
  )
}
