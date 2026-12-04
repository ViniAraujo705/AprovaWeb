'use client'

/**
 * Integrações (/configuracoes/integracoes) — owner-only. Google Drive já tem
 * API real no backend (OAuth em modo de testes: só contas testadoras
 * conseguem conectar) — ver `googleDriveService`. Meta (Instagram + Facebook)
 * é a base do agendamento de publicações — ver `metaService`. WhatsApp e Canva
 * ainda não têm endpoint, então continuam com estado local/"em breve".
 */
import { useEffect, useState } from 'react'
import Image from 'next/image'
import { Check, Loader2, Plug, Clock, RefreshCw, AlertTriangle } from 'lucide-react'
import { SiWhatsapp, SiInstagram, SiFacebook } from 'react-icons/si'
import { cn } from '@/lib/utils'
import { ProfileAvatar } from '@/components/social-ui'
import { toast } from '@/lib/toast'
import { FadeIn } from '@/components/motion'
import { ApiError } from '@/lib/api'
import { clientService, googleCalendarService, googleDriveService, metaService } from '@/lib/services'
import type { MetaStatus, SocialProfile } from '@/lib/types'

const EMPTY_META: MetaStatus = { configured: true, connected: false, facebookUserName: null, profiles: [] }
import { useQuery } from '@/lib/use-query'

export function IntegrationsView() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
      <p className="eyebrow">Conta da agência</p>
      <h1 className="mt-3 font-display text-4xl leading-[1.05] sm:text-5xl">Integrações</h1>
      <p className="mt-3 max-w-2xl text-base text-muted-foreground">
        O Check conversa com as ferramentas que já fazem parte da rotina da sua equipe, reduzindo
        a necessidade de alternar entre várias plataformas.
      </p>

      <div className="mt-8 flex flex-col gap-4">
        <MetaCard />
        <GoogleDriveCard />
        <GoogleCalendarCard />
        <WhatsAppCard />
        <CanvaCard />
      </div>
    </div>
  )
}

function IntegrationShell({
  icon,
  iconClassName,
  name,
  description,
  badge,
  action,
  children,
}: {
  icon: React.ReactNode
  iconClassName?: string
  name: string
  description: string
  badge: React.ReactNode
  action: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <FadeIn y={6}>
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span
              className={cn(
                'grid size-10 shrink-0 place-items-center rounded-xl bg-secondary',
                iconClassName,
              )}
            >
              {icon}
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-foreground">{name}</span>
                {badge}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{description}</p>
            </div>
          </div>
          {action}
        </div>
        {children}
      </div>
    </FadeIn>
  )
}

function StatusBadge({ connected }: { connected: boolean }) {
  if (!connected) return null
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-400">
      <Check className="size-3" /> Conectado
    </span>
  )
}

function ComingSoonBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary-ink">
      <Clock className="size-3" /> Em breve
    </span>
  )
}

function ConnectButton({
  connected,
  busy,
  onClick,
}: {
  connected: boolean
  busy: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      className={cn(
        'inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs font-medium disabled:opacity-50',
        connected
          ? 'bg-secondary text-foreground hover:bg-destructive/10 hover:text-destructive'
          : 'bg-primary text-primary-foreground hover:opacity-90',
      )}
    >
      {busy ? (
        <Loader2 className="size-3.5 animate-spin" />
      ) : connected ? null : (
        <Plug className="size-3.5" />
      )}
      {connected ? 'Desconectar' : 'Conectar'}
    </button>
  )
}

function ComingSoonButton() {
  return (
    <button
      type="button"
      disabled
      title="Em breve"
      className="inline-flex min-h-9 shrink-0 cursor-not-allowed items-center gap-1.5 rounded-lg bg-secondary px-3 text-xs font-medium text-muted-foreground opacity-60"
    >
      Em breve
    </button>
  )
}

function WhatsAppCard() {
  return (
    <IntegrationShell
      icon={<SiWhatsapp className="size-5 text-[#25D366]" />}
      name="WhatsApp"
      description="Avisos, notificações de aprovação, alterações, entregas e atividades direto no WhatsApp."
      badge={<ComingSoonBadge />}
      action={<ComingSoonButton />}
    />
  )
}

function GoogleDriveCard() {
  const { data: status, loading } = useQuery((signal) => googleDriveService.getStatus(signal))
  const [busy, setBusy] = useState(false)
  const connected = status?.connected ?? false

  async function connect() {
    setBusy(true)
    try {
      const url = await googleDriveService.getConnectUrl()
      if (!url) throw new Error('Resposta de conexão do Google Drive sem URL.')
      window.location.href = url
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : 'Não foi possível iniciar a conexão com o Google Drive.',
      )
      setBusy(false)
    }
  }

  return (
    <IntegrationShell
      icon={<Image src="/icons/google-drive.svg" alt="" width={22} height={22} />}
      name="Google Drive"
      description="Vincule pastas do Drive aos projetos e importe vídeos de lá direto para aprovação."
      badge={<StatusBadge connected={connected} />}
      action={
        connected ? (
          // Refaz o OAuth por cima da conexão atual (o backend sobrescreve o
          // token). Necessário quando o acesso salvo expira ou é revogado no
          // Google — o status continua "conectado", mas o Drive para de abrir.
          <button
            type="button"
            onClick={connect}
            disabled={busy || loading}
            className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg bg-secondary px-3 text-xs font-medium text-foreground hover:bg-secondary/70 disabled:opacity-50"
          >
            {busy ? <Loader2 className="size-3.5 animate-spin" /> : <RefreshCw className="size-3.5" />}
            Reconectar
          </button>
        ) : (
          <ConnectButton connected={false} busy={busy || loading} onClick={connect} />
        )
      }
    >
      {connected && (
        <p className="mt-4 flex items-center gap-1.5 border-t border-border pt-4 text-xs text-muted-foreground">
          <Check className="size-3.5 shrink-0 text-emerald-400" />
          {status?.email ? `Conectado como ${status.email}.` : 'Conectado.'}
        </p>
      )}
      {connected && (
        <ul className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
          <li className="rounded-lg bg-secondary/50 px-3 py-2">
            <span className="font-medium text-foreground">Vincular pastas</span>
            <span className="mt-0.5 block text-muted-foreground">
              Na tela do projeto, crie um atalho para a pasta do Drive (brutos, briefing). Nada é copiado.
            </span>
          </li>
          <li className="rounded-lg bg-secondary/50 px-3 py-2">
            <span className="font-medium text-foreground">Importar vídeos</span>
            <span className="mt-0.5 block text-muted-foreground">
              Em “Enviar vídeo” ou na pasta vinculada do projeto, traga vídeos do Drive para aprovação.
            </span>
          </li>
        </ul>
      )}
    </IntegrationShell>
  )
}

/**
 * Conexão pessoal (cada membro conecta a própria conta) — o mesmo controle
 * fica no Calendário, que é onde o editor chega (esta tela é owner-only) e
 * pra onde o OAuth volta.
 */
function GoogleCalendarCard() {
  const { data: status, loading, setData } = useQuery((signal) => googleCalendarService.getStatus(signal))
  const [busy, setBusy] = useState(false)
  const connected = status?.connected ?? false

  async function toggle() {
    setBusy(true)
    try {
      if (connected) {
        await googleCalendarService.disconnect()
        setData({ connected: false, email: null })
        toast.info('Google Agenda desconectado')
        setBusy(false)
        return
      }
      const url = await googleCalendarService.getConnectUrl()
      if (!url) throw new Error('Resposta de conexão do Google Agenda sem URL.')
      window.location.href = url
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Não foi possível falar com o Google Agenda.')
      setBusy(false)
    }
  }

  return (
    <IntegrationShell
      icon={<Image src="/icons/google-calendar.svg" alt="" width={22} height={22} />}
      name="Google Agenda"
      description="As atividades do calendário em que você está escalado vão sozinhas para o seu Google Agenda."
      badge={<StatusBadge connected={connected} />}
      action={<ConnectButton connected={connected} busy={busy || loading} onClick={toggle} />}
    >
      {connected && status?.email && (
        <p className="mt-4 flex items-center gap-1.5 border-t border-border pt-4 text-xs text-muted-foreground">
          <Check className="size-3.5 shrink-0 text-emerald-400" />
          Conectado como {status.email}. Cada pessoa da equipe conecta a própria conta.
        </p>
      )}
    </IntegrationShell>
  )
}

/**
 * Instagram + Facebook via Meta. Conexão da AGÊNCIA: quem conecta é um
 * usuário do Facebook com acesso às Páginas dos clientes; cada Página (e o
 * Instagram profissional ligado a ela) vira um perfil que pode ser vinculado
 * a um cliente e usado no agendamento de publicações.
 */
function MetaCard() {
  const { data: status, loading, error, setData } = useQuery((signal) => metaService.getStatus(signal))
  const { data: clients } = useQuery((signal) => clientService.list(signal))
  const [busy, setBusy] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const connected = status?.connected ?? false
  const patch = (fn: (current: MetaStatus) => MetaStatus) => setData((current) => fn(current ?? EMPTY_META))
  // Backend sem a rota (ainda não publicado) ou sem o App da Meta configurado.
  const unavailable = !!error || (status !== null && status !== undefined && !status.configured)

  // Volta do Facebook Login: /configuracoes/integracoes?meta=conectado|erro|cancelado
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const result = params.get('meta')
    if (!result) return
    if (result === 'conectado') toast.success('Instagram e Facebook conectados')
    else if (result === 'cancelado') toast.info('Conexão com a Meta cancelada')
    else toast.error('Não foi possível conectar com a Meta', 'Tente de novo em instantes.')
    params.delete('meta')
    const query = params.toString()
    window.history.replaceState(null, '', `${window.location.pathname}${query ? `?${query}` : ''}`)
  }, [])

  async function connect() {
    setBusy(true)
    try {
      const url = await metaService.getConnectUrl()
      if (!url) throw new Error('Resposta de conexão da Meta sem URL.')
      window.location.href = url
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Não foi possível iniciar a conexão com a Meta.')
      setBusy(false)
    }
  }

  async function disconnect() {
    setBusy(true)
    try {
      await metaService.disconnect()
      patch((current) => ({ ...current, connected: false, facebookUserName: null, profiles: [] }))
      toast.info('Instagram e Facebook desconectados', 'Publicações agendadas não serão enviadas.')
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Não foi possível desconectar.')
    } finally {
      setBusy(false)
    }
  }

  async function sync() {
    setSyncing(true)
    try {
      const profiles = await metaService.syncProfiles()
      patch((current) => ({ ...current, profiles }))
      toast.success('Perfis atualizados')
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Não foi possível atualizar os perfis.')
    } finally {
      setSyncing(false)
    }
  }

  async function link(profile: SocialProfile, clientId: string | null) {
    const previous = profile.client
    const client = clientId ? clients?.find((c) => c.id === clientId) : null
    const optimistic = client ? { id: client.id, name: client.name } : null
    patch((current) => ({
      ...current,
      profiles: current.profiles.map((p) => (p.id === profile.id ? { ...p, client: optimistic } : p)),
    }))
    try {
      await metaService.linkProfile(profile.id, clientId)
    } catch (err) {
      patch((current) => ({
        ...current,
        profiles: current.profiles.map((p) => (p.id === profile.id ? { ...p, client: previous } : p)),
      }))
      toast.error(err instanceof ApiError ? err.message : 'Não foi possível vincular o perfil.')
    }
  }

  const profiles = status?.profiles ?? []
  const activeProfiles = profiles.filter((profile) => profile.active)
  const inactiveCount = profiles.length - activeProfiles.length

  return (
    <IntegrationShell
      icon={
        <span className="relative block size-6">
          <SiInstagram className="absolute left-0 top-0 size-4 text-[#E4405F]" />
          <SiFacebook className="absolute bottom-0 right-0 size-4 text-[#1877F2]" />
        </span>
      }
      name="Instagram e Facebook"
      description="Agende a publicação dos vídeos aprovados no Instagram e no Facebook dos clientes."
      badge={unavailable ? <ComingSoonBadge /> : <StatusBadge connected={connected} />}
      action={
        unavailable ? null : (
          <ConnectButton connected={connected} busy={busy || loading} onClick={connected ? disconnect : connect} />
        )
      }
    >
      {connected && (
        <div className="mt-4 border-t border-border pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">
              {status?.facebookUserName ? `Conectado como ${status.facebookUserName}. ` : ''}
              Vincule cada perfil ao cliente dono dele.
            </p>
            <button
              type="button"
              onClick={sync}
              disabled={syncing}
              className="inline-flex min-h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-muted-foreground hover:bg-secondary hover:text-foreground disabled:opacity-50"
            >
              <RefreshCw className={cn('size-3.5', syncing && 'animate-spin')} />
              Atualizar perfis
            </button>
          </div>

          {activeProfiles.length === 0 ? (
            <p className="mt-3 flex items-start gap-2 rounded-xl bg-warning-soft px-3 py-2.5 text-xs text-warning-ink">
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
              Nenhuma Página encontrada. A conta do Facebook conectada precisa ter acesso às Páginas
              dos clientes, e o Instagram precisa ser profissional e estar ligado a uma Página.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-border overflow-hidden rounded-xl border border-border">
              {activeProfiles.map((profile) => (
                <li key={profile.id} className="flex flex-wrap items-center gap-3 px-3 py-2.5">
                  <ProfileAvatar profile={profile} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">{profile.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {profile.platform === 'instagram'
                        ? `Instagram${profile.username ? ` · @${profile.username}` : ''}`
                        : 'Página do Facebook'}
                    </p>
                  </div>
                  <select
                    value={profile.client?.id ?? ''}
                    onChange={(event) => link(profile, event.target.value || null)}
                    aria-label={`Cliente de ${profile.name}`}
                    className="h-9 w-full rounded-lg border border-border bg-card px-2 text-xs text-foreground outline-none focus:border-ring sm:w-52"
                  >
                    <option value="">Sem cliente vinculado</option>
                    {(clients ?? []).map((client) => (
                      <option key={client.id} value={client.id}>
                        {client.name}
                      </option>
                    ))}
                  </select>
                </li>
              ))}
            </ul>
          )}
          {inactiveCount > 0 && (
            <p className="mt-2 text-[11px] text-muted-foreground">
              {inactiveCount === 1
                ? '1 perfil não está mais acessível pela conta conectada.'
                : `${inactiveCount} perfis não estão mais acessíveis pela conta conectada.`}
            </p>
          )}
        </div>
      )}
    </IntegrationShell>
  )
}

function CanvaCard() {
  return (
    <IntegrationShell
      icon={<Image src="/icons/canva.svg" alt="" width={24} height={24} className="rounded-full" />}
      name="Canva"
      description="Integração com o fluxo de criação e aprovação de peças, conforme viabilidade técnica."
      badge={<ComingSoonBadge />}
      action={<ComingSoonButton />}
    />
  )
}
