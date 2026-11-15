/**
 * Modo demo — permite navegar por todas as telas sem backend.
 *
 * Ativado por uma flag em localStorage (botão "Entrar como demo" no login).
 * Quando ativo, os serviços em `lib/services.ts` retornam estes dados de
 * exemplo em vez de chamar a API. A rota pública /v/demo funciona sempre
 * (independente da flag), pois é reconhecida pelo próprio link "demo".
 *
 * Para desativar de vez, basta não usar o botão demo — nada aqui roda quando
 * a flag está desligada.
 */
import { DEMO_FLAG_KEY, DEMO_GOOGLE_CALENDAR_KEY, DEMO_GOOGLE_DRIVE_KEY, DEMO_PLAN_KEY } from '@/lib/config'
import type {
  AdminDashboard,
  AdminErrorVideo,
  AdminPerson,
  AdminStorageReport,
  AdminAccountRow,
  NotificationPreferences,
  RatingRecord,
  RatingsReport,
  AdminMetrics,
  AdminUser,
  AppNotification,
  CalendarActivity,
  Client,
  ClientActivity,
  ClientFieldDefinition,
  ClientFile,
  CheckDayItem,
  CheckDayNote,
  Comment,
  PreviousVersionComment,
  CrewMember,
  DashboardInsights,
  Demand,
  ChecklistItem,
  DemandActivity,
  DemandAuthor,
  DemandComment,
  BoardLabel,
  LabelColor,
  DemandKind,
  EditorPerformance,
  GalleryVideoItem,
  GoogleDriveItem,
  GoogleDriveStatus,
  ProjectDriveItem,
  DriveImport,
  PlanId,
  PlanStatus,
  Portfolio,
  PortfolioCategory,
  PortfolioItem,
  PortfolioItemMediaType,
  PortfolioLink,
  PortfolioProfile,
  PortfolioTemplateId,
  ProductionStage,
  Project,
  ProjectGallery,
  ProjectMember,
  ProjectStorageSummary,
  PublicPortfolio,
  PublicPortfolioHub,
  PublicVideo,
  QueueVideoItem,
  RatingQuestion,
  Session,
  TeamMember,
  User,
  Video,
  KanbanBoard,
  BoardBackground,
} from '@/lib/types'

export const DEMO_TOKEN = 'demo'
export const DEMO_LINK = 'demo'

// Amostra pública pequena — permite testar player, seek e marcadores nos vídeos de exemplo.
const DEMO_SAMPLE_URL = 'https://www.w3schools.com/html/mov_bbb.mp4'

export function isDemo(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return window.localStorage.getItem(DEMO_FLAG_KEY) === '1'
  } catch {
    return false
  }
}

/** true para o link "demo" e para os links dos demais vídeos de exemplo (fila de swipe). */
export function isDemoVideoLink(link: string): boolean {
  return link === DEMO_LINK || demoVideos.some((v) => v.publicLink === link)
}

/** true para os links de galeria dos projetos de exemplo. */
export function isDemoProjectLink(link: string): boolean {
  return demoProjects.some((p) => p.publicLink === link)
}

export function enableDemoFlag() {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(DEMO_FLAG_KEY, '1')
}

export function clearDemoFlag() {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(DEMO_FLAG_KEY)
  window.localStorage.removeItem(DEMO_PLAN_KEY)
  window.localStorage.removeItem(DEMO_GOOGLE_DRIVE_KEY)
  window.localStorage.removeItem(DEMO_GOOGLE_CALENDAR_KEY)
}

export const demoUser: User = {
  id: 'demo-user',
  name: 'Visitante (exemplo)',
  email: 'demonstracao@checkprod.com.br',
  role: 'admin',
  teamRole: 'owner',
  photoUrl: null,
}

/** Pequeno atraso para simular latência de rede e exercitar os loaders. */
export function delay<T>(value: T, ms = 400): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms))
}

export const demoClients: Client[] = [
  {
    id: 'c1',
    name: 'Bela Cosméticos',
    email: 'contato@belacosmeticos.com',
    isExample: true,
    description: 'Gostou do resultado?💛',
    photoUrl: null,
    // Marca própria já configurada, pra exercitar de cara a sobreposição na
    // galeria pública do projeto de exemplo (p1) e o hover com logo na
    // vitrine (pf1, abaixo) sem precisar subir nada.
    branding: { logoUrl: '/placeholder-logo.svg', agencyName: 'Bela Cosméticos', accentColor: '#d6336c', secondaryColor: '#3b1f4a' },
    customFields: { 'cf-1': '@belacosmeticos', 'cf-2': '12.345.678/0001-90' },
    responsibleId: 'm2',
  },
  { id: 'c2', name: 'Burger House', email: 'contato@burgerhouse.com', isExample: false, description: null, photoUrl: null, branding: null, customFields: { 'cf-1': '@burgerhouseoficial' }, responsibleId: 'm3' },
  { id: 'c3', name: 'Studio Moda', email: 'contato@studiomoda.com', isExample: false, description: null, photoUrl: null, branding: null, customFields: {}, responsibleId: null },
  { id: 'c4', name: 'Café Aurora', email: 'contato@cafeaurora.com', isExample: false, description: null, photoUrl: null, branding: null, customFields: {}, responsibleId: null },
]

/** Campos personalizados de cadastro de cliente (`/configuracoes/campos-cliente`) — schema por conta, mutável igual a `demoCrewRoster`. */
export const demoClientFields: ClientFieldDefinition[] = [
  { id: 'cf-1', label: 'Instagram', order: 0 },
  { id: 'cf-2', label: 'CNPJ', order: 1 },
]

export const demoProjects: Project[] = [
  // p1 é o "projeto de exemplo" do onboarding (is_exemplo).
  {
    id: 'p1',
    name: 'Projeto de exemplo',
    clientId: 'c1',
    client: demoClients[0],
    isExample: true,
    publicLink: 'demo-projeto',
    photoUrl: null,
    members: [{ id: 'pm1', userId: 'm2', name: 'Marina Alves', email: 'marina@agencia.com' }],
  },
  {
    id: 'p2',
    name: 'Combo do mês',
    clientId: 'c2',
    client: demoClients[1],
    isExample: false,
    publicLink: 'demo-projeto-combo',
    photoUrl: null,
    members: [{ id: 'pm2', userId: 'm3', name: 'Rafael Souza', email: 'rafael@agencia.com' }],
  },
  // p3: projeto avulso (sem cliente cadastrado), já todo aprovado — exercita
  // o grupo "Avulsos" da lista e o "Liberar armazenamento".
  {
    id: 'p3',
    name: 'Vídeo institucional',
    clientId: '',
    isExample: false,
    publicLink: 'demo-projeto-avulso',
    photoUrl: null,
    members: [],
    contactName: 'Carla (Studio Pilates)',
  },
]

let demoProjectSeq = 0

/** Simula `POST /projects` (com ou sem cliente) — in-memory, não persiste entre reloads. */
export function demoCreateProject(input: {
  name: string
  clientId?: string | null
  contactName?: string | null
}): Project {
  demoProjectSeq += 1
  const clientId = input.clientId || ''
  const project: Project = {
    id: `p-demo-${demoProjectSeq}`,
    name: input.name,
    clientId,
    client: clientId ? demoClients.find((c) => c.id === clientId) : undefined,
    isExample: false,
    publicLink: `demo-projeto-novo-${demoProjectSeq}`,
    photoUrl: null,
    members: [],
    createdAt: new Date().toISOString(),
    contactName: clientId ? null : input.contactName?.trim() || null,
  }
  demoProjects.push(project)
  return project
}

/** Mesma regra do back: ponta de cada cadeia aprovada, e algo ainda a apagar. */
function demoReleasePlan(projectId: string) {
  const videos = demoVideosForProject(projectId)
  const parents = new Set(videos.map((v) => v.videoPaiId).filter(Boolean))
  const latest = videos.filter((v) => !parents.has(v.id))
  const pending = videos.filter((v) => !v.fileRemovedAt)
  const reason =
    latest.length === 0
      ? 'O projeto ainda não tem vídeos'
      : latest.some((v) => v.status !== 'aprovado')
        ? 'Só dá para liberar quando todos os vídeos estiverem aprovados'
        : pending.length === 0
          ? 'O armazenamento deste projeto já foi liberado'
          : null
  return { videos, pending, reason }
}

export function demoProjectStorageSummary(projectId: string): ProjectStorageSummary {
  const { videos, pending, reason } = demoReleasePlan(projectId)
  const releasedAt = videos.map((v) => v.fileRemovedAt).filter((d): d is string => !!d).sort().pop() ?? null
  return {
    releasable: reason === null,
    reason,
    videos: pending.length,
    files: pending.length * 2,
    // ~180 MB por vídeo (original 4K + cópia HD), só pra a confirmação ter número.
    bytes: pending.length * 180 * 1024 * 1024,
    releasedAt,
  }
}

export function demoReleaseProjectStorage(projectId: string): { bytes: number; videos: number; releasedAt: string } {
  const { pending, reason } = demoReleasePlan(projectId)
  if (reason) throw new Error(reason)
  const releasedAt = new Date().toISOString()
  for (const v of pending) {
    v.fileRemovedAt = releasedAt
    v.url = null
    v.originalUrl = null
  }
  return { bytes: pending.length * 180 * 1024 * 1024, videos: pending.length, releasedAt }
}

/**
 * Edita um projeto de exemplo in-memory (nome/cliente/foto) — mesma ideia de
 * `demoAssignProjectMember`: só pra exercitar a UI no modo demo, não persiste
 * entre reloads.
 */
export function demoUpdateProject(
  id: string,
  input: { name?: string; clientId?: string; photoUrl?: string | null },
): Project {
  const project = demoProjects.find((p) => p.id === id)
  if (!project) throw new Error('Projeto não encontrado.')
  if (input.name !== undefined) project.name = input.name
  if (input.clientId !== undefined) {
    project.clientId = input.clientId
    project.client = demoClients.find((c) => c.id === input.clientId)
  }
  if (input.photoUrl !== undefined) project.photoUrl = input.photoUrl
  return project
}

/**
 * Atribui/remove um editor de um projeto de exemplo (mutação in-memory, só
 * pra exercitar a UI de `ProjectMembersField` no modo demo — não persiste
 * entre reloads). O demo user é sempre owner, então isso nunca afeta o que
 * `projectService.list()` retorna no modo demo.
 */
export function demoAssignProjectMember(projectId: string, memberId: string): ProjectMember[] {
  const project = demoProjects.find((p) => p.id === projectId)
  if (!project) return []
  if (!project.members) project.members = []
  if (!project.members.some((m) => m.userId === memberId)) {
    const member = demoTeamMembers().find((m) => m.id === memberId)
    project.members.push({
      id: `pm-${memberId}-${projectId}`,
      userId: memberId,
      name: member?.name ?? '',
      email: member?.email ?? '',
    })
  }
  return project.members
}

export function demoRemoveProjectMember(projectId: string, memberId: string): ProjectMember[] {
  const project = demoProjects.find((p) => p.id === projectId)
  if (!project) return []
  project.members = (project.members ?? []).filter((m) => m.userId !== memberId)
  return project.members
}

/** Cards genéricos de exemplo pro Kanban (`/kanban`) — mutação in-memory, não persiste entre reloads. */
export const demoDemands: Demand[] = [
  {
    id: 'd1',
    title: 'Roteiro campanha de verão',
    kind: 'campanha',
    clientId: 'c1',
    responsibleId: 'm2',
    deadline: null,
    productionStage: 'planejado',
    createdAt: new Date(Date.now() - 48 * 3600_000).toISOString(),
    labelIds: ['l-vip'],
    collaboratorIds: [],
    description: 'Três peças para Reels e uma para o feed. Referências na pasta do cliente.',
    position: 1024,
    archivedAt: null,
    deadlineDone: false,
    checklist: [
      { id: 'ck1', text: 'Briefing aprovado', done: true, position: 1024 },
      { id: 'ck2', text: 'Roteiro das 3 peças', done: false, position: 2048 },
      { id: 'ck3', text: 'Enviar para o cliente', done: false, position: 3072 },
    ],
    commentsCount: 2,
    attachments: [
      {
        id: 'da-img1',
        name: 'referencia-reels.png',
        url: '/videos/reel-cosmetics.png',
        mimeType: 'image/png',
        sizeBytes: 482_000,
        createdAt: new Date(Date.now() - 30 * 3600_000).toISOString(),
        uploadedBy: { id: 'm2', name: 'Marina Alves' },
      },
      {
        id: 'da-pdf1',
        name: 'briefing-verao.pdf',
        url: '/videos/reel-cosmetics.png',
        mimeType: 'application/pdf',
        sizeBytes: 1_250_000,
        createdAt: new Date(Date.now() - 44 * 3600_000).toISOString(),
        uploadedBy: { id: 'm3', name: 'Rafael Souza' },
      },
    ],
    coverAttachmentId: 'da-img1',
    coverColor: null,
    boardId: null,
    columnId: null,
  },
  {
    id: 'd2',
    title: 'Gravação institucional',
    kind: 'gravacao',
    clientId: 'c2',
    responsibleId: 'm3',
    deadline: null,
    productionStage: 'producao',
    createdAt: new Date(Date.now() - 24 * 3600_000).toISOString(),
    labelIds: ['l-urgente'],
    collaboratorIds: [],
    description: null,
    position: 1024,
    archivedAt: null,
    deadlineDone: false,
    checklist: [],
    commentsCount: 0,
    attachments: [],
    coverAttachmentId: null,
    coverColor: 'violet',
    boardId: null,
    columnId: null,
  },
  {
    id: 'd-sm1',
    title: 'Calendário de posts de dezembro',
    kind: 'demanda',
    clientId: 'c1',
    responsibleId: 'm2',
    deadline: new Date(Date.now() + 4 * 86400_000).toISOString(),
    productionStage: 'planejado',
    createdAt: new Date(Date.now() - 20 * 3600_000).toISOString(),
    labelIds: [],
    collaboratorIds: [],
    description: null,
    position: 1024,
    archivedAt: null,
    deadlineDone: false,
    checklist: [],
    commentsCount: 0,
    attachments: [],
    coverAttachmentId: null,
    coverColor: null,
    boardId: 'qb-social',
    columnId: 'qc-ideias',
  },
  {
    id: 'd-sm2',
    title: 'Carrossel 5 dicas de skincare',
    kind: 'demanda',
    clientId: 'c1',
    responsibleId: 'm3',
    deadline: null,
    productionStage: 'planejado',
    createdAt: new Date(Date.now() - 50 * 3600_000).toISOString(),
    labelIds: [],
    collaboratorIds: [],
    description: null,
    position: 1024,
    archivedAt: null,
    deadlineDone: false,
    checklist: [],
    commentsCount: 0,
    attachments: [],
    coverAttachmentId: null,
    coverColor: null,
    boardId: 'qb-social',
    columnId: 'qc-producao',
  },
]

/** Quadros extras do demo (colunas livres). */
const demoBoards: KanbanBoard[] = [
  {
    id: 'qb-social',
    name: 'Social media',
    position: 1024,
    columns: [
      { id: 'qc-ideias', name: 'Ideias', position: 1024 },
      { id: 'qc-producao', name: 'Em criação', position: 2048 },
      { id: 'qc-agendado', name: 'Agendado', position: 3072 },
    ],
    cardsCount: 0,
    background: 'musgo',
  },
]

/** Fundo do quadro de produção no demo (na API fica na conta). */
export const demoProductionBackground: { value: BoardBackground | null } = { value: null }

export function demoSetBoardBackground(id: string, background: BoardBackground | null): KanbanBoard {
  const b = demoBoardOrThrow(id)
  b.background = background
  return demoBoardWithCount(b)
}

function demoBoardOrThrow(id: string): KanbanBoard {
  const b = demoBoards.find((x) => x.id === id)
  if (!b) throw new Error('Quadro não encontrado.')
  return b
}

function demoBoardWithCount(b: KanbanBoard): KanbanBoard {
  b.columns.sort((x, y) => x.position - y.position)
  b.cardsCount = demoDemands.filter((d) => d.boardId === b.id && !d.archivedAt).length
  return b
}

export function demoListBoards(): KanbanBoard[] {
  return demoBoards.map(demoBoardWithCount)
}

export function demoCreateBoard(name: string, columns?: string[]): KanbanBoard {
  const names = (columns ?? ['A fazer', 'Fazendo', 'Feito']).map((n) => n.trim()).filter(Boolean)
  const id = `qb-${Date.now()}`
  const board: KanbanBoard = {
    id,
    name: name.trim(),
    position: Math.max(0, ...demoBoards.map((b) => b.position)) + 1024,
    columns: names.map((n, i) => ({ id: `${id}-c${i}`, name: n, position: (i + 1) * 1024 })),
    cardsCount: 0,
    background: null,
  }
  demoBoards.push(board)
  return board
}

export function demoRenameBoard(id: string, name: string): KanbanBoard {
  const b = demoBoardOrThrow(id)
  b.name = name.trim()
  return demoBoardWithCount(b)
}

export function demoRemoveBoard(id: string): void {
  const i = demoBoards.findIndex((b) => b.id === id)
  if (i !== -1) demoBoards.splice(i, 1)
  for (let k = demoDemands.length - 1; k >= 0; k--) if (demoDemands[k].boardId === id) demoDemands.splice(k, 1)
}

export function demoAddBoardColumn(id: string, name: string): KanbanBoard {
  const b = demoBoardOrThrow(id)
  b.columns.push({ id: `${id}-c${Date.now()}`, name: name.trim(), position: Math.max(0, ...b.columns.map((c) => c.position)) + 1024 })
  return demoBoardWithCount(b)
}

export function demoUpdateBoardColumn(id: string, columnId: string, patch: { name?: string; position?: number }): KanbanBoard {
  const b = demoBoardOrThrow(id)
  const c = b.columns.find((x) => x.id === columnId)
  if (!c) throw new Error('Coluna não encontrada.')
  if (patch.name !== undefined) c.name = patch.name.trim()
  if (patch.position !== undefined) c.position = patch.position
  return demoBoardWithCount(b)
}

export function demoRemoveBoardColumn(id: string, columnId: string, moveTo?: string): KanbanBoard {
  const b = demoBoardOrThrow(id)
  if (b.columns.length <= 1) throw new Error('O quadro precisa de ao menos uma coluna.')
  const cards = demoDemands.filter((d) => d.columnId === columnId)
  if (cards.length > 0) {
    if (!moveTo || moveTo === columnId) throw new Error('A coluna tem cards: escolha para onde movê-los.')
    let pos = Math.max(0, ...demoDemands.filter((d) => d.columnId === moveTo).map((d) => d.position))
    for (const d of cards) {
      pos += 1024
      d.columnId = moveTo
      d.position = pos
    }
  }
  b.columns = b.columns.filter((c) => c.id !== columnId)
  return demoBoardWithCount(b)
}

export function demoUpdateDemandColumn(id: string, columnId: string, position?: number): Demand {
  const found = demoFindDemand(id)
  if (found.columnId !== columnId) {
    const cols = found.boardId ? demoBoardOrThrow(found.boardId).columns : []
    demoLogDemandActivity(id, 'moveu', {
      de: cols.find((c) => c.id === found.columnId)?.name ?? null,
      para: cols.find((c) => c.id === columnId)?.name ?? null,
      coluna: true,
    })
  }
  found.columnId = columnId
  if (position !== undefined) found.position = position
  return found
}

export function demoFindDemandOrThrow(id: string): Demand {
  return demoFindDemand(id)
}

const DEMO_COVER_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']

export function demoAddDemandAttachment(demandId: string, name: string, url: string, mimeType: string, size: number): Demand {
  const d = demoFindDemand(demandId)
  const att = {
    id: `da-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    name,
    url,
    mimeType,
    sizeBytes: size,
    createdAt: new Date().toISOString(),
    uploadedBy: { id: demoUser.id, name: demoUser.name },
  }
  d.attachments.unshift(att)
  if (!d.coverAttachmentId && DEMO_COVER_TYPES.includes(mimeType)) d.coverAttachmentId = att.id
  demoLogDemandActivity(demandId, 'anexou', { arquivo: name })
  return d
}

export function demoRemoveDemandAttachment(demandId: string, attachmentId: string): Demand {
  const d = demoFindDemand(demandId)
  const att = d.attachments.find((a) => a.id === attachmentId)
  d.attachments = d.attachments.filter((a) => a.id !== attachmentId)
  if (d.coverAttachmentId === attachmentId) d.coverAttachmentId = null
  if (att) demoLogDemandActivity(demandId, 'removeu_anexo', { arquivo: att.name })
  return d
}

export function demoSetDemandCover(demandId: string, attachmentId: string | null, color: LabelColor | null = null): Demand {
  const d = demoFindDemand(demandId)
  d.coverAttachmentId = attachmentId
  d.coverColor = attachmentId ? null : color
  return d
}

type DemoDestination = { boardId: string | null; columnId?: string | null; stage?: ProductionStage; position?: number }

/** Onde o card cai: coluna do quadro extra (ou a primeira) / etapa no de produção, no fim da coluna. */
function demoResolveDestination(to: DemoDestination, currentStage: ProductionStage, ignoreId?: string) {
  const boardId = to.boardId ?? null
  const columnId = boardId ? to.columnId ?? demoBoardOrThrow(boardId).columns[0]?.id ?? null : null
  const stage = boardId ? currentStage : to.stage ?? currentStage
  const same = demoDemands.filter(
    (d) => d.id !== ignoreId && !d.archivedAt && d.boardId === boardId && (boardId ? d.columnId === columnId : d.productionStage === stage),
  )
  const position = to.position ?? Math.max(0, ...same.map((d) => d.position)) + 1024
  return { boardId, columnId, stage, position }
}

export function demoMoveDemand(id: string, to: DemoDestination): Demand {
  const d = demoFindDemand(id)
  const dest = demoResolveDestination(to, d.productionStage, id)
  if (d.boardId !== dest.boardId) {
    demoLogDemandActivity(id, 'moveu_quadro', {
      de: { quadro: d.boardId ? demoBoardOrThrow(d.boardId).name : null },
      para: { quadro: dest.boardId ? demoBoardOrThrow(dest.boardId).name : null },
    })
  }
  d.boardId = dest.boardId
  d.columnId = dest.columnId
  d.productionStage = dest.stage
  d.position = dest.position
  return d
}

export function demoCopyDemand(
  id: string,
  to: DemoDestination & { title: string; keepChecklist: boolean; keepLabels: boolean; keepMembers: boolean },
): Demand {
  const src = demoFindDemand(id)
  const dest = demoResolveDestination(to, src.productionStage)
  const copy: Demand = {
    ...src,
    id: demoDemandId(),
    title: to.title.trim(),
    createdAt: new Date().toISOString(),
    responsibleId: to.keepMembers ? src.responsibleId : null,
    collaboratorIds: to.keepMembers ? [...src.collaboratorIds] : [],
    labelIds: to.keepLabels ? [...src.labelIds] : [],
    checklist: to.keepChecklist ? src.checklist.map((c, i) => ({ ...c, id: `${c.id}-c${Date.now()}${i}` })) : [],
    attachments: [],
    coverAttachmentId: null,
    commentsCount: 0,
    archivedAt: null,
    boardId: dest.boardId,
    columnId: dest.columnId,
    productionStage: dest.stage,
    position: dest.position,
  }
  demoDemands.push(copy)
  demoLogDemandActivity(copy.id, 'copiou', { de: src.title })
  return copy
}

const demoAuthorMarina: DemandAuthor = { id: 'm2', name: 'Marina Alves', photoUrl: null }
const demoAuthorRafael: DemandAuthor = { id: 'm3', name: 'Rafael Souza', photoUrl: null }

/** Comentários e histórico de exemplo dos cards — em memória, como `demoDemands`. */
const demoDemandComments: Record<string, DemandComment[]> = {
  d1: [
    {
      id: 'dc2',
      text: '@Visitante (exemplo) deixei as referências na pasta. Consegue olhar até amanhã?',
      mentions: ['demo-user'],
      createdAt: new Date(Date.now() - 2 * 3600_000).toISOString(),
      editedAt: null,
      author: demoAuthorMarina,
    },
    {
      id: 'dc1',
      text: 'Cliente pediu tom mais leve nas peças de Reels.',
      mentions: [],
      createdAt: new Date(Date.now() - 26 * 3600_000).toISOString(),
      editedAt: null,
      author: demoAuthorRafael,
    },
  ],
}

const demoDemandActivity: Record<string, DemandActivity[]> = {
  d1: [
    { id: 'da3', type: 'checklist_feito', data: { item: 'Briefing aprovado' }, createdAt: new Date(Date.now() - 20 * 3600_000).toISOString(), author: demoAuthorMarina },
    { id: 'da2', type: 'responsavel', data: { para: 'Marina Alves' }, createdAt: new Date(Date.now() - 40 * 3600_000).toISOString(), author: demoAuthorRafael },
    { id: 'da1', type: 'criou', data: { etapa: 'planejado' }, createdAt: new Date(Date.now() - 48 * 3600_000).toISOString(), author: demoAuthorRafael },
  ],
}

function demoCardAuthor(): DemandAuthor {
  return { id: demoUser.id, name: demoUser.name, photoUrl: null }
}

/** Registra uma linha no histórico do card (ações feitas no demo). */
export function demoLogDemandActivity(demandId: string, type: string, data: Record<string, unknown> | null = null): void {
  const list = (demoDemandActivity[demandId] ??= [])
  list.unshift({ id: `da-${Date.now()}-${list.length}`, type, data, createdAt: new Date().toISOString(), author: demoCardAuthor() })
}

export function demoListDemandComments(demandId: string): DemandComment[] {
  return (demoDemandComments[demandId] ?? []).map((c) => ({ ...c, mentions: [...c.mentions] }))
}

export function demoAddDemandComment(demandId: string, text: string, mentions: string[]): DemandComment {
  const created: DemandComment = {
    id: `dc-${Date.now()}`,
    text: text.trim(),
    mentions,
    createdAt: new Date().toISOString(),
    editedAt: null,
    author: demoCardAuthor(),
  }
  ;(demoDemandComments[demandId] ??= []).unshift(created)
  const d = demoDemands.find((x) => x.id === demandId)
  if (d) d.commentsCount += 1
  return { ...created }
}

export function demoUpdateDemandComment(demandId: string, commentId: string, text: string): DemandComment {
  const c = (demoDemandComments[demandId] ?? []).find((x) => x.id === commentId)
  if (!c) throw new Error('Comentário não encontrado.')
  c.text = text.trim()
  c.editedAt = new Date().toISOString()
  return { ...c }
}

export function demoRemoveDemandComment(demandId: string, commentId: string): null {
  const list = demoDemandComments[demandId] ?? []
  const idx = list.findIndex((x) => x.id === commentId)
  if (idx !== -1) {
    list.splice(idx, 1)
    const d = demoDemands.find((x) => x.id === demandId)
    if (d) d.commentsCount = Math.max(0, d.commentsCount - 1)
  }
  return null
}

export function demoListDemandActivity(demandId: string): DemandActivity[] {
  return (demoDemandActivity[demandId] ?? []).map((a) => ({ ...a }))
}

function demoFindDemand(id: string): Demand {
  const found = demoDemands.find((d) => d.id === id)
  if (!found) throw new Error('Demanda não encontrada.')
  return found
}

function demoNextPosition(stage: ProductionStage): number {
  const inStage = demoDemands.filter((d) => !d.boardId && d.productionStage === stage && !d.archivedAt)
  return Math.max(0, ...inStage.map((d) => d.position)) + 1024
}

export function demoSetDemandArchived(id: string, archived: boolean): Demand {
  const found = demoFindDemand(id)
  demoLogDemandActivity(id, archived ? 'arquivou' : 'desarquivou')
  if (archived) {
    found.archivedAt = new Date().toISOString()
  } else {
    found.archivedAt = null
    found.position = demoNextPosition(found.productionStage)
  }
  return found
}

export function demoAddChecklistItem(demandId: string, text: string): ChecklistItem {
  const found = demoFindDemand(demandId)
  const item: ChecklistItem = {
    id: `ck-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    text: text.trim(),
    done: false,
    position: Math.max(0, ...found.checklist.map((c) => c.position)) + 1024,
  }
  found.checklist.push(item)
  return item
}

export function demoUpdateChecklistItem(
  demandId: string,
  itemId: string,
  input: { text?: string; done?: boolean; position?: number },
): ChecklistItem {
  const item = demoFindDemand(demandId).checklist.find((c) => c.id === itemId)
  if (!item) throw new Error('Item não encontrado.')
  if (input.text !== undefined) item.text = input.text.trim()
  if (input.done === true && !item.done) demoLogDemandActivity(demandId, 'checklist_feito', { item: item.text })
  if (input.done !== undefined) item.done = input.done
  if (input.position !== undefined) item.position = input.position
  return item
}

export function demoRemoveChecklistItem(demandId: string, itemId: string): null {
  const found = demoFindDemand(demandId)
  found.checklist = found.checklist.filter((c) => c.id !== itemId)
  return null
}

/** Etiquetas de exemplo do Kanban — mutação in-memory, como `demoDemands`. */
export const demoLabels: BoardLabel[] = [
  { id: 'l-urgente', text: 'Urgente', color: 'red' },
  { id: 'l-revisao', text: 'Revisão', color: 'amber' },
  { id: 'l-vip', text: 'Cliente VIP', color: 'violet' },
]

export function demoCreateLabel(input: { text: string; color: LabelColor }): BoardLabel {
  const created: BoardLabel = { id: `l-${Date.now()}`, text: input.text, color: input.color }
  demoLabels.push(created)
  return { ...created }
}

export function demoUpdateLabel(id: string, input: { text?: string; color?: LabelColor }): BoardLabel {
  const found = demoLabels.find((l) => l.id === id)
  if (!found) throw new Error('Etiqueta não encontrada.')
  if (input.text !== undefined) found.text = input.text
  if (input.color !== undefined) found.color = input.color
  return { ...found }
}

export function demoRemoveLabel(id: string): null {
  const idx = demoLabels.findIndex((l) => l.id === id)
  if (idx !== -1) demoLabels.splice(idx, 1)
  for (const d of demoDemands) d.labelIds = d.labelIds.filter((x) => x !== id)
  return null
}

function demoDemandId(): string {
  return `d-${Date.now()}-${Math.floor(Math.random() * 1000)}`
}

export function demoCreateDemand(input: {
  title: string
  kind: DemandKind
  clientId?: string | null
  responsibleId?: string | null
  deadline?: string | null
  description?: string | null
  labelIds?: string[]
  collaboratorIds?: string[]
  boardId?: string | null
  columnId?: string | null
  stage?: ProductionStage
}): Demand {
  const boardId = input.boardId ?? null
  const stage: ProductionStage = boardId ? 'planejado' : input.stage ?? 'planejado'
  const columnId = boardId ? input.columnId ?? demoBoardOrThrow(boardId).columns[0]?.id ?? null : null
  const created: Demand = {
    id: demoDemandId(),
    title: input.title,
    kind: input.kind,
    clientId: input.clientId ?? null,
    responsibleId: input.responsibleId ?? null,
    deadline: input.deadline ?? null,
    productionStage: stage,
    createdAt: new Date().toISOString(),
    labelIds: input.labelIds ?? [],
    collaboratorIds: input.collaboratorIds ?? [],
    description: input.description?.trim() || null,
    position: boardId
      ? Math.max(0, ...demoDemands.filter((d) => d.columnId === columnId && !d.archivedAt).map((d) => d.position)) + 1024
      : demoNextPosition(stage),
    archivedAt: null,
    deadlineDone: false,
    checklist: [],
    commentsCount: 0,
    attachments: [],
    coverAttachmentId: null,
    coverColor: null,
    boardId,
    columnId,
  }
  demoDemands.push(created)
  demoLogDemandActivity(created.id, 'criou', { etapa: stage })
  return created
}

export function demoUpdateDemand(
  id: string,
  input: {
    title?: string
    kind?: DemandKind
    clientId?: string | null
    responsibleId?: string | null
    deadline?: string | null
    description?: string | null
    deadlineDone?: boolean
    labelIds?: string[]
    collaboratorIds?: string[]
  },
): Demand {
  const found = demoDemands.find((d) => d.id === id)
  if (!found) throw new Error('Demanda não encontrada.')
  if (input.labelIds !== undefined) found.labelIds = [...input.labelIds]
  if (input.collaboratorIds !== undefined) found.collaboratorIds = [...input.collaboratorIds]
  if (input.title !== undefined && input.title !== found.title) demoLogDemandActivity(id, 'titulo', { de: found.title, para: input.title })
  if (input.deadlineDone === true && !found.deadlineDone) demoLogDemandActivity(id, 'prazo_cumprido')
  if (input.title !== undefined) found.title = input.title
  if (input.kind !== undefined) found.kind = input.kind
  if (input.clientId !== undefined) found.clientId = input.clientId
  if (input.responsibleId !== undefined) found.responsibleId = input.responsibleId
  if (input.description !== undefined) found.description = input.description?.trim() || null
  if (input.deadline !== undefined && input.deadline !== found.deadline) {
    found.deadline = input.deadline
    if (input.deadlineDone === undefined) found.deadlineDone = false
  }
  if (input.deadlineDone !== undefined) found.deadlineDone = input.deadlineDone
  return found
}

export function demoUpdateDemandStage(id: string, stage: ProductionStage, position?: number): Demand {
  const found = demoDemands.find((d) => d.id === id)
  if (!found) throw new Error('Demanda não encontrada.')
  if (found.productionStage !== stage) demoLogDemandActivity(id, 'moveu', { de: found.productionStage, para: stage })
  found.productionStage = stage
  if (position !== undefined) found.position = position
  return found
}

export function demoRemoveDemand(id: string): null {
  const idx = demoDemands.findIndex((d) => d.id === id)
  if (idx !== -1) demoDemands.splice(idx, 1)
  return null
}

const now = Date.now()
const iso = (hoursAgo: number) => new Date(now - hoursAgo * 3600_000).toISOString()
/** Data futura (prazo de entrega), em horas a partir de agora. */
const futureIso = (hoursAhead: number) => new Date(now + hoursAhead * 3600_000).toISOString()

export const demoVideos: Video[] = [
  {
    id: 'rv-01',
    title: 'Reel lançamento batom matte',
    type: 'Reels',
    status: 'pendente',
    duration: 28,
    url: DEMO_SAMPLE_URL,
    originalUrl: DEMO_SAMPLE_URL,
    posterUrl: '/videos/reel-cosmetics.png',
    publicLink: DEMO_LINK,
    clientName: 'Bela Cosméticos',
    projectId: 'p1',
    commentsCount: 3,
    lastCommentAt: iso(1),
    createdAt: iso(3),
    processingStatus: 'pronto',
    productionStage: 'aguardando_aprovacao',
    isExample: true,
    deadline: futureIso(30), // prazo próximo (< 2 dias)
    editorId: 'm2',
    // v2 pra /v/demo e a revisão demo mostrarem os ajustes pedidos na v1
    // (ver demoPreviousVersionCommentsFor).
    version: 2,
    videoPaiId: null,
    latestVersionId: 'rv-01',
  },
  {
    id: 'rv-02',
    title: 'Campanha combo duplo',
    type: 'Post',
    status: 'ajuste',
    duration: 15,
    url: DEMO_SAMPLE_URL,
    originalUrl: DEMO_SAMPLE_URL,
    posterUrl: '/videos/reel-food.png',
    publicLink: `${DEMO_LINK}-rv-02`,
    clientName: 'Burger House',
    projectId: 'p2',
    commentsCount: 5,
    lastCommentAt: iso(10),
    createdAt: iso(20),
    processingStatus: 'pronto',
    productionStage: 'ajustes',
    isExample: false,
    deadline: iso(8), // prazo vencido
    editorId: 'm3',
    version: 1,
    videoPaiId: null,
    latestVersionId: 'rv-02',
  },
  {
    id: 'rv-03',
    title: 'Editorial coleção inverno',
    type: 'Reels',
    status: 'aprovado',
    duration: 34,
    url: DEMO_SAMPLE_URL,
    originalUrl: DEMO_SAMPLE_URL,
    posterUrl: '/videos/reel-fashion.png',
    publicLink: `${DEMO_LINK}-rv-03`,
    clientName: 'Studio Moda',
    projectId: null,
    commentsCount: 2,
    lastCommentAt: null,
    createdAt: iso(48),
    processingStatus: 'pronto',
    productionStage: 'aprovado',
    isExample: false,
    deadline: null, // já aprovado, sem prazo definido
    editorId: 'm2',
    version: 1,
    videoPaiId: null,
    latestVersionId: 'rv-03',
  },
  {
    id: 'rv-04',
    title: 'Teaser novo blush',
    type: 'Stories',
    status: 'pendente',
    duration: 9,
    url: DEMO_SAMPLE_URL,
    originalUrl: DEMO_SAMPLE_URL,
    posterUrl: '/videos/reel-cosmetics.png',
    publicLink: `${DEMO_LINK}-rv-04`,
    clientName: 'Bela Cosméticos',
    projectId: 'p1',
    commentsCount: 0,
    lastCommentAt: null,
    createdAt: iso(60),
    processingStatus: 'pronto',
    productionStage: 'edicao',
    isExample: true,
    deadline: futureIso(96), // prazo tranquilo
    editorId: null,
    version: 1,
    videoPaiId: null,
    latestVersionId: 'rv-04',
  },
  {
    id: 'rv-05',
    title: 'Bastidores hambúrguer artesanal',
    type: 'Reels',
    status: 'aprovado',
    duration: 41,
    url: DEMO_SAMPLE_URL,
    originalUrl: DEMO_SAMPLE_URL,
    posterUrl: '/videos/reel-food.png',
    publicLink: `${DEMO_LINK}-rv-05`,
    clientName: 'Burger House',
    projectId: 'p2',
    commentsCount: 4,
    lastCommentAt: iso(40),
    createdAt: iso(72),
    processingStatus: 'pronto',
    productionStage: 'entregue',
    isExample: false,
    deadline: futureIso(240),
    editorId: 'm3',
    version: 1,
    videoPaiId: null,
    latestVersionId: 'rv-05',
  },
  {
    id: 'rv-06',
    title: 'Institucional Studio Pilates',
    type: 'Vídeo',
    status: 'aprovado',
    duration: 58,
    url: DEMO_SAMPLE_URL,
    originalUrl: DEMO_SAMPLE_URL,
    posterUrl: '/videos/reel-food.png',
    publicLink: `${DEMO_LINK}-rv-06`,
    clientName: '',
    projectId: 'p3',
    commentsCount: 0,
    lastCommentAt: null,
    createdAt: iso(120),
    processingStatus: 'pronto',
    productionStage: 'entregue',
    isExample: false,
    deadline: null,
    editorId: null,
    version: 1,
    videoPaiId: null,
    latestVersionId: 'rv-06',
  },
]

export function demoVideosForProject(projectId: string): Video[] {
  return demoVideos.filter((v) => v.projectId === projectId)
}

/**
 * Simula `POST /videos/:id/new-version` em modo demo: cria uma versão nova
 * vinculada ao vídeo original (videoPaiId) e a empurra pra dentro de
 * `demoVideos` — não persiste entre reloads, só dura a sessão do navegador
 * (mesmo comportamento efêmero de outras mutações em modo demo).
 */
export function demoNewVersion(videoId: string, nomeArquivo: string): Video {
  const original = demoVideos.find((v) => v.id === videoId) ?? demoVideos[0]
  const id = `${original.id}-v${original.version + 1}`
  const created: Video = {
    ...original,
    id,
    title: nomeArquivo.replace(/\.[^.]+$/, ''),
    status: 'pendente',
    publicLink: `${original.publicLink}-v${original.version + 1}`,
    commentsCount: 0,
    lastCommentAt: null,
    createdAt: new Date().toISOString(),
    version: original.version + 1,
    videoPaiId: original.id,
    latestVersionId: id,
  }
  demoVideos.push(created)
  return created
}

/** Soma horas a um ISO já calculado (fecha o horário de término de um evento). */
function plusHours(isoString: string, hours: number): string {
  return new Date(new Date(isoString).getTime() + hours * 3600_000).toISOString()
}

/**
 * Roster de equipe de gravação (nomes livres, sem conta no Aprova) — array
 * mutável: `crewService` em modo demo faz `push` direto aqui, igual a
 * `demoClients`, então gente adicionada na tela persiste durante a sessão.
 */
export const demoCrewRoster: CrewMember[] = [
  { id: 'crew-1', name: 'Marina Alves', userId: null },
  { id: 'crew-2', name: 'Rafael Souza', userId: null },
  { id: 'crew-3', name: 'Diego (cinegrafista freelancer)', userId: null },
  { id: 'crew-4', name: 'Ana Paula (motorista)', userId: null },
]

/**
 * Calendário operacional (aba Calendário) — array mutável: `calendarService`
 * em modo demo faz `push`/edita/remove direto aqui, igual a `demoClients`,
 * então altura feitas na tela persistem durante a sessão (até recarregar).
 */
export const demoCalendarActivities: CalendarActivity[] = [
  {
    id: 'ev-1',
    title: 'Gravação — Batom matte (novo lançamento)',
    type: 'gravacao',
    startAt: futureIso(26),
    endAt: plusHours(futureIso(26), 2),
    clientId: 'c1',
    clientName: 'Bela Cosméticos',
    crew: [demoCrewRoster[0], demoCrewRoster[2]],
    demandId: null,
    notes: 'Estúdio próprio. Levar o kit de iluminação extra.',
  },
  {
    id: 'ev-2',
    title: 'Captação externa — Bastidores da cozinha',
    type: 'captacao',
    startAt: futureIso(74),
    endAt: plusHours(futureIso(74), 3),
    clientId: 'c2',
    clientName: 'Burger House',
    crew: [demoCrewRoster[1]],
    demandId: null,
    notes: null,
  },
  {
    id: 'ev-3',
    title: 'Reunião de briefing — coleção verão',
    type: 'reuniao',
    startAt: iso(20),
    endAt: plusHours(iso(20), 1),
    clientId: 'c3',
    clientName: 'Studio Moda',
    crew: [{ id: 'demo-user', name: 'Visitante (exemplo)', userId: 'demo-user' }],
    demandId: null,
    notes: null,
  },
  {
    id: 'ev-4',
    title: 'Gravação — café especial (Reels)',
    type: 'gravacao',
    startAt: futureIso(170),
    endAt: plusHours(futureIso(170), 2),
    clientId: 'c4',
    clientName: 'Café Aurora',
    crew: [demoCrewRoster[0], demoCrewRoster[3]],
    demandId: null,
    notes: 'Cliente pediu foco no processo de torra.',
  },
  {
    id: 'ev-5',
    title: 'Roteiro campanha de verão',
    type: 'demanda_interna',
    startAt: futureIso(48),
    endAt: null,
    clientId: 'c1',
    clientName: 'Bela Cosméticos',
    crew: [demoCrewRoster[0]],
    demandId: 'd1',
    notes: 'Entrega do roteiro pro cliente aprovar antes da gravação.',
  },
]

/**
 * Trilha de auditoria por cliente (aba Histórico da central de cliente) —
 * array mutável, igual a `demoCalendarActivities`: `clientActivityService` em
 * modo demo faz `push` direto aqui (via `clientFileService`, ao registrar
 * envio/remoção de arquivo), então ações na tela persistem durante a sessão.
 */
export const demoClientActivity: (ClientActivity & { clientId: string })[] = [
  {
    id: 'act-1',
    clientId: 'c1',
    type: 'video_enviado',
    createdAt: iso(3),
    actorType: 'sistema',
    actorName: null,
    videoId: 'rv-01',
    projectId: 'p1',
    fileId: null,
    description: 'Conteúdo enviado: Reel lançamento batom matte',
  },
  {
    id: 'act-2',
    clientId: 'c1',
    type: 'ajuste_solicitado',
    createdAt: iso(2),
    actorType: 'cliente',
    actorName: 'Bela Cosméticos',
    videoId: 'rv-01',
    projectId: 'p1',
    fileId: null,
    description: 'Solicitou ajustes em Reel lançamento batom matte',
  },
  {
    id: 'act-3',
    clientId: 'c1',
    type: 'video_enviado',
    createdAt: iso(60),
    actorType: 'sistema',
    actorName: null,
    videoId: 'rv-04',
    projectId: 'p1',
    fileId: null,
    description: 'Conteúdo enviado: Teaser novo blush',
  },
  {
    id: 'act-4',
    clientId: 'c2',
    type: 'aprovacao_cliente',
    createdAt: iso(30),
    actorType: 'cliente',
    actorName: 'Burger House',
    videoId: 'rv-05',
    projectId: 'p2',
    fileId: null,
    description: 'Aprovou Bastidores hambúrguer artesanal',
  },
]

/** Pagina `demoClientActivity` por `clientId`, mais recente primeiro — cursor é só o índice como string. */
export function demoClientActivityPage(
  clientId: string,
  params: { cursor?: string; limit?: number },
): { items: ClientActivity[]; nextCursor: string | null } {
  const all = demoClientActivity
    .filter((activity) => activity.clientId === clientId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const limit = params.limit ?? 30
  const start = params.cursor ? Number(params.cursor) : 0
  const page = all.slice(start, start + limit)
  const nextCursor = start + limit < all.length ? String(start + limit) : null
  return { items: page, nextCursor }
}

/**
 * Arquivos operacionais por cliente (aba Arquivos) — array mutável, igual a
 * `demoClients`: `clientFileService` em modo demo faz push/edita/remove
 * direto aqui, então ações na tela persistem durante a sessão.
 */
export const demoClientFiles: (ClientFile & { clientId: string })[] = [
  {
    id: 'file-1',
    clientId: 'c1',
    fileName: 'briefing-lancamento-batom.pdf',
    fileUrl: '#',
    mimeType: 'application/pdf',
    sizeBytes: 482_000,
    category: 'briefing',
    description: 'Briefing do lançamento de batom matte',
    uploadedByName: 'Visitante (exemplo)',
    createdAt: iso(72),
  },
]

/** Notificações de exemplo (sininho no topo do app) a partir dos vídeos de exemplo. */
function buildDemoNotification(
  id: string,
  type: AppNotification['type'],
  videoId: string,
  hoursAgo: number,
  read: boolean,
): AppNotification {
  const video = demoVideos.find((v) => v.id === videoId)!
  const project = demoProjects.find((p) => p.id === video.projectId)
  return {
    id,
    type,
    read,
    createdAt: iso(hoursAgo),
    video: {
      id: video.id,
      title: video.title,
      posterUrl: video.posterUrl,
      publicLink: video.publicLink,
      projectName: project?.name ?? '',
      clientName: video.clientName,
    },
    event: null,
    demand: null,
  }
}

/** Lembrete de gravação próxima (aba Calendário) — só pro owner, sem vídeo associado. */
function buildDemoRecordingReminder(id: string, eventId: string, hoursAgo: number, read: boolean): AppNotification {
  const event = demoCalendarActivities.find((e) => e.id === eventId)!
  return {
    id,
    type: 'lembrete_gravacao',
    read,
    createdAt: iso(hoursAgo),
    video: null,
    event: {
      id: event.id,
      title: event.title,
      startAt: event.startAt,
      clientName: event.clientName,
    },
    demand: null,
  }
}

/** Aviso de demanda do Kanban (nova demanda / prazo de demanda). */
function buildDemoDemandNotification(
  id: string,
  type: AppNotification['type'],
  demandId: string,
  hoursAgo: number,
  read: boolean,
): AppNotification {
  const demand = demoDemands.find((d) => d.id === demandId)!
  return {
    id,
    type,
    read,
    createdAt: iso(hoursAgo),
    video: null,
    event: null,
    demand: {
      id: demand.id,
      title: demand.title,
      deadline: demand.deadline,
      clientName: demoClients.find((c) => c.id === demand.clientId)?.name ?? null,
    },
  }
}

export const demoNotifications: AppNotification[] = [
  buildDemoRecordingReminder('n0', 'ev-1', 0.5, false),
  buildDemoNotification('n-prazo', 'prazo_proximo', 'rv-02', 0.8, false),
  buildDemoDemandNotification('n-mencao', 'mencao_demanda', 'd1', 2, false),
  buildDemoDemandNotification('n-demanda', 'nova_demanda', 'd1', 3, false),
  buildDemoNotification('n-aguardando', 'aguardando_cliente', 'rv-01', 8, true),
  buildDemoNotification('n1', 'comentario_cliente', 'rv-01', 1, false),
  buildDemoNotification('n2', 'ajuste_solicitado', 'rv-02', 6, false),
  buildDemoNotification('n3', 'avaliacao_cliente', 'rv-01', 20, false),
  buildDemoNotification('n4', 'aprovacao_cliente', 'rv-05', 40, true),
  buildDemoNotification('n5', 'aprovacao_cliente', 'rv-03', 50, true),
]

let demoNotifyIdSeq = 0

// Simula uma notificação chegando com o app aberto (pop-up): a primeira
// consulta marca o relógio e, ~20s depois, entra uma aprovação nova.
let demoIncomingStartedAt: number | null = null
let demoIncomingDelivered = false
export function demoTickIncomingNotification(): void {
  if (demoIncomingDelivered) return
  if (demoIncomingStartedAt === null) {
    demoIncomingStartedAt = Date.now()
    return
  }
  if (Date.now() - demoIncomingStartedAt < 20_000) return
  demoIncomingDelivered = true
  demoNotifications.unshift(buildDemoNotification(`n-live-${Date.now()}`, 'aprovacao_cliente', 'rv-01', 0, false))
}

/** Preferências de e-mail (Configurações → Notificações), mutáveis in-memory. */
export const demoNotificationPreferences: NotificationPreferences = {
  dailyDigest: true,
  immediate: true,
  mutedTypes: [],
}

/**
 * Notifica os integrantes vinculados a uma conta real (`CrewMember.userId`)
 * de uma gravação — os sem `userId` (freelancer, motorista) são ignorados,
 * já que não têm conta pra receber notificação. Cria um `lembrete_gravacao`
 * pra simular o alerta que a pessoa veria no sino (`NotificationBell`).
 */
export function demoNotifyCrew(activityId: string, memberIds: string[]): { notified: number } {
  const event = demoCalendarActivities.find((e) => e.id === activityId)
  if (!event) throw new Error('Evento não encontrado.')
  const linked = memberIds.filter((id) => demoCrewRoster.find((c) => c.id === id)?.userId)
  if (linked.length > 0) {
    demoNotifications.unshift(
      buildDemoRecordingReminder(`n-notify-${++demoNotifyIdSeq}-${Date.now()}`, activityId, 0, false),
    )
  }
  return { notified: linked.length }
}

/**
 * Histórico de notas para a aba "Avaliações" de /relatorios: ~6 meses de
 * notas determinísticas (mesmo resultado a cada carga), incluindo um projeto
 * já excluídos (ex.: "Campanha de Natal") pra mostrar que o histórico fica.
 */
const DEMO_TESTIMONIALS = [
  'A equipe foi muito ágil e o resultado superou nossas expectativas.',
  'Entregaram antes do prazo e acertaram o tom da marca de primeira.',
  null,
  'Adoramos a edição, os seguidores comentaram muito.',
  null,
]

export function demoRatingsReport(range: { from?: string; to?: string }): RatingsReport {
  const questions = demoRatingQuestions().map((q) => ({ id: q.id, text: q.text, order: q.order, active: q.active }))
  const deliveries: {
    videoId: string | null
    videoTitle: string
    projectId: string | null
    projectName: string
    clientId: string | null
    clientName: string
    base: number
  }[] = [
    { videoId: 'rv-05', videoTitle: 'Bastidores hambúrguer artesanal', projectId: 'p2', projectName: 'Combo do mês', clientId: 'c2', clientName: 'Burger House', base: 3 },
    { videoId: 'rv-03', videoTitle: 'Editorial coleção inverno', projectId: null, projectName: 'Coleção inverno', clientId: 'c3', clientName: 'Studio Moda', base: 4 },
    { videoId: 'rv-06', videoTitle: 'Institucional Studio Pilates', projectId: 'p3', projectName: 'Vídeo institucional', clientId: null, clientName: 'Carla (Studio Pilates)', base: 5 },
    { videoId: null, videoTitle: 'Lançamento linha verão', projectId: null, projectName: 'Campanha de verão', clientId: 'c1', clientName: 'Bela Cosméticos', base: 5 },
    { videoId: null, videoTitle: 'Tutorial de maquiagem', projectId: null, projectName: 'Campanha de verão', clientId: 'c1', clientName: 'Bela Cosméticos', base: 4 },
    { videoId: null, videoTitle: 'Teaser combo duplo', projectId: null, projectName: 'Combo de inverno', clientId: 'c2', clientName: 'Burger House', base: 3 },
    { videoId: null, videoTitle: 'Bastidores do desfile', projectId: null, projectName: 'Campanha de Natal', clientId: 'c3', clientName: 'Studio Moda', base: 2 },
    { videoId: null, videoTitle: 'Menu de outono', projectId: null, projectName: 'Cardápio novo', clientId: 'c4', clientName: 'Café Aurora', base: 4 },
  ]
  const ratings: RatingRecord[] = []
  let seed = 7
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280
    return seed / 233280
  }
  for (let month = 0; month < 6; month++) {
    deliveries.forEach((d, i) => {
      // Vídeo que ainda existe é avaliado uma vez só (no mês mais recente);
      // os já excluídos viram uma entrega por mês, cada uma com seu título.
      if (d.videoId && month > 0) return
      if (!d.videoId && (i + month) % 3 === 0 && month > 0) return
      const daysAgo = month * 30 + Math.floor(rand() * 25) + 1
      const createdAt = new Date(Date.now() - daysAgo * 24 * 3600_000).toISOString()
      const video = d.videoId ? demoVideos.find((v) => v.id === d.videoId) : undefined
      const title = video?.title ?? (month === 0 ? d.videoTitle : `${d.videoTitle} — parte ${month + 1}`)
      for (const q of [null, ...questions.filter((qq) => qq.active || month > 2)]) {
        const drift = rand() < 0.25 ? -1 : rand() > 0.85 ? 1 : 0
        const score = Math.min(5, Math.max(1, d.base + drift - (month === 0 && d.base <= 3 ? 1 : 0)))
        ratings.push({
          id: `rt-${month}-${i}-${q?.id ?? 'geral'}`,
          score,
          createdAt,
          questionId: q?.id ?? null,
          videoId: d.videoId,
          projectId: d.projectId,
          clientId: d.clientId,
          videoTitle: title,
          version: d.videoId ? 1 : null,
          posterUrl: video?.posterUrl ?? null,
          projectName: d.projectName,
          clientName: d.clientName,
          deleted: d.videoId === null,
          comment: q === null && score >= 4 ? DEMO_TESTIMONIALS[(i + month) % DEMO_TESTIMONIALS.length] : null,
        })
      }
    })
  }
  const from = range.from ? new Date(range.from).getTime() : -Infinity
  const to = range.to ? new Date(range.to).getTime() : Infinity
  return {
    questions,
    ratings: ratings
      .filter((r) => {
        const t = new Date(r.createdAt).getTime()
        return t >= from && t <= to
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  }
}

/** Perguntas de avaliação da conta (para /configuracoes/perguntas e a tela do cliente). */
export function demoRatingQuestions(): RatingQuestion[] {
  return [
    { id: 'q1', text: 'Iluminação', order: 0, active: true },
    { id: 'q2', text: 'Áudio', order: 1, active: true },
    { id: 'q3', text: 'Enquadramento', order: 2, active: true },
    { id: 'q4', text: 'Ritmo da edição', order: 3, active: false },
  ]
}

/** Comentários de exemplo por vídeo (id). Vídeos sem entrada aqui entram sem comentários. */
function demoCommentsFor(videoId: string): Comment[] {
  switch (videoId) {
    case 'rv-01':
      return [
        { id: 'c1', author: 'Cliente', timestamp: 2, text: 'A abertura ficou ótima! Só deixa a logo aparecer 1s a mais.', audioUrl: null, createdAt: iso(2), authorRole: 'client', parentId: null },
        { id: 'c2', author: 'Cliente', timestamp: 5, text: 'Esse corte está muito rápido, dá pra segurar mais nesse plano?', audioUrl: null, createdAt: iso(2), authorRole: 'client', parentId: null },
        { id: 'c3', author: 'Cliente', timestamp: 8, text: 'Adorei a trilha entrando aqui.', audioUrl: null, createdAt: iso(1), authorRole: 'client', parentId: null },
      ]
    case 'rv-02':
      return [
        { id: 'c4', author: 'Cliente', timestamp: 3, text: 'Dá pra trocar o preço exibido? Mudamos a promoção.', audioUrl: null, createdAt: iso(10), authorRole: 'client', parentId: null },
      ]
    case 'rv-05':
      return [
        { id: 'c5', author: 'Cliente', timestamp: 6, text: 'Ficou show, aprovado!', audioUrl: null, createdAt: iso(40), authorRole: 'client', parentId: null },
      ]
    default:
      return []
  }
}

/**
 * Comentários do canal do cliente feitos nas versões anteriores. Só o rv-01
 * (v2) tem histórico: o pedido de ajuste da v1 e a resposta da agência.
 */
function demoPreviousVersionCommentsFor(videoId: string): PreviousVersionComment[] {
  if (videoId !== 'rv-01') return []
  return [
    { id: 'pc1', author: 'Cliente', timestamp: 1, text: 'A logo está pequena demais na abertura, dá pra aumentar?', audioUrl: null, createdAt: iso(4320), authorRole: 'client', parentId: null, version: 1 },
    { id: 'pc2', author: 'Cliente', timestamp: 6, text: 'Troca a trilha, essa está muito agitada pra marca.', audioUrl: null, createdAt: iso(4300), authorRole: 'client', parentId: null, version: 1 },
    { id: 'pc3', author: 'Visitante (exemplo)', timestamp: 6, text: 'Combinado, trocamos por uma mais suave na próxima versão.', audioUrl: null, createdAt: iso(4200), authorRole: 'agency', parentId: null, version: 1 },
  ]
}

/** Outros vídeos do mesmo cliente (o atual incluso), para a fila de swipe estilo Reels. */
function demoQueueFor(clientName: string): QueueVideoItem[] {
  return demoVideos
    .filter((v) => v.clientName === clientName)
    .map((v) => ({
      link: v.publicLink ?? '',
      title: v.title,
      posterUrl: v.posterUrl,
      status: v.status,
    }))
}

/**
 * Tela pública de exemplo, com vídeo real reproduzível, comentários e notas.
 * `link` seleciona qual vídeo de exemplo mostrar (default: o primeiro, /v/demo);
 * os demais vídeos do mesmo cliente formam a fila de swipe da aba Reels.
 */
export function demoPublicVideo(link: string = DEMO_LINK): PublicVideo {
  const match = demoVideos.find((v) => v.publicLink === link) ?? demoVideos[0]
  const video: Video = {
    ...match,
    duration: 10,
    url: match.fileRemovedAt ? null : DEMO_SAMPLE_URL,
    originalUrl: match.fileRemovedAt ? null : DEMO_SAMPLE_URL,
    deadline: null, // prazo é interno à agência — nunca exposto na tela pública
  }
  const project = demoProjects.find((p) => p.id === match.projectId)
  // Vídeo demo só guarda `clientName` (string livre) — casa com `demoClients`
  // pelo nome pra alimentar a foto/legenda configuradas pelo owner no modo Reels.
  const client = demoClients.find((c) => c.name === match.clientName) ?? null
  return {
    video,
    comments: demoCommentsFor(match.id),
    previousVersionComments: demoPreviousVersionCommentsFor(match.id),
    ratings: [],
    ratingQuestions: demoRatingQuestions().filter((q) => q.active),
    overallRating: null,
    projectName: project?.name ?? null,
    // branding null → tela pública usa o logo padrão do sistema (fallback).
    branding: null,
    queue: demoQueueFor(match.clientName),
    clientPhotoUrl: client?.photoUrl ?? null,
    clientDescription: client?.description ?? null,
  }
}

/** Galeria pública de exemplo (um link só listando todos os vídeos do projeto). */
export function demoProjectGallery(link: string): ProjectGallery {
  const project = demoProjects.find((p) => p.publicLink === link) ?? demoProjects[0]
  const allVideos: GalleryVideoItem[] = demoVideosForProject(project.id).map((v) => ({
    id: v.id,
    videoPaiId: v.videoPaiId,
    link: v.publicLink ?? '',
    title: v.title,
    posterUrl: v.posterUrl,
    status: v.status,
    processingStatus: v.processingStatus,
    version: v.version,
    createdAt: v.createdAt,
    fileRemovedAt: v.fileRemovedAt ?? null,
  }))
  // Mesma regra da galeria pública real: um vídeo substituído por uma nova
  // versão (videoPaiId de outro item aponta pra ele) não deve aparecer.
  const supersededIds = new Set<string>()
  for (const v of allVideos) if (v.videoPaiId) supersededIds.add(v.videoPaiId)
  const videos = allVideos.filter((v) => !supersededIds.has(v.id))
  return {
    projectName: project.name,
    clientName: project.client?.name ?? project.contactName ?? '',
    // A agência demo nunca tem branding configurado nestes fixtures; se o
    // cliente do projeto tiver marca própria (ex: c1/Bela Cosméticos), ela
    // aparece aqui — mesma regra de sobreposição de `resolveBranding`.
    branding: project.client?.branding ?? null,
    videos,
  }
}

/* ------------------------------ portfólios -------------------------------- */

let portfolioIdSeq = 0
let portfolioVideoIdSeq = 0

export const demoPortfolioCategories: PortfolioCategory[] = [
  // 'Vídeo' tem capa própria (é a aba com mais de um álbum, o caso que motivou
  // a feature); 'Fotos' fica sem, exercitando o fallback da capa do 1º álbum.
  { id: 'pfc-foto', name: 'Fotos', order: 0, coverUrl: null },
  { id: 'pfc-video', name: 'Vídeo', order: 1, coverUrl: '/videos/reel-food.png' },
]

export const demoPortfolioProfile: PortfolioProfile = {
  photoUrl: null,
  coverUrl: '/videos/reel-fashion.png',
  bio: 'Produzimos vídeos e fotos para marcas que querem se destacar nas redes — do roteiro à entrega, sem dor de cabeça.',
  links: [
    { id: 'pfl1', label: 'Site', url: 'https://exemplo.com' },
    { id: 'pfl2', label: 'Instagram', url: 'https://instagram.com/exemplo' },
    { id: 'pfl3', label: 'WhatsApp', url: 'https://wa.me/5511999999999' },
  ],
  hubLink: 'demo-agencia',
  templateId: null,
}

export const demoPortfolios: Portfolio[] = [
  {
    id: 'pf1',
    name: 'Reels para redes sociais',
    description: 'Seleção de reels de curta duração feitos para clientes de e-commerce e beleza.',
    link: 'demo-reels',
    categoryId: 'pfc-video',
    coverUrl: '/videos/reel-cosmetics.png',
    // Álbum personalizado pra Bela Cosméticos — exercita o logo no hover
    // do card na vitrine (demoPublicPortfolioHub, abaixo).
    clientId: 'c1',
    videos: [
      {
        id: 'pfv1',
        mediaType: 'video',
        title: 'Reel lançamento batom matte',
        description: 'Case para Bela Cosméticos — lançamento de produto.',
        videoUrl: DEMO_SAMPLE_URL,
        posterUrl: '/videos/reel-cosmetics.png',
        processingStatus: 'pronto',
        order: 0,
        highlighted: true,
        createdAt: iso(200),
      },
      {
        id: 'pfv2',
        mediaType: 'video',
        title: 'Reel promoção de verão',
        description: 'Case para Moda Rara — campanha sazonal.',
        videoUrl: DEMO_SAMPLE_URL,
        posterUrl: '/videos/reel-fashion.png',
        processingStatus: 'pronto',
        order: 1,
        highlighted: false,
        createdAt: iso(150),
      },
      {
        id: 'pfv4',
        mediaType: 'foto',
        title: 'Still campanha batom matte',
        description: 'Foto still usada nos stories da campanha.',
        videoUrl: null,
        posterUrl: '/videos/reel-cosmetics.png',
        processingStatus: 'pronto',
        order: 2,
        highlighted: false,
        createdAt: iso(140),
      },
      {
        id: 'pfv5',
        mediaType: 'design',
        title: 'Arte para carrossel de lançamento',
        description: 'Peça gráfica usada no post de anúncio do produto.',
        videoUrl: null,
        posterUrl: '/videos/reel-cosmetics.png',
        processingStatus: 'pronto',
        order: 3,
        highlighted: false,
        createdAt: iso(130),
      },
    ],
    createdAt: iso(300),
    updatedAt: iso(150),
  },
  {
    id: 'pf2',
    name: 'Institucionais',
    description: null,
    link: 'demo-institucional',
    categoryId: 'pfc-video',
    coverUrl: '/videos/reel-food.png',
    clientId: null,
    videos: [
      {
        id: 'pfv3',
        mediaType: 'video',
        title: 'Institucional restaurante',
        description: null,
        videoUrl: DEMO_SAMPLE_URL,
        posterUrl: '/videos/reel-food.png',
        processingStatus: 'pronto',
        order: 0,
        highlighted: true,
        createdAt: iso(80),
      },
    ],
    createdAt: iso(100),
    updatedAt: iso(80),
  },
]

export function isDemoPortfolioLink(link: string): boolean {
  return demoPortfolios.some((p) => p.link === link)
}

/** Portfólio público de exemplo (rota /p/:link). */
export function demoPublicPortfolio(link: string): PublicPortfolio {
  const portfolio = demoPortfolios.find((p) => p.link === link) ?? demoPortfolios[0]
  const client = portfolio.clientId ? demoClients.find((c) => c.id === portfolio.clientId) : null
  return {
    name: portfolio.name,
    description: portfolio.description,
    // Sem cliente associado (o caso comum), usa o logo padrão do sistema.
    // Associado a um cliente com marca própria, a marca dele sobrepõe.
    branding: client?.branding ?? null,
    videos: [...portfolio.videos].sort((a, b) => a.order - b.order),
  }
}

export function demoCreatePortfolio(input: {
  name: string
  description?: string
  categoryId?: string | null
}): Portfolio {
  const created: Portfolio = {
    id: `pf-${++portfolioIdSeq}-${Date.now()}`,
    name: input.name,
    description: input.description ?? null,
    link: `demo-portfolio-${portfolioIdSeq}`,
    categoryId: input.categoryId ?? null,
    coverUrl: null,
    clientId: null,
    videos: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  demoPortfolios.push(created)
  return created
}

export function demoUpdatePortfolio(
  id: string,
  input: {
    name?: string
    description?: string | null
    categoryId?: string | null
    coverUrl?: string | null
    clientId?: string | null
  },
): Portfolio {
  const found = demoPortfolios.find((p) => p.id === id)
  if (!found) throw new Error('Portfólio não encontrado.')
  if (input.name !== undefined) found.name = input.name
  if (input.description !== undefined) found.description = input.description
  if (input.categoryId !== undefined) found.categoryId = input.categoryId
  if (input.coverUrl !== undefined) found.coverUrl = input.coverUrl
  if (input.clientId !== undefined) found.clientId = input.clientId
  found.updatedAt = new Date().toISOString()
  return found
}

export function demoDeletePortfolio(id: string): void {
  const idx = demoPortfolios.findIndex((p) => p.id === id)
  if (idx !== -1) demoPortfolios.splice(idx, 1)
}

export function demoUpdatePortfolioProfilePhoto(photoUrl: string | null): PortfolioProfile {
  demoPortfolioProfile.photoUrl = photoUrl
  return demoPortfolioProfile
}

export function demoUpdatePortfolioProfileCover(coverUrl: string | null): PortfolioProfile {
  demoPortfolioProfile.coverUrl = coverUrl
  return demoPortfolioProfile
}

let portfolioLinkIdSeq = 0

export function demoUpdatePortfolioProfile(input: {
  bio?: string | null
  links?: { label: string; url: string }[]
  templateId?: PortfolioTemplateId | null
}): PortfolioProfile {
  if (input.bio !== undefined) demoPortfolioProfile.bio = input.bio
  if (input.links !== undefined) {
    demoPortfolioProfile.links = input.links.map(
      (l): PortfolioLink => ({ id: `pfl-${++portfolioLinkIdSeq}-${Date.now()}`, label: l.label, url: l.url }),
    )
  }
  if (input.templateId !== undefined) demoPortfolioProfile.templateId = input.templateId
  return demoPortfolioProfile
}

let portfolioCategoryIdSeq = 0

export function demoCreateCategory(input: { name: string }): PortfolioCategory {
  const created: PortfolioCategory = {
    id: `pfc-${++portfolioCategoryIdSeq}-${Date.now()}`,
    name: input.name,
    order: demoPortfolioCategories.length,
    coverUrl: null,
  }
  demoPortfolioCategories.push(created)
  return created
}

export function demoUpdateCategory(
  id: string,
  input: { name?: string; coverUrl?: string | null },
): PortfolioCategory {
  const found = demoPortfolioCategories.find((c) => c.id === id)
  if (!found) throw new Error('Categoria não encontrada.')
  if (input.name !== undefined) found.name = input.name
  if (input.coverUrl !== undefined) found.coverUrl = input.coverUrl
  return found
}

/** Exclui a categoria — os álbuns associados ficam "Sem categoria" (categoryId: null), não são apagados. */
export function demoRemoveCategory(id: string): void {
  const idx = demoPortfolioCategories.findIndex((c) => c.id === id)
  if (idx !== -1) demoPortfolioCategories.splice(idx, 1)
  for (const p of demoPortfolios) if (p.categoryId === id) p.categoryId = null
}

export function demoReorderCategories(orderedIds: string[]): PortfolioCategory[] {
  const byId = new Map(demoPortfolioCategories.map((c) => [c.id, c]))
  const reordered = orderedIds.map((id, i) => {
    const c = byId.get(id)
    if (!c) throw new Error('Categoria não encontrada.')
    return { ...c, order: i }
  })
  demoPortfolioCategories.splice(0, demoPortfolioCategories.length, ...reordered)
  return demoPortfolioCategories
}

export function isDemoHubLink(link: string): boolean {
  return link === demoPortfolioProfile.hubLink
}

/** Tipo de mídia predominante (maioria simples) entre os itens de um álbum. */
function dominantMediaType(videos: PortfolioItem[]): PortfolioItemMediaType {
  const counts: Record<PortfolioItemMediaType, number> = { video: 0, foto: 0, design: 0 }
  for (const v of videos) counts[v.mediaType]++
  return (Object.keys(counts) as PortfolioItemMediaType[]).reduce((best, type) =>
    counts[type] > counts[best] ? type : best,
  )
}

/** Hub público de exemplo (rota /portfolio/:hubLink): agrupa os portfólios demo pelas categorias demo. */
export function demoPublicPortfolioHub(): PublicPortfolioHub {
  const sortedCategories = [...demoPortfolioCategories].sort((a, b) => a.order - b.order)
  return {
    agencyName: null,
    photoUrl: demoPortfolioProfile.photoUrl,
    coverUrl: demoPortfolioProfile.coverUrl,
    bio: demoPortfolioProfile.bio,
    links: demoPortfolioProfile.links,
    // branding null → sem logo próprio, a sidebar não mostra nenhuma marca
    // (nem o fallback "CHECK" — essa vitrine é do cliente, não da CHECK).
    branding: null,
    templateId: demoPortfolioProfile.templateId,
    categories: sortedCategories
      .map((c) => ({
        id: c.id,
        name: c.name,
        coverUrl: c.coverUrl,
        portfolios: demoPortfolios
          .filter((p) => p.categoryId === c.id && p.videos.length > 0)
          .map((p) => ({
            id: p.id,
            name: p.name,
            description: p.description,
            link: p.link,
            coverUrl: p.coverUrl,
            mediaType: dominantMediaType(p.videos),
            logoUrl: (p.clientId ? demoClients.find((c) => c.id === p.clientId) : null)?.branding?.logoUrl ?? null,
          })),
      }))
      .filter((c) => c.portfolios.length > 0),
  }
}

function touchPortfolioCover(portfolio: Portfolio) {
  if (portfolio.coverUrl) return
  const sorted = [...portfolio.videos].sort((a, b) => a.order - b.order)
  portfolio.coverUrl = sorted[0]?.posterUrl ?? null
  portfolio.updatedAt = new Date().toISOString()
}

export function demoAddExistingPortfolioVideo(
  portfolioId: string,
  videoId: string,
  input: { title?: string; description?: string },
): Portfolio {
  const portfolio = demoPortfolios.find((p) => p.id === portfolioId)
  if (!portfolio) throw new Error('Portfólio não encontrado.')
  const source = demoVideos.find((v) => v.id === videoId)
  const item: PortfolioItem = {
    id: `pfv-${++portfolioVideoIdSeq}-${Date.now()}`,
    mediaType: 'video',
    title: input.title || source?.title || 'Sem título',
    description: input.description ?? null,
    videoUrl: DEMO_SAMPLE_URL,
    posterUrl: source?.posterUrl ?? null,
    processingStatus: 'pronto',
    order: portfolio.videos.length,
    highlighted: false,
    createdAt: new Date().toISOString(),
  }
  portfolio.videos.push(item)
  touchPortfolioCover(portfolio)
  return portfolio
}

export function demoAddUploadedPortfolioVideo(
  portfolioId: string,
  input: {
    mediaType: PortfolioItemMediaType
    title: string
    description: string | null
    videoUrl: string | null
    posterUrl: string | null
  },
): Portfolio {
  const portfolio = demoPortfolios.find((p) => p.id === portfolioId)
  if (!portfolio) throw new Error('Portfólio não encontrado.')
  const item: PortfolioItem = {
    id: `pfv-${++portfolioVideoIdSeq}-${Date.now()}`,
    mediaType: input.mediaType,
    title: input.title,
    description: input.description,
    videoUrl: input.videoUrl,
    posterUrl: input.posterUrl,
    processingStatus: 'pronto',
    order: portfolio.videos.length,
    highlighted: false,
    createdAt: new Date().toISOString(),
  }
  portfolio.videos.push(item)
  touchPortfolioCover(portfolio)
  return portfolio
}

export function demoUpdatePortfolioVideo(
  portfolioId: string,
  videoId: string,
  input: { title?: string; description?: string | null; highlighted?: boolean },
): Portfolio {
  const portfolio = demoPortfolios.find((p) => p.id === portfolioId)
  if (!portfolio) throw new Error('Portfólio não encontrado.')
  const item = portfolio.videos.find((v) => v.id === videoId)
  if (item) {
    if (input.title !== undefined) item.title = input.title
    if (input.description !== undefined) item.description = input.description
    if (input.highlighted !== undefined) item.highlighted = input.highlighted
  }
  portfolio.updatedAt = new Date().toISOString()
  return portfolio
}

export function demoRemovePortfolioVideo(portfolioId: string, videoId: string): Portfolio {
  const portfolio = demoPortfolios.find((p) => p.id === portfolioId)
  if (!portfolio) throw new Error('Portfólio não encontrado.')
  portfolio.videos = portfolio.videos.filter((v) => v.id !== videoId)
  portfolio.videos.forEach((v, i) => (v.order = i))
  touchPortfolioCover(portfolio)
  return portfolio
}

export function demoReorderPortfolioVideos(portfolioId: string, orderedVideoIds: string[]): Portfolio {
  const portfolio = demoPortfolios.find((p) => p.id === portfolioId)
  if (!portfolio) throw new Error('Portfólio não encontrado.')
  const byId = new Map(portfolio.videos.map((v) => [v.id, v]))
  portfolio.videos = orderedVideoIds.map((id, i) => {
    const v = byId.get(id)
    if (!v) throw new Error('Vídeo do portfólio não encontrado.')
    return { ...v, order: i }
  })
  touchPortfolioCover(portfolio)
  return portfolio
}

export const demoAdminUsers: AdminUser[] = [
  { id: 'demo-user', name: 'Visitante (exemplo)', email: 'demonstracao@checkprod.com.br', role: 'admin', teamRole: 'owner', photoUrl: null, status: 'active', createdAt: iso(240), plan: 'agencia' },
  { id: 'u2', name: 'Marina Alves', email: 'marina@agencia.com', role: 'user', teamRole: 'editor', photoUrl: null, status: 'active', createdAt: iso(200) },
  { id: 'u3', name: 'Rafael Souza', email: 'rafael@agencia.com', role: 'user', teamRole: 'editor', photoUrl: null, status: 'suspended', createdAt: iso(120) },
  { id: 'u4', name: 'Bruno Lima', email: 'bruno@agencia.com', role: 'user', teamRole: 'editor', photoUrl: null, status: 'inactive', createdAt: iso(60) },
]

export const demoMetrics: AdminMetrics = {
  totalUsers: demoAdminUsers.length,
  totalVideos: demoVideos.length,
  pendingVideos: demoVideos.filter((v) => v.status === 'pendente').length,
  approvedVideos: demoVideos.filter((v) => v.status === 'aprovado').length,
}

/** Painel do super admin com agências fictícias cobrindo todas as situações. */
export function demoAdminDashboard(): AdminDashboard {
  const now = Date.now()
  const day = 86_400_000
  const iso = (d: number) => new Date(now - d * day).toISOString()
  const ymd = (d: number) => iso(d).slice(0, 10)
  const nomes = ['Estúdio Norte', 'Lume Filmes', 'Pixel & Co', 'Agência Brava', 'Casa Frame', 'Ritmo Vídeos', 'Olho Mágico', 'Corte Seco', 'Trama Digital', 'Moov Studio']
  const sit: AdminAccountRow['situacao'][] = ['pagante', 'pagante', 'inadimplente', 'pagante', 'checkout_pendente', 'gratis', 'cortesia', 'pagante', 'gratis', 'inadimplente']
  const contas: AdminAccountRow[] = nomes.map((agencia, i) => {
    const situacao = sit[i]
    const pago = situacao === 'pagante' || situacao === 'inadimplente' || situacao === 'checkout_pendente'
    const contratado = pago ? (i % 3 === 0 ? 'agencia' : 'pro') : null
    const anual = i === 7
    const valorCiclo = contratado === 'agencia' ? (anual ? 1488 : 149) : contratado === 'pro' ? (anual ? 684 : 69) : 0
    return {
      id: `demo-conta-${i}`,
      agencia,
      owner: { id: `demo-dono-${i}`, nome: `Responsável ${i + 1}`, email: `contato${i + 1}@exemplo.com`, status: 'ativo', emailConfirmado: i % 4 !== 3, login: i % 3 === 0 ? 'google' : 'email' },
      plano: situacao === 'pagante' ? contratado! : situacao === 'cortesia' ? 'pro' : 'free',
      planoContratado: contratado,
      ciclo: contratado ? (anual ? 'YEARLY' : 'MONTHLY') : null,
      valorCiclo,
      valorMensal: anual ? Math.round((valorCiclo / 12) * 100) / 100 : valorCiclo,
      situacao,
      emAberto: situacao === 'inadimplente' ? valorCiclo * 2 : 0,
      criadoEm: iso(3 + i * 9),
      ultimoAcesso: iso(i),
      clientes: 2 + i,
      projetos: 4 + i * 2,
      membros: 1 + (i % 3),
      videos: 10 + i * 7,
    }
  })
  const pagantes = contas.filter((c) => c.situacao === 'pagante')
  const mrr = pagantes.reduce((s, c) => s + c.valorMensal, 0)
  const meses = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(now)
    d.setDate(15)
    d.setMonth(d.getMonth() - (11 - i))
    return d.toISOString().slice(0, 7)
  })
  const count = <K extends string>(key: (c: AdminAccountRow) => K) =>
    contas.reduce<Partial<Record<K, number>>>((acc, c) => ({ ...acc, [key(c)]: (acc[key(c)] ?? 0) + 1 }), {})
  return {
    geradoEm: new Date(now).toISOString(),
    inscricoes: {
      total: contas.length,
      hoje: 1,
      ultimos7: 2,
      ultimos30: 4,
      mesAtual: 3,
      mesAnterior: 2,
      emailConfirmado: contas.filter((c) => c.owner?.emailConfirmado).length,
      porDia: Array.from({ length: 90 }, (_, i) => ({ dia: ymd(89 - i), total: (i * 7) % 5 === 0 ? 1 : (i * 3) % 11 === 0 ? 2 : 0 })),
      porMes: meses.map((mes, i) => ({ mes, total: i < 6 ? 0 : i - 4 })),
    },
    planos: count((c) => c.plano),
    situacoes: count((c) => c.situacao),
    financeiro: {
      mrr,
      arr: mrr * 12,
      assinantes: pagantes.length,
      ticketMedio: pagantes.length ? Math.round((mrr / pagantes.length) * 100) / 100 : 0,
      mrrEmRisco: contas.filter((c) => c.situacao === 'inadimplente').reduce((s, c) => s + c.valorMensal, 0),
      porPlano: (['portfolio', 'pro', 'agencia'] as const).map((plano) => {
        const p = pagantes.filter((c) => c.planoContratado === plano)
        return { plano, assinantes: p.length, mensais: p.filter((c) => c.ciclo === 'MONTHLY').length, anuais: p.filter((c) => c.ciclo === 'YEARLY').length, mrr: p.reduce((s, c) => s + c.valorMensal, 0) }
      }),
      asaas: {
        disponivel: true,
        erro: null,
        saldo: 812.4,
        recebidoMes: 287,
        recebidoMesAnterior: 218,
        aReceber: 149,
        vencido: 436,
        receitaPorMes: meses.map((mes, i) => ({ mes, total: i < 6 ? 0 : 69 * (i - 5) + (i > 8 ? 149 : 0) })),
      },
      ultimosPagamentos: pagantes.map((c, i) => ({
        id: `demo-pay-${i}`,
        contaId: c.id,
        agencia: c.agencia,
        valor: c.valorCiclo,
        liquido: Math.round(c.valorCiclo * 0.97 * 100) / 100,
        data: ymd(i * 4 + 1),
        forma: 'CREDIT_CARD',
        descricao: `Check ${c.planoContratado}`,
        status: 'CONFIRMED',
      })),
    },
    inadimplentes: contas
      .filter((c) => c.situacao === 'inadimplente')
      .map((c, i) => ({
        contaId: c.id,
        agencia: c.agencia,
        nome: c.owner?.nome ?? null,
        email: c.owner?.email ?? null,
        plano: c.planoContratado,
        ciclo: c.ciclo,
        valor: c.emAberto,
        cobrancas: 2,
        vencimento: ymd(38 - i * 20),
        diasAtraso: 38 - i * 20,
        linkFatura: null,
        ultimoAcesso: c.ultimoAcesso,
      })),
    usuarios: { total: 24, suspensos: 0, ativos7d: 7, ativos30d: 9 },
    contas,
  }
}

/** Usuário demo + branding (para /configuracoes). Sem logo por padrão. */
export function demoMe(): User {
  return { ...demoUser, branding: null }
}

/**
 * Plano "comprado" no modo demo, persistido em localStorage (não em memória)
 * — o checkout de verdade faz um hard navigate (`window.location.href`) pra
 * tela de retorno, o que recarrega a página e zeraria qualquer estado só em
 * memória. Isso permite testar o checkout/cancelamento sem backend:
 * `billingService.checkout`/`cancel` chamam `demoSetPlan` e a tela de "Meu
 * Plano" reage exatamente como reagiria a um `GET /plans/me` de verdade.
 * Ausente = ainda não mexeu em nada, cai no padrão (Agência plenamente
 * liberado, pra não deixar o tour quebrado com os fixtures existentes de
 * 4 clientes/vários vídeos).
 */
function readDemoPlan(): PlanId | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(DEMO_PLAN_KEY)
    return raw === 'portfolio' || raw === 'free' || raw === 'pro' || raw === 'agencia' ? raw : null
  } catch {
    return null
  }
}

export function demoSetPlan(plan: PlanId): void {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(DEMO_PLAN_KEY, plan)
}

const DEMO_PLAN_LIMITS: Record<PlanId, PlanStatus['limits']> = {
  portfolio: {
    maxClients: 0,
    maxVideosPerMonth: 0,
    maxRatingQuestions: 0,
    maxExtraEditors: 0,
    whiteLabel: false,
    pdfReports: false,
    priorityQueue: false,
    teamPerformance: false,
    publishContent: false,
    storageGb: 10,
  },
  free: {
    maxClients: 1,
    maxVideosPerMonth: 10,
    maxRatingQuestions: 3,
    maxExtraEditors: 0,
    whiteLabel: false,
    pdfReports: false,
    priorityQueue: false,
    teamPerformance: false,
    publishContent: false,
    storageGb: 5,
  },
  pro: {
    maxClients: 8,
    maxVideosPerMonth: 100,
    maxRatingQuestions: null,
    maxExtraEditors: 2,
    whiteLabel: true,
    pdfReports: true,
    priorityQueue: false,
    teamPerformance: false,
    publishContent: true,
    storageGb: 100,
  },
  agencia: {
    maxClients: 30,
    maxVideosPerMonth: 500,
    maxRatingQuestions: null,
    maxExtraEditors: 7,
    whiteLabel: true,
    pdfReports: true,
    priorityQueue: true,
    teamPerformance: true,
    publishContent: true,
    storageGb: 500,
  },
}

/**
 * Uso calculado a partir dos arrays de demo só por realismo nas barras de
 * "Meu Plano" — não há enforcement de limite simulado nos `create()` de
 * demo, então usar um plano baixo (ex: Free) pode legitimamente mostrar
 * eixos "estourados" se os fixtures já tiverem mais do que o teto.
 */
export function demoPlanStatus(): PlanStatus {
  const purchased = readDemoPlan()
  const plan = purchased ?? 'agencia'
  return {
    plan,
    subscription: purchased && purchased !== 'free' ? { active: true, cycle: 'MONTHLY', suspended: false } : null,
    limits: DEMO_PLAN_LIMITS[plan],
    usage: {
      clients: demoClients.length,
      extraEditors: demoTeamMembers().filter(
        (m) => m.teamRole === 'editor' && m.status === 'active',
      ).length,
      videosThisMonth: demoVideos.length,
      ratingQuestions: demoRatingQuestions().filter((q) => q.active).length,
    },
  }
}

/**
 * Conexão "ativa" do Google Drive no modo demo, persistida em localStorage
 * pelo mesmo motivo do plano (ver `demoSetPlan` acima): não há redirect OAuth
 * de verdade em modo demo, então `GoogleDriveCard` simula a conexão local e
 * imediatamente em vez de navegar pra fora do app.
 */
function readDemoGoogleDriveConnected(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return window.localStorage.getItem(DEMO_GOOGLE_DRIVE_KEY) === '1'
  } catch {
    return false
  }
}

export function demoSetGoogleDriveConnected(connected: boolean): void {
  if (typeof window === 'undefined') return
  if (connected) window.localStorage.setItem(DEMO_GOOGLE_DRIVE_KEY, '1')
  else window.localStorage.removeItem(DEMO_GOOGLE_DRIVE_KEY)
}

export function demoGoogleDriveStatus(): GoogleDriveStatus {
  const connected = readDemoGoogleDriveConnected()
  return { connected, email: connected ? demoUser.email : null }
}

/** Conexão pessoal com o Google Agenda no demo — mesma ideia do Drive acima. */
export function demoSetGoogleCalendarConnected(connected: boolean): void {
  if (typeof window === 'undefined') return
  try {
    if (connected) window.localStorage.setItem(DEMO_GOOGLE_CALENDAR_KEY, '1')
    else window.localStorage.removeItem(DEMO_GOOGLE_CALENDAR_KEY)
  } catch {
    // sem storage: o demo só não lembra a conexão
  }
}

export function demoGoogleCalendarStatus(): GoogleDriveStatus {
  let connected = false
  try {
    connected =
      typeof window !== 'undefined' && window.localStorage.getItem(DEMO_GOOGLE_CALENDAR_KEY) === '1'
  } catch {
    connected = false
  }
  return { connected, email: connected ? demoUser.email : null }
}

/** Remove um nome do roster da equipe e de toda atividade em que ele estava. */
export function demoRemoveCrewMember(id: string): void {
  const idx = demoCrewRoster.findIndex((c) => c.id === id)
  if (idx !== -1) demoCrewRoster.splice(idx, 1)
  for (const ev of demoCalendarActivities) ev.crew = ev.crew.filter((c) => c.id !== id)
}

const demoDriveFiles: (GoogleDriveItem & { parentId?: string })[] = [
  {
    id: 'gd-1',
    name: 'Bela Cosméticos — Campanha Verão',
    mimeType: 'application/vnd.google-apps.folder',
    isFolder: true,
    iconLink: null,
    webViewLink: null,
    sizeBytes: null,
  },
  {
    id: 'gd-2',
    name: 'briefing-final.pdf',
    mimeType: 'application/pdf',
    isFolder: false,
    iconLink: null,
    webViewLink: null,
    sizeBytes: null,
  },
  {
    id: 'gd-3',
    name: 'roteiro-v3.docx',
    mimeType: 'application/vnd.google-apps.document',
    isFolder: false,
    iconLink: null,
    webViewLink: null,
    sizeBytes: null,
  },
  {
    id: 'gd-4',
    name: 'Brutos — dia 1',
    mimeType: 'application/vnd.google-apps.folder',
    isFolder: true,
    iconLink: null,
    webViewLink: null,
    sizeBytes: null,
    parentId: 'gd-1',
  },
  {
    id: 'gd-5',
    name: 'moodboard.png',
    mimeType: 'image/png',
    isFolder: false,
    iconLink: null,
    webViewLink: null,
    sizeBytes: 2_400_000,
    parentId: 'gd-1',
  },
  {
    id: 'gd-6',
    name: 'reel-verao-final.mp4',
    mimeType: 'video/mp4',
    isFolder: false,
    iconLink: null,
    webViewLink: null,
    sizeBytes: 184_000_000,
    parentId: 'gd-1',
  },
  {
    id: 'gd-7',
    name: 'teaser-blush-v2.mov',
    mimeType: 'video/quicktime',
    isFolder: false,
    iconLink: null,
    webViewLink: null,
    sizeBytes: 96_000_000,
    parentId: 'gd-4',
  },
]

/** Imports simulados: o progresso anda com o tempo desde o início. */
const demoDriveImports = new Map<string, { startedAt: number; name: string }>()
const DEMO_IMPORT_MS = 3500

export function demoStartDriveImport(input: { googleFileId: string; name?: string }): DriveImport {
  const importId = `demo-import-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  const file = demoDriveFiles.find((f) => f.id === input.googleFileId)
  demoDriveImports.set(importId, { startedAt: Date.now(), name: input.name || file?.name || 'Vídeo do Drive' })
  return { importId, status: 'na_fila', progress: 0, videoId: null, error: null }
}

export function demoDriveImportStatus(importId: string): DriveImport {
  const entry = demoDriveImports.get(importId)
  if (!entry) return { importId, status: 'erro', progress: 0, videoId: null, error: 'Importação não encontrada' }
  const pct = Math.min(100, Math.round(((Date.now() - entry.startedAt) / DEMO_IMPORT_MS) * 100))
  return pct >= 100
    ? { importId, status: 'concluido', progress: 100, videoId: demoVideos[0]?.id ?? null, error: null }
    : { importId, status: 'importando', progress: pct, videoId: null, error: null }
}

/** Navegação do Drive no demo: raiz, conteúdo de uma pasta ou busca por nome. */
export function demoGoogleDriveItems(query?: { q?: string; parentId?: string }): GoogleDriveItem[] {
  const q = query?.q?.trim().toLowerCase()
  return demoDriveFiles
    .filter((f) =>
      q ? f.name.toLowerCase().includes(q) : (f.parentId ?? null) === (query?.parentId ?? null),
    )
    .map(({ parentId: _parentId, ...item }) => item)
}

const demoProjectDriveLinks: Record<string, ProjectDriveItem[]> = {
  p1: [
    {
      id: 'pdi-1',
      googleFileId: 'gd-1',
      name: 'Bela Cosméticos — Campanha Verão',
      mimeType: 'application/vnd.google-apps.folder',
      isFolder: true,
      webViewLink: null,
      linkedAt: '2026-11-03T14:00:00.000Z',
      linkedByName: 'Você',
    },
  ],
}

export function demoProjectDriveItems(projectId: string): ProjectDriveItem[] {
  return [...(demoProjectDriveLinks[projectId] ?? [])]
}

export function demoLinkProjectDriveItem(projectId: string, item: GoogleDriveItem): ProjectDriveItem {
  const list = (demoProjectDriveLinks[projectId] ??= [])
  const existing = list.find((l) => l.googleFileId === item.id)
  if (existing) return existing
  const linked: ProjectDriveItem = {
    id: `pdi-${Date.now()}`,
    googleFileId: item.id,
    name: item.name,
    mimeType: item.mimeType,
    isFolder: item.isFolder,
    webViewLink: item.webViewLink,
    linkedAt: new Date().toISOString(),
    linkedByName: 'Você',
  }
  list.unshift(linked)
  return linked
}

export function demoUnlinkProjectDriveItem(projectId: string, itemId: string): void {
  const list = demoProjectDriveLinks[projectId]
  if (!list) return
  const idx = list.findIndex((l) => l.id === itemId)
  if (idx !== -1) list.splice(idx, 1)
}

/* ----------------------- canais interno / cliente ------------------------ */

/**
 * Comentários do canal interno (só agência), com thread: o comentário do editor
 * tem uma resposta do owner (parentId aponta pro comentário-pai).
 */
export function demoInternalComments(_videoId: string): Comment[] {
  return [
    {
      id: 'ic1',
      author: 'Marina Alves',
      timestamp: 3,
      text: 'Renderizei numa qualidade menor pra aprovar rápido — subo a final depois. Ok?',
      audioUrl: null,
      createdAt: iso(5),
      authorRole: 'editor',
      parentId: null,
    },
    {
      id: 'ic1-r1',
      author: 'Visitante (exemplo)',
      timestamp: 3,
      text: 'Pode subir a final. Só confirma o LUT antes de mandar pro cliente.',
      audioUrl: null,
      createdAt: iso(4),
      authorRole: 'owner',
      parentId: 'ic1',
    },
    {
      id: 'ic2',
      author: 'Visitante (exemplo)',
      timestamp: 9,
      text: 'Aqui o corte ficou seco. Vamos adicionar um crossfade de 4 frames.',
      audioUrl: null,
      createdAt: iso(2),
      authorRole: 'owner',
      parentId: null,
    },
  ]
}

/** Canal interno das versões anteriores — só o rv-01 (v2) tem histórico. */
export function demoInternalPreviousVersionComments(videoId: string): PreviousVersionComment[] {
  if (videoId !== 'rv-01') return []
  return [
    {
      id: 'ipc1',
      author: 'Marina Alves',
      timestamp: 6,
      text: 'Cliente pediu trilha mais calma. Separei três opções na pasta do projeto.',
      audioUrl: null,
      createdAt: iso(4100),
      authorRole: 'editor',
      parentId: null,
      version: 1,
    },
  ]
}

/**
 * Canal do cliente na visão da agência (por id de vídeo). Reaproveita a tela
 * pública de exemplo e injeta uma resposta da agência já publicada, para
 * mostrar a diferenciação visual ("Resposta da agência").
 */
export function demoClientChannel(_videoId: string): PublicVideo {
  const base = demoPublicVideo()
  const agencyReply: Comment = {
    id: 'ag1',
    author: 'Visitante (exemplo)',
    timestamp: 5,
    text: 'Boa! Já seguramos esse plano por mais 1s na nova versão. 🙌',
    audioUrl: null,
    createdAt: iso(1),
    authorRole: 'agency',
    parentId: null,
  }
  return { ...base, comments: [...base.comments, agencyReply] }
}

/** Sessões ativas para /configuracoes — a sessão atual (este navegador) + duas outras. */
export function demoSessions(): Session[] {
  return [
    {
      id: 'demo-session-current',
      device: 'Chrome · macOS',
      deviceType: 'desktop',
      location: 'São Paulo, BR',
      ip: '187.54.12.201',
      createdAt: iso(240),
      lastActiveAt: iso(0),
      current: true,
    },
    {
      id: 'demo-session-2',
      device: 'Safari · iPhone',
      deviceType: 'mobile',
      location: 'São Paulo, BR',
      ip: '191.32.88.4',
      createdAt: iso(72),
      lastActiveAt: iso(5),
      current: false,
    },
    {
      id: 'demo-session-3',
      device: 'Chrome · Windows',
      deviceType: 'desktop',
      location: 'Rio de Janeiro, BR',
      ip: '201.9.44.170',
      createdAt: iso(500),
      lastActiveAt: iso(96),
      current: false,
    },
  ]
}

/**
 * Sessões de UM MEMBRO da equipe, na visão do owner (/configuracoes/equipe).
 * Nunca marca `current: true` — é sempre a sessão de outra pessoa.
 */
export function demoMemberSessions(memberId: string): Session[] {
  // Rafael Souza está suspenso — acesso já revogado, sem sessão ativa.
  if (memberId === 'm3') return []
  const isMarina = memberId === 'm2'
  return [
    {
      id: `${memberId}-session-1`,
      device: isMarina ? 'Chrome · Windows' : 'Safari · macOS',
      deviceType: 'desktop',
      location: isMarina ? 'Belo Horizonte, BR' : 'São Paulo, BR',
      ip: isMarina ? '189.45.6.23' : '177.20.14.90',
      createdAt: iso(300),
      lastActiveAt: iso(3),
      current: false,
    },
  ]
}

/** Membros da conta/agência para /configuracoes/equipe. */
export function demoTeamMembers(): TeamMember[] {
  return [
    { id: 'demo-user', name: 'Visitante (exemplo)', email: 'demonstracao@checkprod.com.br', photoUrl: null, teamRole: 'owner', status: 'active', createdAt: iso(240), expiresAt: null },
    { id: 'm2', name: 'Marina Alves', email: 'marina@agencia.com', photoUrl: null, teamRole: 'editor', status: 'active', createdAt: iso(200), expiresAt: null },
    { id: 'm3', name: 'Rafael Souza', email: 'rafael@agencia.com', photoUrl: null, teamRole: 'editor', status: 'suspended', createdAt: iso(120), expiresAt: null },
    { id: 'm4', name: '', email: 'novo.editor@agencia.com', photoUrl: null, teamRole: 'editor', status: 'invited', createdAt: iso(6), expiresAt: iso(-66) },
    // Convite enviado há mais de 3 dias e não aceito — ilustra o estado "expirado".
    { id: 'm5', name: '', email: 'convite.antigo@agencia.com', photoUrl: null, teamRole: 'editor', status: 'invited', createdAt: iso(90), expiresAt: iso(18) },
  ]
}

/** Desempenho dos editores para /equipe/desempenho, calculado a partir dos vídeos de exemplo. */
export function demoTeamPerformance(): EditorPerformance[] {
  const v = (
    id: string,
    name: string,
    projectName: string,
    score: number | null,
    versions: number,
    daysAgo: number,
    onTime: boolean | null,
  ) => ({ videoId: id, name, projectName, score, versions, approvedAt: iso(daysAgo * 24), onTime })
  const base = {
    avatarUrl: null,
    role: 'editor' as const,
    inAdjustment: 0,
    overdue: 0,
    videos: [] as EditorPerformance['videos'],
  }
  return [
    {
      ...base,
      editorId: 'm2',
      name: 'Marina Alves',
      averageScore: 8.6,
      approvedVideosCount: 12,
      tier: 'verde',
      averageVersions: 1.3,
      approvedFirstTry: 9,
      approvedWithDeadline: 10,
      approvedOnTime: 10,
      previousAverageScore: 7.8,
      inProgress: 3,
      inAdjustment: 1,
      videos: [
        v('dv1', 'reels-lancamento.mp4', 'Lançamento Verão', 10, 1, 2, true),
        v('dv2', 'depoimento-cliente.mp4', 'Institucional', 8, 2, 5, true),
        v('dv3', 'stories-promo.mp4', 'Lançamento Verão', 8, 1, 9, null),
      ],
    },
    {
      ...base,
      editorId: 'm3',
      name: 'Rafael Souza',
      averageScore: 7.2,
      approvedVideosCount: 8,
      tier: 'amarelo',
      averageVersions: 1.9,
      approvedFirstTry: 3,
      approvedWithDeadline: 7,
      approvedOnTime: 5,
      previousAverageScore: 7.6,
      inProgress: 4,
      overdue: 1,
      videos: [v('dv4', 'aftermovie-evento.mp4', 'Evento Anual', 6, 3, 4, false)],
    },
    {
      ...base,
      editorId: 'm5',
      name: 'Bruno Lima',
      averageScore: 6.3,
      approvedVideosCount: 5,
      tier: 'laranja',
      averageVersions: 2.2,
      approvedFirstTry: 1,
      approvedWithDeadline: 4,
      approvedOnTime: 3,
      previousAverageScore: null,
      inProgress: 2,
      inAdjustment: 2,
    },
    {
      ...base,
      editorId: 'm6',
      name: 'Carla Nunes',
      averageScore: 4.8,
      approvedVideosCount: 3,
      tier: 'vermelho',
      averageVersions: 2.7,
      approvedFirstTry: 0,
      approvedWithDeadline: 3,
      approvedOnTime: 1,
      previousAverageScore: 5.5,
      inProgress: 5,
      overdue: 2,
    },
    {
      ...base,
      editorId: 'm4',
      name: 'Novo editor',
      averageScore: null,
      approvedVideosCount: 0,
      tier: 'sem_dados',
      averageVersions: null,
      approvedFirstTry: 0,
      approvedWithDeadline: 0,
      approvedOnTime: 0,
      previousAverageScore: null,
      inProgress: 1,
    },
  ]
}

/** Insights do dashboard calculados a partir dos vídeos de exemplo. */
export function demoInsights(): DashboardInsights {
  const pendingOver48h = demoVideos.filter(
    (v) =>
      v.status === 'pendente' &&
      v.createdAt !== null &&
      now - new Date(v.createdAt).getTime() > 48 * 3600_000,
  ).length
  return {
    pendingOver48h,
    fastestClient: { name: 'Studio Moda', avgHours: 4 },
    approvedThisMonth: demoVideos.filter((v) => v.status === 'aprovado').length,
  }
}

/**
 * Gera um "relatório" textual de exemplo (Blob URL) para o modo demo, já que
 * não há backend para produzir o PDF real. Serve só para exercitar o download.
 */
export function buildDemoReport(projectId: string): string {
  const project = demoProjects.find((p) => p.id === projectId)
  const videos = demoVideosForProject(projectId)
  const lines = [
    'CHECK — Relatório do projeto (exemplo)',
    '======================================',
    `Projeto: ${project?.name ?? projectId}`,
    `Cliente: ${project?.client?.name ?? '-'}`,
    `Gerado em: ${new Date().toLocaleString('pt-BR')}`,
    '',
    'Vídeos:',
    ...videos.map(
      (v) => `- ${v.title} · ${v.type} · ${v.status} · ${v.commentsCount} comentários`,
    ),
    '',
    '(Modo demo: relatório fictício. Com backend, um PDF real é gerado.)',
  ]
  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
  return URL.createObjectURL(blob)
}

/* ------------------------------- checkday -------------------------------- */

let checkDayNotes: CheckDayNote[] = [
  {
    id: 'cd-hoje',
    title: 'Tarefas de hoje',
    body: 'Prioridades para fechar antes do fim do dia.',
    imageUrl: null,
    updatedAt: iso(0),
    items: [
      { id: 'cd-1', text: 'Revisar briefing da campanha', checked: true, kind: 'check' },
      { id: 'cd-2', text: 'Enviar ajustes do vídeo institucional', checked: true, kind: 'check' },
      { id: 'cd-3', text: 'Organizar calendário do mês', checked: false, kind: 'check' },
      { id: 'cd-4', text: 'Conferir notas fiscais pendentes', checked: false, kind: 'check' },
    ],
  },
  {
    id: 'cd-ideias',
    title: 'Ideias de conteúdo',
    body: 'Ganchos e referências para os próximos vídeos.',
    imageUrl: null,
    updatedAt: iso(6),
    items: [
      { id: 'cd-5', text: 'Bastidores da produção em formato curto', checked: false, kind: 'bullet' },
      { id: 'cd-6', text: 'Antes e depois da edição', checked: false, kind: 'bullet' },
    ],
  },
]

export function demoCheckDayNotes(): CheckDayNote[] {
  return [...checkDayNotes].sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''))
}

export function demoCreateCheckDayNote(input: {
  title: string
  body?: string
  items?: CheckDayItem[]
  imageUrl?: string | null
}): CheckDayNote {
  const created: CheckDayNote = {
    id: `cd-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: input.title,
    body: input.body ?? '',
    items: input.items ?? [],
    imageUrl: input.imageUrl ?? null,
    updatedAt: new Date().toISOString(),
  }
  checkDayNotes = [created, ...checkDayNotes]
  return created
}

export function demoUpdateCheckDayNote(
  id: string,
  input: { title?: string; body?: string; items?: CheckDayItem[]; imageUrl?: string | null },
): CheckDayNote {
  const found = checkDayNotes.find((note) => note.id === id)
  if (!found) throw new Error('Nota não encontrada.')
  if (input.title !== undefined) found.title = input.title
  if (input.body !== undefined) found.body = input.body
  if (input.items !== undefined) found.items = input.items
  if (input.imageUrl !== undefined) found.imageUrl = input.imageUrl
  found.updatedAt = new Date().toISOString()
  return found
}

export function demoDeleteCheckDayNote(id: string): void {
  checkDayNotes = checkDayNotes.filter((note) => note.id !== id)
}

const DEMO_ADMIN_AGENCIAS = ['Estúdio Norte', 'Lume Filmes', 'Pixel & Co', 'Agência Brava', 'Casa Frame', 'Ritmo Vídeos', 'Olho Mágico', 'Corte Seco', 'Trama Digital', 'Moov Studio']

/** Armazenamento fictício do painel do super admin (`GET /admin/storage`). */
export function demoAdminStorage(): AdminStorageReport {
  const GB = 1024 ** 3
  const porConta = DEMO_ADMIN_AGENCIAS.map((nomeAgencia, i) => {
    const videos = Math.round((38 - i * 3.4) * GB)
    const otim = Math.round(videos * 0.22)
    const port = Math.round((i % 3 === 0 ? 2.4 : 0.3) * GB)
    const thumbs = Math.round(videos * 0.004)
    return {
      accountId: `demo-conta-${i}`,
      nomeAgencia,
      plano: (i % 3 === 0 ? 'agencia' : i % 2 === 0 ? 'pro' : 'free') as AdminStorageReport['porConta'][number]['plano'],
      bytes: videos + otim + port + thumbs,
      arquivos: 420 - i * 37,
      porCategoria: { videos, videos_otimizados: otim, portfolio: port, miniaturas: thumbs },
    }
  })
  const sum = (k: 'videos' | 'videos_otimizados' | 'portfolio' | 'miniaturas') =>
    porConta.reduce((s, c) => s + (c.porCategoria[k] ?? 0), 0)
  const orfaos = Math.round(6.8 * GB)
  const total = porConta.reduce((s, c) => s + c.bytes, 0) + orfaos
  return {
    disponivel: true,
    erro: null,
    atualizadoEm: new Date().toISOString(),
    totalBytes: total,
    totalArquivos: porConta.reduce((s, c) => s + c.arquivos, 0) + 212,
    custoEstimadoUsdMes: Math.round(Math.max(0, total / GB - 10) * 0.015 * 100) / 100,
    porCategoria: [
      { categoria: 'videos', label: 'Vídeos e fotos enviados (originais)', bytes: sum('videos'), arquivos: 1430 },
      { categoria: 'videos_otimizados', label: 'Versões otimizadas para streaming', bytes: sum('videos_otimizados'), arquivos: 1388 },
      { categoria: 'portfolio', label: 'Portfólio', bytes: sum('portfolio'), arquivos: 310 },
      { categoria: 'miniaturas', label: 'Miniaturas', bytes: sum('miniaturas'), arquivos: 1412 },
    ],
    porConta,
    naoVinculados: {
      bytes: orfaos,
      arquivos: 212,
      porPasta: [
        { pasta: 'videos', bytes: Math.round(5.9 * GB), arquivos: 64 },
        { pasta: 'optimized', bytes: Math.round(0.8 * GB), arquivos: 51 },
        { pasta: 'thumbnails', bytes: Math.round(0.1 * GB), arquivos: 97 },
      ],
    },
  }
}

/** Pessoas fictícias do painel do super admin (`GET /admin/people`). */
export function demoAdminPeople(): AdminPerson[] {
  const day = 86_400_000
  const now = Date.now()
  const people: AdminPerson[] = []
  DEMO_ADMIN_AGENCIAS.forEach((nomeAgencia, i) => {
    const conta = { accountId: `demo-conta-${i}`, nomeAgencia, plano: (i % 3 === 0 ? 'agencia' : i % 2 === 0 ? 'pro' : 'free') as AdminPerson['contas'][number]['plano'], status: 'ativo' as const }
    people.push({
      id: `demo-dono-${i}`,
      nome: `Responsável ${i + 1}`,
      email: `contato${i + 1}@exemplo.com`,
      status: 'ativo',
      criadoEm: new Date(now - (60 - i * 5) * day).toISOString(),
      emailConfirmado: i % 4 !== 3,
      login: i % 3 === 0 ? 'google' : 'email',
      ultimoAcesso: i === 6 ? null : new Date(now - i * 1.7 * day).toISOString(),
      contas: [{ ...conta, papel: 'owner' }],
    })
    for (let e = 0; e < (i % 3); e++) {
      people.push({
        id: `demo-editor-${i}-${e}`,
        nome: `Editor ${e + 1} · ${nomeAgencia}`,
        email: `editor${e + 1}.${i + 1}@exemplo.com`,
        status: i === 2 && e === 1 ? 'suspenso' : 'ativo',
        criadoEm: new Date(now - (40 - i * 3) * day).toISOString(),
        emailConfirmado: true,
        login: 'email',
        ultimoAcesso: new Date(now - (i + e) * 3 * day).toISOString(),
        contas: [{ ...conta, papel: 'editor' }],
      })
    }
  })
  return people
}

/** Vídeos com falha de processamento (`GET /admin/videos/errors`). */
export function demoAdminErrorVideos(): AdminErrorVideo[] {
  return [
    { id: 'demo-err-1', nomeArquivo: 'reel_final_v3.mov', versao: 3, criadoEm: new Date(Date.now() - 3_600_000).toISOString(), project: { id: 'p1', nome: 'Campanha verão', account: { id: 'demo-conta-1', nomeAgencia: 'Lume Filmes', users: [{ id: 'demo-dono-1', nome: 'Responsável 2', email: 'contato2@exemplo.com' }] } } },
    { id: 'demo-err-2', nomeArquivo: 'depoimento_cliente.mp4', versao: 1, criadoEm: new Date(Date.now() - 26 * 3_600_000).toISOString(), project: { id: 'p2', nome: 'Institucional', account: { id: 'demo-conta-4', nomeAgencia: 'Casa Frame', users: [{ id: 'demo-dono-4', nome: 'Responsável 5', email: 'contato5@exemplo.com' }] } } },
  ]
}
