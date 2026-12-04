'use client'

import { SiFacebook, SiInstagram } from 'react-icons/si'
import type { SocialFormat, SocialPlatform, SocialPostStatus, SocialProfile } from '@/lib/types'
import { cn } from '@/lib/utils'

/**
 * Peças visuais da publicação nas redes (composer, planejador, integrações).
 */

export const FORMATS_BY_PLATFORM: Record<SocialPlatform, SocialFormat[]> = {
  instagram: ['ig_feed', 'ig_reels', 'ig_story'],
  facebook: ['fb_video', 'fb_reel'],
}

export const FORMAT_LABEL: Record<SocialFormat, string> = {
  ig_feed: 'Feed',
  ig_reels: 'Só Reels',
  ig_story: 'Story',
  fb_video: 'Vídeo',
  fb_reel: 'Reel',
}

export const FORMAT_HINT: Record<SocialFormat, string> = {
  ig_feed: 'Sai como Reels e aparece no feed e na aba Reels',
  ig_reels: 'Aparece só na aba Reels, não no feed',
  ig_story: 'Fica 24h nos Stories (sem legenda)',
  fb_video: 'Vídeo na linha do tempo da Página',
  fb_reel: 'Reel da Página',
}

export function platformOf(format: SocialFormat): SocialPlatform {
  return format.startsWith('ig_') ? 'instagram' : 'facebook'
}

export const STATUS_LABEL: Record<SocialPostStatus, string> = {
  agendado: 'Agendado',
  publicando: 'Publicando',
  publicado: 'Publicado',
  parcial: 'Publicado em parte',
  erro: 'Falhou',
  cancelado: 'Cancelado',
}

export const STATUS_STYLE: Record<SocialPostStatus, { badge: string; dot: string }> = {
  agendado: { badge: 'bg-sky-400/15 text-foreground', dot: 'bg-sky-400' },
  publicando: { badge: 'bg-warning-soft text-warning-ink', dot: 'bg-warning' },
  publicado: { badge: 'bg-success-soft text-success-ink', dot: 'bg-primary' },
  parcial: { badge: 'bg-warning-soft text-warning-ink', dot: 'bg-warning' },
  erro: { badge: 'bg-danger-soft text-danger-ink', dot: 'bg-danger' },
  cancelado: { badge: 'bg-secondary text-muted-foreground', dot: 'bg-muted-foreground' },
}

export function StatusPill({ status, className }: { status: SocialPostStatus; className?: string }) {
  const style = STATUS_STYLE[status]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold',
        style.badge,
        className,
      )}
    >
      <span className={cn('size-1.5 rounded-full', style.dot)} aria-hidden="true" />
      {STATUS_LABEL[status]}
    </span>
  )
}

export function PlatformIcon({ platform, className }: { platform: SocialPlatform; className?: string }) {
  return platform === 'instagram' ? (
    <SiInstagram className={cn('text-[#E4405F]', className)} aria-label="Instagram" />
  ) : (
    <SiFacebook className={cn('text-[#1877F2]', className)} aria-label="Facebook" />
  )
}

type AvatarProfile = Pick<SocialProfile, 'platform' | 'name' | 'photoUrl'>

/** Foto do perfil com o selo da rede no canto (como no Business Suite). */
export function ProfileAvatar({
  profile,
  size = 'md',
  className,
}: {
  profile: AvatarProfile
  size?: 'sm' | 'md'
  className?: string
}) {
  const box = size === 'sm' ? 'size-7' : 'size-9'
  return (
    <span className={cn('relative shrink-0', box, className)}>
      {profile.photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={profile.photoUrl} alt="" className={cn('rounded-full object-cover', box)} />
      ) : (
        <span
          className={cn(
            'grid place-items-center rounded-full bg-secondary font-semibold text-foreground',
            box,
            size === 'sm' ? 'text-[10px]' : 'text-xs',
          )}
        >
          {profile.name.slice(0, 1).toUpperCase()}
        </span>
      )}
      <span
        className={cn(
          'absolute -bottom-0.5 -right-0.5 grid place-items-center rounded-full bg-card',
          size === 'sm' ? 'size-3.5' : 'size-4',
        )}
      >
        <PlatformIcon platform={profile.platform} className={size === 'sm' ? 'size-2.5' : 'size-3'} />
      </span>
    </span>
  )
}
