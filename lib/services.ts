/**
 * Camada de serviços: uma função por endpoint do backend.
 *
 * Cada resposta crua é normalizada para os tipos de `lib/types.ts` através dos
 * mappers abaixo. Os mappers são defensivos (aceitam variações de nome de
 * campo) para reduzir o acoplamento com detalhes exatos do backend. Os nomes
 * de campo "canônicos" enviados/lidos seguem `API.md` (raiz do repo).
 */
import { api, ApiError } from '@/lib/api'
import { API_URL } from '@/lib/config'
import { getToken } from '@/lib/auth'
import { siteOrigin } from '@/lib/site'
import { resolveContentType, uploadToPresignedUrl } from '@/lib/upload'
import {
  buildDemoReport,
  DEMO_TOKEN,
  delay,
  demoAdminUsers,
  demoAddExistingPortfolioVideo,
  demoAddUploadedPortfolioVideo,
  demoAssignProjectMember,
  demoUpdateProject,
  demoCreateProject,
  demoProjectStorageSummary,
  demoReleaseProjectStorage,
  demoNotificationPreferences,
  demoTickIncomingNotification,
  demoRatingsReport,
  demoClientActivityPage,
  demoClientChannel,
  demoClientFields,
  demoClientFiles,
  demoClients,
  demoCreateCategory,
  demoCreateDemand,
  demoListBoards,
  demoCreateBoard,
  demoRenameBoard,
  demoSetBoardBackground,
  demoProductionBackground,
  demoRemoveBoard,
  demoAddBoardColumn,
  demoUpdateBoardColumn,
  demoRemoveBoardColumn,
  demoUpdateDemandColumn,
  demoFindDemandOrThrow,
  demoAddDemandAttachment,
  demoRemoveDemandAttachment,
  demoSetDemandCover,
  demoMoveDemand,
  demoCopyDemand,
  demoListDemandComments,
  demoAddDemandComment,
  demoUpdateDemandComment,
  demoRemoveDemandComment,
  demoListDemandActivity,
  demoAddChecklistItem,
  demoUpdateChecklistItem,
  demoRemoveChecklistItem,
  demoSetDemandArchived,
  demoCreateLabel,
  demoLabels,
  demoRemoveLabel,
  demoUpdateLabel,
  demoCreatePortfolio,
  demoCrewRoster,
  demoDeletePortfolio,
  demoDemands,
  demoInsights,
  demoCheckDayNotes,
  demoCreateCheckDayNote,
  demoUpdateCheckDayNote,
  demoDeleteCheckDayNote,
  demoInternalComments,
  demoInternalPreviousVersionComments,
  demoMe,
  demoMemberSessions,
  demoMetrics,
  demoAdminDashboard,
  demoAdminStorage,
  demoAdminPeople,
  demoAdminErrorVideos,
  demoNewVersion,
  demoNotifications,
  demoNotifyCrew,
  demoPlanStatus,
  demoSetPlan,
  demoPortfolioCategories,
  demoPortfolioProfile,
  demoPortfolios,
  demoProjectGallery,
  demoProjects,
  demoPublicPortfolio,
  demoPublicPortfolioHub,
  demoPublicVideo,
  demoRatingQuestions,
  demoCalendarActivities,
  demoRemoveCategory,
  demoRemoveDemand,
  demoRemovePortfolioVideo,
  demoRemoveProjectMember,
  demoReorderCategories,
  demoReorderPortfolioVideos,
  demoSessions,
  demoTeamMembers,
  demoTeamPerformance,
  demoGoogleDriveItems,
  demoGoogleDriveStatus,
  demoLinkProjectDriveItem,
  demoStartDriveImport,
  demoDriveImportStatus,
  demoProjectDriveItems,
  demoUnlinkProjectDriveItem,
  demoSetGoogleDriveConnected,
  demoGoogleCalendarStatus,
  demoSetGoogleCalendarConnected,
  demoRemoveCrewMember,
  demoUpdateCategory,
  demoUpdateDemand,
  demoUpdateDemandStage,
  demoUpdatePortfolio,
  demoUpdatePortfolioProfile,
  demoUpdatePortfolioProfileCover,
  demoUpdatePortfolioProfilePhoto,
  demoUpdatePortfolioVideo,
  demoUser,
  demoVideos,
  demoVideosForProject,
  isDemo,
  isDemoHubLink,
  isDemoPortfolioLink,
  isDemoProjectLink,
  isDemoVideoLink,
} from '@/lib/demo'
import type {
  AccountOption,
  AdminMetrics,
  AdminDashboard,
  AdminErrorVideo,
  AdminPerson,
  AdminStorageReport,
  AdminUser,
  AppNotification,
  NotificationPreferences,
  RatingsReport,
  AuthResponse,
  Branding,
  CalendarActivity,
  CalendarActivityType,
  CalendarColors,
  Client,
  ClientActivity,
  ClientActivityActorType,
  ClientActivityType,
  ClientFieldDefinition,
  ClientFile,
  ClientFileCategory,
  CheckDayNote,
  CheckDayItem,
  Comment,
  PreviousVersionComment,
  CommentAuthorRole,
  CrewMember,
  DashboardInsights,
  Demand,
  ChecklistItem,
  DemandActivity,
  DemandAttachment,
  KanbanBoard,
  BoardBackground,
  AgendaCard,
  DemandAuthor,
  DemandComment,
  BoardLabel,
  LabelColor,
  DemandKind,
  EditorPerformance,
  GalleryVideoItem,
  GoogleDriveItem,
  GoogleDriveStatus,
  MetaStatus,
  ScheduledPost,
  ScheduledPostTarget,
  SocialFormat,
  SocialPostStatus,
  SocialProfile,
  SocialMetrics,
  SocialInsightsPost,
  ClientSocialInsights,
  ProjectDriveItem,
  DriveImport,
  DriveImportStatus,
  LoginResult,
  MemberStatus,
  NotificationType,
  PerformanceTier,
  BillingCycle,
  PlanId,
  PlanStatus,
  PlanSubscription,
  Portfolio,
  PortfolioCategory,
  PortfolioHubItem,
  PortfolioItem,
  PortfolioItemMediaType,
  PortfolioLink,
  PortfolioProfile,
  PortfolioTemplateId,
  ProductionStage,
  Project,
  ProjectGallery,
  PublicProjectDownload,
  ProjectMember,
  ProjectStorageSummary,
  PublicPortfolio,
  PublicPortfolioHub,
  PublicVideo,
  QueueVideoItem,
  Rating,
  RatingQuestion,
  Session,
  SessionDeviceType,
  TeamMember,
  TeamRole,
  User,
  UserStatus,
  Video,
  VideoProcessingStatus,
  VideoStatus,
} from '@/lib/types'

/* --------------------------------- utils --------------------------------- */

type Raw = Record<string, any>

function pick<T>(obj: Raw | undefined | null, keys: string[], fallback: T): T {
  if (!obj) return fallback
  for (const k of keys) {
    if (obj[k] !== undefined && obj[k] !== null) return obj[k] as T
  }
  return fallback
}

/** Extrai um array de uma resposta que pode vir como [] ou { data: [] }. */
function asArray<T = Raw>(res: unknown): T[] {
  if (Array.isArray(res)) return res as T[]
  if (res && typeof res === 'object') {
    const obj = res as Raw
    if (Array.isArray(obj.data)) return obj.data as T[]
    if (Array.isArray(obj.items)) return obj.items as T[]
    if (Array.isArray(obj.results)) return obj.results as T[]
  }
  return []
}

export function normalizeStatus(raw: unknown): VideoStatus {
  const s = String(raw ?? '').toLowerCase()
  if (['aprovado', 'approved', 'approve'].includes(s)) return 'aprovado'
  if (
    ['ajuste', 'changes', 'changes_requested', 'request_changes', 'rejected', 'revisao'].includes(s)
  )
    return 'ajuste'
  if (['erro', 'error', 'failed'].includes(s)) return 'erro'
  return 'pendente'
}

export function normalizeProductionStage(raw: unknown): ProductionStage {
  const s = String(raw ?? '').toLowerCase()
  if (['planejado', 'planned'].includes(s)) return 'planejado'
  if (['producao', 'produção', 'production', 'em_producao'].includes(s)) return 'producao'
  if (['edicao', 'edição', 'editing', 'em_edicao'].includes(s)) return 'edicao'
  if (['aguardando_aprovacao', 'aguardando_aprovação', 'pending_approval', 'awaiting_approval'].includes(s))
    return 'aguardando_aprovacao'
  if (['ajustes', 'adjustments', 'changes'].includes(s)) return 'ajustes'
  if (['aprovado', 'approved'].includes(s)) return 'aprovado'
  if (['entregue', 'delivered'].includes(s)) return 'entregue'
  return 'planejado'
}

/* -------------------------------- mappers -------------------------------- */

function normalizeTeamRole(raw: unknown): TeamRole {
  const s = String(raw ?? '').toLowerCase()
  if (['editor', 'member', 'editors', 'colaborador'].includes(s)) return 'editor'
  // owner/admin/dono e ausência de valor caem no dono da conta.
  return 'owner'
}

/** Estados de conta/membro do backend (ativo/suspenso) → MemberStatus do front. */
function normalizeMemberStatus(raw: unknown): MemberStatus {
  const s = String(raw ?? '').toLowerCase()
  if (['invited', 'pending', 'convidado', 'pendente'].includes(s)) return 'invited'
  if (['suspended', 'inactive', 'suspenso', 'blocked'].includes(s)) return 'suspended'
  return 'active'
}

/** MemberStatus do front → status que o backend espera (ativo/suspenso, em português). */
function toBackendMemberStatus(status: MemberStatus): string {
  return status === 'suspended' ? 'suspenso' : 'ativo'
}

function mapUser(raw: Raw): User {
  // O backend expõe um único campo `teamRole` que pode valer 'owner' | 'editor' | 'admin'
  // (admin = administrador da plataforma, sem conta/agência). O front separa isso em dois
  // eixos: `role` (admin/user, gate de sistema) e `teamRole` (owner/editor, gate de agência).
  const roleSource = String(
    pick(raw, ['teamRole', 'team_role', 'role'], ''),
  ).toLowerCase()
  return {
    id: String(pick(raw, ['id', '_id', 'userId'], '')),
    name: pick(raw, ['nome', 'name', 'fullName'], ''),
    email: pick(raw, ['email'], ''),
    role: roleSource === 'admin' ? 'admin' : 'user',
    teamRole: normalizeTeamRole(roleSource),
    photoUrl: pick<string | null>(raw, ['fotoUrl', 'foto_url', 'photoUrl', 'avatarUrl'], null),
    branding: mapBranding(pick<Raw | null>(raw, ['branding'], null)),
    createdAt: pick<string | null>(raw, ['criadoEm', 'criado_em', 'createdAt'], null),
  }
}

function mapClient(raw: Raw): Client {
  return {
    id: String(pick(raw, ['id', '_id', 'clientId'], '')),
    name: pick(raw, ['nome', 'name'], ''),
    email: pick(raw, ['email'], ''),
    isExample: Boolean(pick(raw, ['isExemplo', 'is_exemplo', 'isExample'], false)),
    description: pick<string | null>(raw, ['descricao', 'description', 'bio'], null),
    photoUrl: pick<string | null>(raw, ['fotoUrl', 'foto_url', 'foto', 'photoUrl', 'avatarUrl'], null),
    branding: mapBranding(pick<Raw | null>(raw, ['branding'], null)),
    customFields: pick<Record<string, string>>(
      raw,
      ['customFields', 'camposPersonalizados', 'campos_personalizados'],
      {},
    ),
    responsibleId: pick<string | null>(raw, ['responsavelId', 'responsavel_id', 'responsibleId'], null),
  }
}

function mapClientFieldDefinition(raw: Raw): ClientFieldDefinition {
  return {
    id: String(pick(raw, ['id', '_id'], '')),
    label: pick(raw, ['rotulo', 'label', 'nome'], ''),
    order: Number(pick(raw, ['ordem', 'order'], 0)) || 0,
  }
}

function mapClientActivity(raw: Raw): ClientActivity {
  return {
    id: String(pick(raw, ['id', '_id'], '')),
    type: pick<ClientActivityType>(raw, ['tipo', 'type'], 'nota_atualizada'),
    createdAt: pick(raw, ['criadoEm', 'createdAt', 'created_at'], new Date().toISOString()),
    actorType: pick<ClientActivityActorType | null>(raw, ['atorTipo', 'actorType'], null),
    actorName: pick<string | null>(raw, ['atorNome', 'actorName'], null),
    videoId: pick<string | null>(raw, ['videoId', 'video_id'], null),
    projectId: pick<string | null>(raw, ['projectId', 'project_id'], null),
    fileId: pick<string | null>(raw, ['arquivoId', 'fileId', 'file_id'], null),
    description: pick(raw, ['descricao', 'description'], ''),
  }
}

function mapClientFile(raw: Raw): ClientFile {
  return {
    id: String(pick(raw, ['id', '_id'], '')),
    fileName: pick(raw, ['nomeArquivo', 'fileName', 'nome'], ''),
    fileUrl: pick(raw, ['urlStorage', 'fileUrl', 'url'], ''),
    mimeType: pick(raw, ['mimeType', 'mime_type'], ''),
    sizeBytes: pick<number | null>(raw, ['tamanhoBytes', 'sizeBytes', 'tamanho_bytes'], null),
    category: pick<ClientFileCategory>(raw, ['categoria', 'category'], 'outro'),
    description: pick<string | null>(raw, ['descricao', 'description'], null),
    uploadedByName: pick<string | null>(raw, ['enviadoPorNome', 'uploadedByName'], null),
    createdAt: pick(raw, ['criadoEm', 'createdAt', 'created_at'], new Date().toISOString()),
  }
}

function mapProjectMember(raw: Raw): ProjectMember {
  const userRaw = pick<Raw | null>(raw, ['user', 'usuario'], null)
  return {
    id: String(pick(raw, ['id', '_id'], '')),
    userId: String(pick(raw, ['userId', 'user_id'], userRaw?.id ?? '')),
    name: pick(userRaw ?? raw, ['nome', 'name', 'fullName'], ''),
    email: pick(userRaw ?? raw, ['email'], ''),
  }
}

function mapProject(raw: Raw): Project {
  const clientRaw = pick<Raw | null>(raw, ['client'], null)
  const membersRaw = pick<Raw[] | null>(raw, ['members'], null)
  return {
    id: String(pick(raw, ['id', '_id', 'projectId'], '')),
    name: pick(raw, ['nome', 'name', 'title'], ''),
    clientId: String(pick(raw, ['clientId', 'client_id'], clientRaw?.id ?? '')),
    client: clientRaw ? mapClient(clientRaw) : undefined,
    isExample: Boolean(pick(raw, ['isExemplo', 'is_exemplo', 'isExample'], false)),
    publicLink: pick<string | null>(raw, ['linkPublico', 'link_publico', 'publicLink'], null),
    photoUrl: pick<string | null>(raw, ['fotoUrl', 'foto_url', 'photoUrl', 'imagemUrl'], null),
    members: membersRaw ? membersRaw.map(mapProjectMember) : undefined,
    createdAt: pick<string | null>(raw, ['criadoEm', 'createdAt', 'created_at'], null),
    contactName: pick<string | null>(raw, ['contatoAvulso', 'contato_avulso', 'contactName'], null),
  }
}

function mapProjectStorageSummary(raw: Raw): ProjectStorageSummary {
  return {
    releasable: Boolean(pick(raw, ['liberavel', 'releasable'], false)),
    reason: pick<string | null>(raw, ['motivo', 'reason'], null),
    videos: Number(pick(raw, ['videos'], 0)) || 0,
    files: Number(pick(raw, ['arquivos', 'files'], 0)) || 0,
    bytes: Number(pick(raw, ['bytes'], 0)) || 0,
    releasedAt: pick<string | null>(raw, ['liberadoEm', 'releasedAt'], null),
  }
}

function mapDemand(raw: Raw): Demand {
  return {
    id: String(pick(raw, ['id', '_id'], '')),
    title: pick(raw, ['titulo', 'title'], ''),
    kind: pick<DemandKind>(raw, ['tipo', 'kind'], 'demanda'),
    clientId: pick<string | null>(raw, ['clienteId', 'cliente_id', 'clientId'], null),
    responsibleId: pick<string | null>(raw, ['responsavelId', 'responsavel_id', 'responsibleId'], null),
    deadline: pick<string | null>(raw, ['prazo', 'deadline'], null),
    productionStage: normalizeProductionStage(pick(raw, ['etapa', 'productionStage'], 'planejado')),
    createdAt: pick(raw, ['criadoEm', 'createdAt', 'created_at'], new Date().toISOString()),
    labelIds: asStringIds(pick<unknown>(raw, ['labelIds', 'labels'], [])),
    collaboratorIds: asStringIds(pick<unknown>(raw, ['collaboratorIds', 'collaborators'], [])),
    description: pick<string | null>(raw, ['descricao', 'description'], null),
    position: Number(pick(raw, ['posicao', 'position'], 0)) || 0,
    archivedAt: pick<string | null>(raw, ['arquivadaEm', 'archivedAt'], null),
    deadlineDone: Boolean(pick(raw, ['prazoConcluido', 'deadlineDone'], false)),
    checklist: asArray(pick<unknown>(raw, ['checklist'], [])).map(mapChecklistItem),
    commentsCount: Number(pick(raw, ['comentariosCount', 'commentsCount'], 0)) || 0,
    attachments: asArray(pick<unknown>(raw, ['anexos', 'attachments'], [])).map(mapDemandAttachment),
    coverAttachmentId: pick<string | null>(raw, ['capaAnexoId', 'coverAttachmentId'], null),
    coverColor: pick<LabelColor | null>(raw, ['capaCor', 'coverColor'], null),
    boardId: pick<string | null>(raw, ['quadroId', 'boardId'], null),
    columnId: pick<string | null>(raw, ['colunaId', 'columnId'], null),
  }
}

function mapKanbanBoard(raw: Raw): KanbanBoard {
  return {
    id: String(pick(raw, ['id'], '')),
    name: pick(raw, ['nome', 'name'], 'Quadro'),
    position: Number(pick(raw, ['posicao', 'position'], 0)) || 0,
    columns: asArray(pick<unknown>(raw, ['colunas', 'columns'], []))
      .map((c: Raw) => ({
        id: String(pick(c, ['id'], '')),
        name: pick(c, ['nome', 'name'], ''),
        position: Number(pick(c, ['posicao', 'position'], 0)) || 0,
      }))
      .sort((a, b) => a.position - b.position),
    cardsCount: Number(pick(raw, ['demandasCount', 'cardsCount'], 0)) || 0,
    background: normalizeBoardBackground(pick(raw, ['fundo', 'background'], null)),
  }
}

const BOARD_BACKGROUNDS: BoardBackground[] = ['verde', 'musgo', 'grafite', 'areia', 'lima', 'ceu']
function normalizeBoardBackground(v: unknown): BoardBackground | null {
  return BOARD_BACKGROUNDS.includes(v as BoardBackground) ? (v as BoardBackground) : null
}

const cloneBoard = (b: KanbanBoard): KanbanBoard => ({ ...b, columns: b.columns.map((c) => ({ ...c })) })

/** Quadros extras do Kanban (colunas livres). */
export const boardService = {
  async list(signal?: AbortSignal): Promise<KanbanBoard[]> {
    if (isDemo()) return delay(demoListBoards().map(cloneBoard))
    return asArray(await api.get('/quadros', { signal })).map(mapKanbanBoard)
  },
  /** Sem `columns`: A fazer / Fazendo / Feito. */
  async create(name: string, columns?: string[]): Promise<KanbanBoard> {
    if (isDemo()) return delay(cloneBoard(demoCreateBoard(name, columns)), 250)
    return mapKanbanBoard(await api.post<Raw>('/quadros', { nome: name, colunas: columns }))
  },
  async rename(id: string, name: string): Promise<KanbanBoard> {
    if (isDemo()) return delay(cloneBoard(demoRenameBoard(id, name)), 200)
    return mapKanbanBoard(await api.patch<Raw>(`/quadros/${id}`, { nome: name }))
  },
  async setBackground(id: string, background: BoardBackground | null): Promise<KanbanBoard> {
    if (isDemo()) return delay(cloneBoard(demoSetBoardBackground(id, background)), 150)
    return mapKanbanBoard(await api.patch<Raw>(`/quadros/${id}`, { fundo: background }))
  },
  /** Fundo do quadro de produção (fica na conta, não é uma linha de quadro). */
  async productionBackground(signal?: AbortSignal): Promise<BoardBackground | null> {
    if (isDemo()) return delay(demoProductionBackground.value)
    const res = await api.get<Raw>('/quadros/producao', { signal })
    return normalizeBoardBackground(pick(res, ['fundo'], null))
  },
  async setProductionBackground(background: BoardBackground | null): Promise<BoardBackground | null> {
    if (isDemo()) {
      demoProductionBackground.value = background
      return delay(background, 150)
    }
    const res = await api.patch<Raw>('/quadros/producao', { fundo: background })
    return normalizeBoardBackground(pick(res, ['fundo'], null))
  },
  /** Apaga o quadro com todas as colunas e cards. */
  async remove(id: string): Promise<void> {
    if (isDemo()) {
      demoRemoveBoard(id)
      return delay(undefined, 200)
    }
    await api.delete(`/quadros/${id}`)
  },
  async addColumn(id: string, name: string): Promise<KanbanBoard> {
    if (isDemo()) return delay(cloneBoard(demoAddBoardColumn(id, name)), 200)
    return mapKanbanBoard(await api.post<Raw>(`/quadros/${id}/colunas`, { nome: name }))
  },
  async updateColumn(id: string, columnId: string, patch: { name?: string; position?: number }): Promise<KanbanBoard> {
    if (isDemo()) return delay(cloneBoard(demoUpdateBoardColumn(id, columnId, patch)), 200)
    return mapKanbanBoard(
      await api.patch<Raw>(`/quadros/${id}/colunas/${columnId}`, { nome: patch.name, posicao: patch.position }),
    )
  },
  /** Coluna com cards exige `moveTo` (outra coluna do mesmo quadro). */
  async removeColumn(id: string, columnId: string, moveTo?: string): Promise<KanbanBoard> {
    if (isDemo()) return delay(cloneBoard(demoRemoveBoardColumn(id, columnId, moveTo)), 200)
    const qs = moveTo ? `?moverPara=${encodeURIComponent(moveTo)}` : ''
    return mapKanbanBoard(await api.delete<Raw>(`/quadros/${id}/colunas/${columnId}${qs}`))
  },
}

function mapDemandAttachment(raw: Raw): DemandAttachment {
  const by = pick<Raw | null>(raw, ['enviadoPor', 'uploadedBy'], null)
  const size = pick<unknown>(raw, ['tamanhoBytes', 'sizeBytes'], null)
  return {
    id: String(pick(raw, ['id'], '')),
    name: pick(raw, ['nomeArquivo', 'name'], 'arquivo'),
    url: pick(raw, ['urlStorage', 'url'], ''),
    mimeType: pick(raw, ['mimeType'], 'application/octet-stream'),
    sizeBytes: typeof size === 'number' ? size : null,
    createdAt: pick(raw, ['criadoEm', 'createdAt'], new Date().toISOString()),
    uploadedBy: by ? { id: String(pick(by, ['id'], '')), name: pick(by, ['nome', 'name'], '') } : null,
  }
}

function mapDemandAuthor(raw: unknown): DemandAuthor | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Raw
  return {
    id: String(pick(r, ['id'], '')),
    name: pick(r, ['nome', 'name'], ''),
    photoUrl: pick<string | null>(r, ['avatarUrl', 'photoUrl'], null),
  }
}

function mapDemandComment(raw: Raw): DemandComment {
  return {
    id: String(pick(raw, ['id'], '')),
    text: pick(raw, ['texto', 'text'], ''),
    mentions: asStringIds(pick<unknown>(raw, ['mencionados', 'mentions'], [])),
    createdAt: pick(raw, ['criadoEm', 'createdAt'], new Date().toISOString()),
    editedAt: pick<string | null>(raw, ['editadoEm', 'editedAt'], null),
    author: mapDemandAuthor(pick<unknown>(raw, ['autor', 'author'], null)),
  }
}

function mapDemandActivity(raw: Raw): DemandActivity {
  const data = pick<unknown>(raw, ['dados', 'data'], null)
  return {
    id: String(pick(raw, ['id'], '')),
    type: pick(raw, ['tipo', 'type'], ''),
    data: data && typeof data === 'object' ? (data as Record<string, unknown>) : null,
    createdAt: pick(raw, ['criadoEm', 'createdAt'], new Date().toISOString()),
    author: mapDemandAuthor(pick<unknown>(raw, ['autor', 'author'], null)),
  }
}

function mapChecklistItem(raw: Raw): ChecklistItem {
  return {
    id: String(pick(raw, ['id'], '')),
    text: pick(raw, ['texto', 'text'], ''),
    done: Boolean(pick(raw, ['concluido', 'done'], false)),
    position: Number(pick(raw, ['posicao', 'position'], 0)) || 0,
  }
}

/** Aceita `['id']` ou `[{ labelId | userId | id }]` — o formato da relação varia entre endpoints. */
function asStringIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return []
  return raw
    .map((x) => (typeof x === 'string' ? x : x && typeof x === 'object' ? pick<string>(x as Raw, ['labelId', 'userId', 'id'], '') : ''))
    .filter(Boolean)
}

const LABEL_COLOR_IDS: LabelColor[] = ['red', 'orange', 'amber', 'emerald', 'sky', 'violet', 'pink']

function mapLabel(raw: Raw): BoardLabel {
  const color = pick<string>(raw, ['color', 'cor'], 'sky') as LabelColor
  return {
    id: String(pick(raw, ['id'], '')),
    text: pick(raw, ['text', 'texto', 'nome'], ''),
    color: LABEL_COLOR_IDS.includes(color) ? color : 'sky',
  }
}

function normalizeProcessing(raw: unknown): VideoProcessingStatus {
  const s = String(raw ?? '').toLowerCase()
  if (['processando', 'processing', 'pending', 'queued', 'transcoding'].includes(s))
    return 'processando'
  return 'pronto'
}

function mapBranding(raw: Raw | null | undefined): Branding | null {
  if (!raw) return null
  const logoUrl = pick<string | null>(raw, ['logoUrl', 'logo_url', 'logo'], null)
  // `nomeAgencia` só aparece na resposta de PATCH /users/me/branding (onde `nome`
  // é o nome da PESSOA, não da agência). No vídeo público, só existe `nome` mesmo
  // (o `agencia.nome` já É o nome da agência) — por isso a ordem de fallback.
  const agencyName = pick<string | null>(
    raw,
    ['nomeAgencia', 'nome', 'agencyName', 'agency_name', 'name'],
    null,
  )
  const accentColor = pick<string | null>(
    raw,
    ['corDestaque', 'cor_destaque', 'accentColor', 'accent_color', 'color'],
    null,
  )
  const secondaryColor = pick<string | null>(
    raw,
    ['corSecundaria', 'cor_secundaria', 'secondaryColor', 'secondary_color'],
    null,
  )
  if (!logoUrl && !agencyName && !accentColor && !secondaryColor) return null
  return { logoUrl, agencyName, accentColor, secondaryColor }
}

/**
 * Combina a marca da agência com a de um cliente específico, campo a campo —
 * o cliente sobrepõe a agência onde tiver algo definido, senão herda dela.
 * `null` nos dois níveis vira `null` (a UI então cai no logo/cor padrão do
 * sistema). Usado nos links públicos que pertencem a um cliente (galeria do
 * projeto, portfólio personalizado) pra decidir qual marca mostrar.
 */
function resolveBranding(agency: Branding | null, client: Branding | null): Branding | null {
  if (!agency && !client) return null
  return {
    logoUrl: client?.logoUrl ?? agency?.logoUrl ?? null,
    agencyName: client?.agencyName ?? agency?.agencyName ?? null,
    accentColor: client?.accentColor ?? agency?.accentColor ?? null,
    secondaryColor: client?.secondaryColor ?? agency?.secondaryColor ?? null,
  }
}

/**
 * Mapeia um `Video` cru. `extra.clientName` é usado quando o próprio endpoint
 * não devolve o cliente do vídeo (ex.: `GET /videos?project_id=`) — quem
 * chama busca o projeto/cliente separadamente e repassa aqui.
 */
function mapVideo(raw: Raw, extra?: { clientName?: string | null }): Video {
  const projectRaw = pick<Raw | null>(raw, ['project', 'projeto'], null)
  const clientRaw = pick<Raw | null>(raw, ['client', 'cliente'], projectRaw?.client ?? null)
  const countRaw = pick<Raw | null>(raw, ['_count'], null)
  const videoPaiRaw = pick<Raw | null>(raw, ['videoPai', 'video_pai'], null)
  const fileRemovedAt = pick<string | null>(raw, ['arquivoRemovidoEm', 'arquivo_removido_em', 'fileRemovedAt'], null)
  // Arquivo apagado (armazenamento liberado): a URL continua no banco, mas
  // aponta pro nada — zera aqui pra nenhuma tela tentar tocar ou baixar.
  const originalUrl = fileRemovedAt ? null : pick<string | null>(raw, ['urlStorage', 'url_storage'], null)
  // O backend novo devolve a lista `editorIds`; a interface atual ainda
  // trabalha com um único responsável, então usa o primeiro para manter a UI
  // compatível durante a migração para múltiplas pessoas responsáveis.
  const firstEditor = asArray(pick(raw, ['editorIds', 'editor_ids'], []))[0]
  const firstEditorId =
    typeof firstEditor === 'string'
      ? firstEditor
      : firstEditor && typeof firstEditor === 'object'
        ? String(pick(firstEditor as Raw, ['id', 'userId', 'memberId'], '')) || null
        : null
  return {
    id: String(pick(raw, ['id', '_id', 'videoId'], '')),
    title: pick(raw, ['nomeArquivo', 'nome_arquivo', 'title', 'name'], 'Sem título'),
    type: pick(raw, ['type', 'format', 'tipo'], 'Vídeo'),
    status: normalizeStatus(pick(raw, ['status'], 'pendente')),
    duration:
      Number(pick(raw, ['duracaoSegundos', 'duracao_segundos', 'duration', 'duracao', 'durationSeconds'], 0)) ||
      0,
    url: fileRemovedAt ? null : (pick<string | null>(raw, ['urlOtimizada', 'url_otimizada'], null) ?? originalUrl),
    originalUrl,
    fileRemovedAt,
    approvedAt: pick<string | null>(raw, ['aprovadoEm', 'aprovado_em', 'approvedAt'], null),
    posterUrl: pick<string | null>(raw, ['thumbnailUrl', 'thumbnail_url', 'posterUrl', 'poster'], null),
    // `linkPublicoEfetivo` (backend, 28/08) é o link ESTÁVEL da cadeia: o que o
    // cliente recebeu na v1 e continua valendo depois de cada nova versão — o
    // público resolve qualquer link da cadeia para a versão mais recente. Vem
    // primeiro porque é o que a agência deve copiar/compartilhar; `linkPublico`
    // (o link próprio desta linha) fica de fallback para respostas antigas.
    publicLink: pick<string | null>(
      raw,
      ['linkPublicoEfetivo', 'link_publico_efetivo', 'linkPublico', 'link_publico', 'publicLink', 'link'],
      null,
    ),
    clientName: extra?.clientName ?? pick(clientRaw, ['nome', 'name'], '') ?? '',
    projectId: pick<string | null>(raw, ['projectId', 'project_id'], projectRaw?.id ?? null),
    commentsCount:
      Number(pick(raw, ['commentsCount', 'comments_count'], countRaw?.comments ?? 0)) || 0,
    lastCommentAt: pick<string | null>(
      raw,
      ['ultimoComentarioEm', 'ultimo_comentario_em', 'lastCommentAt', 'last_comment_at'],
      null,
    ),
    createdAt: pick<string | null>(raw, ['criadoEm', 'criado_em', 'createdAt'], null),
    processingStatus: normalizeProcessing(
      pick(raw, ['statusProcessamento', 'status_processamento'], 'pronto'),
    ),
    productionStage: normalizeProductionStage(
      pick(raw, ['etapaProducao', 'etapa_producao'], 'planejado'),
    ),
    isExample: Boolean(pick(raw, ['isExemplo', 'is_exemplo', 'isExample'], false)),
    deadline: pick<string | null>(raw, ['deadline', 'prazo'], null),
    editorId:
      pick<string | null>(raw, ['editorResponsavelId', 'editor_responsavel_id', 'editorId', 'editor_id'], null) ??
      firstEditorId,
    version: Number(pick(raw, ['versao', 'version'], 1)) || 1,
    videoPaiId: pick<string | null>(raw, ['videoPaiId', 'video_pai_id'], videoPaiRaw?.id ?? null),
    // `GET /public/videos/:link` já resolve a cadeia e manda `latestVersionId`
    // pronto (backend, 28/08). O autenticado `GET /videos` ainda não manda, e
    // aí isto começa como o id do próprio vídeo e é recalculado por
    // `resolveLatestVersions` com a lista completa em mãos.
    latestVersionId: String(
      pick(raw, ['latestVersionId', 'latest_version_id'], pick(raw, ['id', '_id', 'videoId'], '')),
    ),
  }
}

/**
 * Recebe uma lista de vídeos já mapeados e resolve, pra cada um, o id da
 * versão mais recente da sua cadeia (percorrendo filho→filho via videoPaiId,
 * não só um passo — cobre reenvios em sequência v1 → v2 → v3...). O backend
 * só expõe filho→pai, então isso precisa ser calculado no frontend com a
 * lista inteira em mãos.
 */
export function resolveLatestVersions(videos: Video[]): Video[] {
  const childByParent = new Map<string, string>()
  for (const v of videos) if (v.videoPaiId) childByParent.set(v.videoPaiId, v.id)
  return videos.map((v) => {
    let latest = v.id
    while (childByParent.has(latest)) latest = childByParent.get(latest)!
    return latest === v.id ? v : { ...v, latestVersionId: latest }
  })
}

function normalizeCommentAuthorRole(raw: Raw): CommentAuthorRole | null {
  // O canal cliente marca a resposta da agência com um booleano, não um papel.
  if (pick<boolean>(raw, ['isAgencyReply', 'is_agency_reply'], false)) return 'agency'
  const authorUser = pick<Raw | null>(raw, ['autorUser', 'author'], null)
  const roleSource = pick<unknown>(
    raw,
    ['autorType', 'autor_type', 'authorRole', 'author_role', 'role'],
    typeof authorUser === 'object' && authorUser ? authorUser.teamRole ?? authorUser.role : undefined,
  )
  const s = String(roleSource ?? '').toLowerCase()
  if (['owner', 'dono', 'admin'].includes(s)) return 'owner'
  if (['editor', 'member', 'colaborador'].includes(s)) return 'editor'
  if (['agency', 'agencia', 'agência'].includes(s)) return 'agency'
  if (['client', 'cliente'].includes(s)) return 'client'
  return null
}

function mapComment(raw: Raw): Comment {
  const authorUser = pick<Raw | null>(raw, ['autorUser', 'author'], null)
  const author =
    pick<string | null>(raw, ['autorNome', 'autor_nome'], null) ??
    (typeof authorUser === 'object' && authorUser ? authorUser.nome ?? authorUser.name : null) ??
    pick(raw, ['authorName', 'name'], 'Cliente')
  return {
    id: String(pick(raw, ['id', '_id'], cryptoId())),
    author: author || 'Cliente',
    timestamp: Number(pick(raw, ['timestampVideo', 'timestamp_video', 'timestamp'], 0)) || 0,
    text: pick(raw, ['texto', 'text', 'body', 'content'], ''),
    audioUrl: pick<string | null>(raw, ['audioUrl', 'audio_url', 'urlAudio', 'url_audio'], null),
    createdAt: pick<string | null>(raw, ['criadoEm', 'criado_em', 'createdAt'], null),
    authorRole: normalizeCommentAuthorRole(raw),
    parentId: pick<string | null>(raw, ['parentId', 'parent_id'], null),
  }
}

/** Comentário de uma versão anterior: o mesmo shape de `mapComment` + a versão de origem. */
function mapPreviousVersionComment(raw: Raw): PreviousVersionComment {
  const videoRaw = pick<Raw | null>(raw, ['video'], null)
  return {
    ...mapComment(raw),
    version: Number(pick(raw, ['versao', 'version'], pick(videoRaw, ['versao', 'version'], 1))) || 1,
  }
}

function mapTeamMember(raw: Raw): TeamMember {
  return {
    id: String(pick(raw, ['id', '_id', 'userId', 'memberId'], '')),
    name: pick(raw, ['nome', 'name', 'fullName'], ''),
    email: pick(raw, ['email'], ''),
    photoUrl: pick<string | null>(raw, ['fotoUrl', 'foto_url', 'foto', 'photoUrl', 'avatarUrl'], null),
    teamRole: normalizeTeamRole(pick(raw, ['teamRole', 'team_role', 'role'], 'editor')),
    status: normalizeMemberStatus(pick(raw, ['status'], 'active')),
    createdAt: pick<string | null>(raw, ['criadoEm', 'criado_em', 'createdAt'], null),
    expiresAt: pick<string | null>(
      raw,
      ['expiresAt', 'expires_at', 'expiraEm', 'expira_em', 'conviteExpiraEm'],
      null,
    ),
  }
}


function normalizeSessionDeviceType(raw: unknown): SessionDeviceType {
  const s = String(raw ?? '').toLowerCase()
  if (['mobile', 'celular', 'phone', 'smartphone'].includes(s)) return 'mobile'
  if (['tablet'].includes(s)) return 'tablet'
  if (['desktop', 'computer', 'pc', 'notebook'].includes(s)) return 'desktop'
  return 'unknown'
}

function mapSession(raw: Raw): Session {
  return {
    id: String(pick(raw, ['id', '_id', 'sessionId'], '')),
    device: pick(
      raw,
      ['dispositivo', 'device', 'userAgent', 'user_agent'],
      'Dispositivo desconhecido',
    ),
    deviceType: normalizeSessionDeviceType(
      pick(raw, ['tipoDispositivo', 'tipo_dispositivo', 'deviceType', 'device_type'], null),
    ),
    location: pick<string | null>(raw, ['localizacao', 'localizacao_aproximada', 'location'], null),
    ip: pick<string | null>(raw, ['ip', 'ipAddress', 'ip_address'], null),
    createdAt: pick<string | null>(raw, ['criadoEm', 'criado_em', 'createdAt'], null),
    lastActiveAt: pick<string | null>(
      raw,
      ['ultimoAcessoEm', 'ultimo_acesso_em', 'lastActiveAt', 'last_active_at'],
      null,
    ),
    current: Boolean(pick(raw, ['atual', 'current', 'isCurrent', 'is_current'], false)),
  }
}

function mapRating(raw: Raw): Rating {
  return {
    id: String(pick(raw, ['id', '_id'], cryptoId())),
    questionId: pick<string | null>(
      raw,
      ['ratingQuestionId', 'rating_question_id', 'questionId', 'question_id'],
      null,
    ),
    category: pick(raw, ['categoria', 'category', 'name', 'text'], ''),
    value: Number(pick(raw, ['nota', 'value', 'score', 'stars', 'rating'], 0)) || 0,
  }
}

function mapRatingQuestion(raw: Raw): RatingQuestion {
  return {
    id: String(pick(raw, ['id', '_id'], cryptoId())),
    text: pick(raw, ['texto', 'text'], ''),
    order: Number(pick(raw, ['ordem', 'order'], 0)) || 0,
    active: Boolean(pick<boolean>(raw, ['ativo', 'active'], true)),
  }
}

/** Faixa de desempenho — o backend já devolve os mesmos valores do `PerformanceTier`. */
function normalizePerformanceTier(raw: unknown): PerformanceTier {
  const s = String(raw ?? '').toLowerCase()
  if (['verde', 'amarelo', 'laranja', 'vermelho'].includes(s)) return s as PerformanceTier
  return 'sem_dados'
}

function numOrNull(v: unknown): number | null {
  if (v === null || v === undefined || v === '') return null
  const n = Number(v)
  return Number.isFinite(n) ? n : null
}

function mapEditorPerformance(raw: Raw): EditorPerformance {
  const videos = Array.isArray(raw.videos) ? (raw.videos as Raw[]) : []
  return {
    editorId: String(pick(raw, ['editorId', 'editor_id'], '')),
    name: pick(raw, ['nome', 'name'], ''),
    avatarUrl: pick<string | null>(raw, ['avatarUrl', 'avatar_url'], null),
    role: pick<string>(raw, ['papel', 'role'], 'editor') === 'owner' ? 'owner' : 'editor',
    averageScore: numOrNull(pick(raw, ['notaMedia', 'nota_media'], null)),
    approvedVideosCount:
      Number(pick(raw, ['videosAprovadosCount', 'videos_aprovados_count'], 0)) || 0,
    tier: normalizePerformanceTier(pick(raw, ['faixa'], 'sem_dados')),
    averageVersions: numOrNull(pick(raw, ['mediaVersoes'], null)),
    approvedFirstTry: Number(pick(raw, ['aprovadosDePrimeira'], 0)) || 0,
    approvedWithDeadline: Number(pick(raw, ['aprovadosComPrazo'], 0)) || 0,
    approvedOnTime: Number(pick(raw, ['aprovadosNoPrazo'], 0)) || 0,
    previousAverageScore: numOrNull(pick(raw, ['notaMediaAnterior'], null)),
    inProgress: Number(pick(raw, ['emAndamento'], 0)) || 0,
    inAdjustment: Number(pick(raw, ['emAjuste'], 0)) || 0,
    overdue: Number(pick(raw, ['atrasados'], 0)) || 0,
    videos: videos.map((v) => ({
      videoId: String(pick(v, ['videoId', 'id'], '')),
      name: pick(v, ['nome', 'name'], ''),
      projectName: pick(v, ['projetoNome', 'projectName'], ''),
      score: numOrNull(pick(v, ['nota', 'score'], null)),
      versions: Number(pick(v, ['versoes', 'versions'], 1)) || 1,
      approvedAt: pick(v, ['aprovadoEm', 'approvedAt'], ''),
      onTime: pick<boolean | null>(v, ['noPrazo', 'onTime'], null),
    })),
  }
}

function mapQueueItem(raw: Raw): QueueVideoItem {
  return {
    link: String(pick(raw, ['link', 'publicLink', 'public_link', 'slug'], '')),
    title: pick(raw, ['title', 'name', 'titulo'], 'Sem título'),
    posterUrl: pick<string | null>(raw, ['posterUrl', 'poster', 'thumbnailUrl', 'thumbnail'], null),
    status: normalizeStatus(pick(raw, ['status'], 'pendente')),
  }
}

function mapGalleryVideoItem(raw: Raw): GalleryVideoItem {
  const videoPaiRaw = pick<Raw | null>(raw, ['videoPai', 'video_pai'], null)
  return {
    id: String(pick(raw, ['id', '_id', 'videoId'], '')),
    videoPaiId: pick<string | null>(raw, ['videoPaiId', 'video_pai_id'], videoPaiRaw?.id ?? null),
    link: String(pick(raw, ['link', 'publicLink', 'public_link', 'slug'], '')),
    title: pick(raw, ['nomeArquivo', 'nome_arquivo', 'title', 'name', 'titulo'], 'Sem título'),
    posterUrl: pick<string | null>(raw, ['posterUrl', 'poster', 'thumbnailUrl', 'thumbnail'], null),
    status: normalizeStatus(pick(raw, ['status'], 'pendente')),
    processingStatus: normalizeProcessing(
      pick(raw, ['statusProcessamento', 'status_processamento'], 'pronto'),
    ),
    version: Number(pick(raw, ['versao', 'version'], 1)) || 1,
    createdAt: pick<string | null>(raw, ['criadoEm', 'criado_em', 'createdAt'], null),
    fileRemovedAt: pick<string | null>(raw, ['arquivoRemovidoEm', 'arquivo_removido_em', 'fileRemovedAt'], null),
  }
}

/**
 * Some da galeria pública os vídeos que já foram substituídos por uma nova
 * versão — mesmo problema que dashboard/projeto resolvem com `resolveLatestVersions`
 * (lib/services.ts:281), mas a galeria não tem a cadeia completa de ids, só
 * precisa saber "alguém aponta pra mim como pai?" pra se esconder.
 *
 * Desde 28/08 o backend já devolve uma entrada por cadeia (sempre a versão mais
 * recente), então na prática isto não filtra mais nada — fica como rede de
 * segurança, e porque `id`/`videoPaiId` continuam expostos na resposta.
 */
function hideSupersededGalleryVideos(videos: GalleryVideoItem[]): GalleryVideoItem[] {
  const supersededIds = new Set<string>()
  for (const v of videos) if (v.videoPaiId) supersededIds.add(v.videoPaiId)
  return videos.filter((v) => !supersededIds.has(v.id))
}

function normalizePortfolioMediaType(raw: unknown): PortfolioItemMediaType {
  const s = String(raw ?? '').toLowerCase()
  if (['design', 'arte', 'peca', 'peça', 'grafico', 'gráfico'].includes(s)) return 'design'
  if (['foto', 'photo', 'image', 'imagem'].includes(s)) return 'foto'
  return 'video'
}

function mapPortfolioItem(raw: Raw): PortfolioItem {
  return {
    id: String(pick(raw, ['id', '_id'], '')),
    mediaType: normalizePortfolioMediaType(pick(raw, ['tipoMidia', 'tipo_midia', 'mediaType'], 'video')),
    title: pick(raw, ['titulo', 'title', 'nomeArquivo', 'nome_arquivo', 'name'], 'Sem título'),
    description: pick<string | null>(raw, ['descricao', 'description'], null),
    videoUrl: pick<string | null>(raw, ['videoUrl', 'video_url', 'url', 'urlStorage'], null),
    posterUrl: pick<string | null>(raw, ['posterUrl', 'poster', 'thumbnailUrl', 'thumbnail'], null),
    processingStatus: normalizeProcessing(
      pick(raw, ['statusProcessamento', 'status_processamento'], 'pronto'),
    ),
    order: Number(pick(raw, ['ordem', 'order'], 0)) || 0,
    highlighted: Boolean(pick(raw, ['destaque', 'highlighted'], false)),
    createdAt: pick<string | null>(raw, ['criadoEm', 'criado_em', 'createdAt'], null),
  }
}

function mapPortfolio(raw: Raw): Portfolio {
  const videos = asArray(pick(raw, ['videos'], []))
    .map(mapPortfolioItem)
    .sort((a, b) => a.order - b.order)
  return {
    id: String(pick(raw, ['id', '_id'], '')),
    name: pick(raw, ['nome', 'name', 'titulo'], 'Sem título'),
    description: pick<string | null>(raw, ['descricao', 'description'], null),
    link: String(pick(raw, ['link', 'linkPublico', 'link_publico', 'slug'], '')),
    categoryId: pick<string | null>(raw, ['categoriaId', 'categoria_id', 'categoryId'], null),
    coverUrl: pick<string | null>(
      raw,
      ['capaUrl', 'coverUrl', 'cover_url'],
      videos[0]?.posterUrl ?? null,
    ),
    clientId: pick<string | null>(raw, ['clienteId', 'cliente_id', 'clientId'], null),
    videos,
    createdAt: pick<string | null>(raw, ['criadoEm', 'criado_em', 'createdAt'], null),
    updatedAt: pick<string | null>(raw, ['atualizadoEm', 'atualizado_em', 'updatedAt'], null),
  }
}

function mapPortfolioCategory(raw: Raw): PortfolioCategory {
  return {
    id: String(pick(raw, ['id', '_id'], '')),
    name: pick(raw, ['nome', 'name'], 'Sem título'),
    order: Number(pick(raw, ['ordem', 'order'], 0)) || 0,
    coverUrl: pick<string | null>(raw, ['capaUrl', 'capa_url', 'coverUrl', 'cover_url'], null),
  }
}

function mapPortfolioLink(raw: Raw): PortfolioLink {
  return {
    id: String(pick(raw, ['id', '_id'], '')),
    label: pick(raw, ['rotulo', 'label', 'titulo', 'title'], ''),
    url: pick(raw, ['url', 'link'], ''),
  }
}

const PORTFOLIO_TEMPLATE_IDS: PortfolioTemplateId[] = [
  'minimalista',
  'grade',
  'revista',
  'editorial-escuro',
  'retrato',
]

function normalizePortfolioTemplateId(raw: unknown): PortfolioTemplateId | null {
  const s = String(raw ?? '').toLowerCase()
  return (PORTFOLIO_TEMPLATE_IDS as string[]).includes(s) ? (s as PortfolioTemplateId) : null
}

function mapPortfolioProfile(raw: Raw): PortfolioProfile {
  return {
    photoUrl: pick<string | null>(raw, ['fotoUrl', 'foto_url', 'photoUrl'], null),
    coverUrl: pick<string | null>(raw, ['capaUrl', 'capa_url', 'coverUrl'], null),
    bio: pick<string | null>(raw, ['bio', 'biografia'], null),
    links: asArray(pick(raw, ['links', 'linksContato', 'links_contato'], [])).map(mapPortfolioLink),
    hubLink: String(pick(raw, ['linkHub', 'link_hub', 'hubLink', 'link'], '')),
    templateId: normalizePortfolioTemplateId(pick(raw, ['templateId', 'template_id', 'tema', 'theme'], null)),
  }
}

function mapPortfolioHubItem(raw: Raw): PortfolioHubItem {
  // Logo do cliente vinculado ao álbum (Portfolio.clientId) — backend ainda
  // não confirma o formato, então aceita tanto aninhado (cliente.branding.logoUrl)
  // quanto achatado (logoUrl/clienteLogoUrl) na resposta do hub.
  const clienteRaw = pick<Raw | null>(raw, ['cliente', 'client'], null)
  const clienteBranding = mapBranding(pick<Raw | null>(clienteRaw, ['branding'], null))
  return {
    id: String(pick(raw, ['id', '_id'], '')),
    name: pick(raw, ['nome', 'name', 'titulo'], 'Sem título'),
    description: pick<string | null>(raw, ['descricao', 'description'], null),
    link: String(pick(raw, ['link', 'linkPublico', 'link_publico', 'slug'], '')),
    coverUrl: pick<string | null>(raw, ['capaUrl', 'coverUrl', 'cover_url'], null),
    mediaType: normalizePortfolioMediaType(
      pick(raw, ['tipoMidiaPredominante', 'tipo_midia_predominante', 'mediaType', 'tipoMidia'], 'video'),
    ),
    logoUrl:
      clienteBranding?.logoUrl ??
      pick<string | null>(raw, ['logoUrl', 'clienteLogoUrl', 'cliente_logo_url'], null),
  }
}

function mapAdminUser(raw: Raw): AdminUser {
  const base = mapUser(raw)
  const s = String(pick(raw, ['status'], 'ativo')).toLowerCase()
  const status: UserStatus = ['suspenso', 'suspended'].includes(s) ? 'suspended' : 'active'
  return {
    ...base,
    status,
    createdAt: pick<string | null>(raw, ['criadoEm', 'criado_em', 'createdAt'], null),
    plan: pick<PlanId | null>(raw, ['plan', 'plano'], null),
  }
}

function normalizeNotificationType(raw: unknown): NotificationType {
  const s = String(raw ?? '')
  if (
    s === 'comentario_cliente' ||
    s === 'aprovacao_cliente' ||
    s === 'ajuste_solicitado' ||
    s === 'avaliacao_cliente' ||
    s === 'prazo_proximo' ||
    s === 'prazo_vencido' ||
    s === 'nova_demanda' ||
    s === 'mencao_demanda' ||
    s === 'comentario_demanda' ||
    s === 'aguardando_cliente' ||
    s === 'lembrete_gravacao' ||
    s === 'publicacao_ok' ||
    s === 'publicacao_erro'
  )
    return s
  return 'comentario_cliente'
}

function mapNotification(raw: Raw): AppNotification {
  const videoRaw = pick<Raw | null>(raw, ['video'], null)
  const projectRaw = pick<Raw | null>(videoRaw, ['project', 'projeto'], null)
  // O cliente pode vir aninhado direto no vídeo OU dentro do projeto,
  // dependendo do endpoint (mesma ambiguidade já resolvida em `mapVideo`) —
  // tenta os dois antes de cair pro nome do projeto por engano (era o que
  // acontecia antes: sem essa checagem, `clientRaw` ficava `null` sempre que
  // o backend não aninhava `cliente` dentro de `projeto`, e a badge do
  // cliente na notificação acabava mostrando o nome do projeto).
  const clientRaw = pick<Raw | null>(
    videoRaw,
    ['client', 'cliente'],
    pick<Raw | null>(projectRaw, ['client', 'cliente'], null),
  )
  const clientName =
    pick<string>(clientRaw, ['nome', 'name'], '') ||
    // Alguns retornos já vêm com o nome do cliente "achatado" direto no
    // vídeo (`clienteNome`/`clientName`), sem objeto aninhado.
    pick<string>(videoRaw, ['clienteNome', 'cliente_nome', 'clientName', 'client_name'], '')

  // `lembrete_gravacao` não tem vídeo — referencia um evento da escala
  // (`/recording-events`) em vez disso.
  const eventRaw = pick<Raw | null>(raw, ['event', 'evento', 'recordingEvent'], null)
  const demandRaw = pick<Raw | null>(raw, ['demanda', 'demand'], null)

  return {
    id: String(pick(raw, ['id', '_id'], cryptoId())),
    type: normalizeNotificationType(pick(raw, ['type', 'tipo'], null)),
    read: Boolean(pick(raw, ['lida', 'read'], false)),
    createdAt: pick<string | null>(raw, ['criadoEm', 'criado_em', 'createdAt'], null),
    video: videoRaw
      ? {
          id: String(pick(videoRaw, ['id', '_id'], '')),
          title: pick(videoRaw, ['nomeArquivo', 'nome_arquivo', 'title'], 'Vídeo'),
          posterUrl: pick<string | null>(videoRaw, ['thumbnailUrl', 'thumbnail_url', 'posterUrl'], null),
          publicLink: pick<string | null>(videoRaw, ['linkPublico', 'link_publico', 'publicLink'], null),
          projectName: pick(projectRaw, ['nome', 'name'], ''),
          clientName,
        }
      : null,
    event: eventRaw
      ? {
          id: String(pick(eventRaw, ['id', '_id'], '')),
          title: pick(eventRaw, ['title', 'titulo'], 'Gravação'),
          startAt: pick<string>(eventRaw, ['startAt', 'inicioEm', 'inicio_em'], ''),
          clientName: pick<string | null>(eventRaw, ['clientName', 'cliente_nome', 'clienteNome'], null),
        }
      : null,
    demand: demandRaw
      ? {
          id: String(pick(demandRaw, ['id', '_id'], '')),
          title: pick(demandRaw, ['titulo', 'title'], 'Demanda'),
          deadline: pick<string | null>(demandRaw, ['prazo', 'deadline'], null),
          clientName: pick<string | null>(demandRaw, ['clienteNome', 'clientName'], null),
        }
      : null,
  }
}

function mapNotificationPreferences(raw: Raw): NotificationPreferences {
  return {
    dailyDigest: Boolean(pick(raw, ['emailResumoDiario', 'dailyDigest'], true)),
    immediate: Boolean(pick(raw, ['emailImediato', 'immediate'], true)),
    mutedTypes: asArray<unknown>(pick(raw, ['emailTiposDesligados', 'mutedTypes'], [])).map(
      normalizeNotificationType,
    ),
  }
}

function cryptoId(): string {
  try {
    return crypto.randomUUID()
  } catch {
    return Math.random().toString(36).slice(2)
  }
}

/* -------------------------------- auth ----------------------------------- */

/** `{ user, access_token }` normal, ou o passo intermediário de seleção de conta. */
function mapLoginResult(res: Raw): LoginResult {
  if (pick<boolean>(res, ['requiresAccountSelection'], false)) {
    return {
      requiresAccountSelection: true,
      pendingToken: pick(res, ['pendingToken'], ''),
      accounts: asArray<Raw>(pick(res, ['accounts'], [])).map(mapAccountOption),
    }
  }
  const token = pick(res, ['access_token', 'accessToken'], '')
  const userRaw = pick<Raw | null>(res, ['user'], null)
  if (!token) throw new Error('Resposta de login sem token.')
  return { token, user: userRaw ? mapUser(userRaw) : mapUser(res) }
}

function mapAccountOption(raw: Raw): AccountOption {
  return {
    accountId: pick(raw, ['accountId', 'account_id'], ''),
    nomeAgencia: pick(raw, ['nomeAgencia', 'nome_agencia'], ''),
    role: pick(raw, ['role', 'teamRole'], 'owner') as TeamRole,
    isCurrent: pick(raw, ['isCurrent', 'is_current'], undefined) as boolean | undefined,
  }
}

export const authService = {
  async login(email: string, password: string): Promise<LoginResult> {
    const res = await api.post<Raw>('/auth/login', { email, senha: password }, { auth: false })
    return mapLoginResult(res)
  },

  /**
   * Termina o login quando `login` devolveu `requiresAccountSelection`
   * (passa o `pendingToken` recebido), ou troca a conta ativa de uma sessão
   * já logada (sem `pendingToken` — reaproveita o token da sessão atual).
   */
  async selectAccount(accountId: string, pendingToken?: string): Promise<AuthResponse> {
    if (isDemo()) {
      await delay(null, 300)
      return { token: DEMO_TOKEN, user: demoUser }
    }
    const res = await api.post<Raw>(
      '/auth/select-account',
      { accountId },
      pendingToken
        ? { auth: false, headers: { Authorization: `Bearer ${pendingToken}` } }
        : undefined,
    )
    const token = pick(res, ['access_token', 'accessToken'], '')
    const userRaw = pick<Raw | null>(res, ['user'], null)
    if (!token) throw new Error('Resposta de seleção de conta sem token.')
    return { token, user: userRaw ? mapUser(userRaw) : mapUser(res) }
  },

  /** Agências das quais o usuário logado é membro — para o seletor "trocar de agência". */
  async myAccounts(signal?: AbortSignal): Promise<AccountOption[]> {
    if (isDemo()) {
      await delay(null, 200)
      return [{ accountId: 'demo-account', nomeAgencia: 'Agência de exemplo (demo)', role: demoUser.teamRole, isCurrent: true }]
    }
    const res = await api.get<Raw[]>('/auth/my-accounts', { signal })
    return asArray<Raw>(res).map(mapAccountOption)
  },

  /**
   * Cadastro. O backend cria um projeto/vídeo de exemplo (isExemplo) junto
   * com a conta, então o dashboard já abre com conteúdo para explorar.
   */
  async register(input: {
    name: string
    email: string
    password: string
  }): Promise<AuthResponse> {
    const res = await api.post<Raw>(
      '/auth/register',
      { nome: input.name, email: input.email, senha: input.password },
      { auth: false },
    )
    const token = pick(res, ['access_token', 'accessToken'], '')
    const userRaw = pick<Raw | null>(res, ['user'], null)
    if (!token) throw new Error('Resposta de cadastro sem token.')
    return { token, user: userRaw ? mapUser(userRaw) : mapUser(res) }
  },

  /**
   * Solicita o e-mail de redefinição de senha. A UI trata a resposta como
   * sucesso sempre (não revela se o e-mail existe). `POST /auth/forgot-password`
   * ainda não existe no backend documentado em API.md — precisa ser
   * adicionado lá antes disso funcionar fora do demo.
   */
  async forgotPassword(email: string): Promise<void> {
    if (isDemo()) {
      await delay(null, 400)
      return
    }
    await api.post('/auth/forgot-password', { email }, { auth: false })
  },

  /** Redefine a senha a partir do token recebido por e-mail. */
  async resetPassword(token: string, password: string): Promise<void> {
    if (isDemo()) {
      await delay(null, 400)
      return
    }
    await api.post('/auth/reset-password', { token, novaSenha: password }, { auth: false })
  },

  /** Confirma o endereço de e-mail a partir do token recebido no link público. */
  async confirmEmail(token: string): Promise<void> {
    if (isDemo()) {
      await delay(null, 400)
      return
    }
    await api.post('/auth/confirm-email', { token }, { auth: false })
  },
}

/* ------------------------------- videos ---------------------------------- */

/** Teto de itens por página aceito pelo backend em `GET /videos`. */
const VIDEOS_PAGE_LIMIT = 100

/**
 * `GET /videos` passou a ser paginado (default `page=1&limit=50`, teto de
 * `limit=100`) — sem paginar de verdade nessa busca, contas com mais vídeos
 * que o limit pareciam estar com vídeos "sumindo" (truncados na primeira
 * página). Busca todas as páginas e agrega, já que dashboard/projetos ainda
 * listam tudo de uma vez (sem infinite scroll).
 */
async function fetchAllVideoPages(
  query: Record<string, string | number | undefined>,
  signal?: AbortSignal,
): Promise<Raw[]> {
  const items: Raw[] = []
  let page = 1
  for (;;) {
    const res = await api.get('/videos', { query: { ...query, page, limit: VIDEOS_PAGE_LIMIT }, signal })
    const pageItems = asArray<Raw>(res)
    items.push(...pageItems)
    const totalPages = pick<number>(res as Raw, ['totalPages', 'total_pages'], 1)
    if (pageItems.length === 0 || page >= totalPages) break
    page += 1
  }
  return items
}

/** Busca os vídeos de um projeto já resolvido, herdando o nome do cliente (não vem no item). */
async function fetchProjectVideos(project: Project, signal?: AbortSignal): Promise<Video[]> {
  const raw = await fetchAllVideoPages({ project_id: project.id }, signal)
  return raw.map((v) => mapVideo(v, { clientName: project.client?.name ?? null }))
}

/**
 * Agrega "todos os vídeos" da conta numa única chamada (`GET /videos` sem
 * `project_id`). O item retornado não vem com o nome do cliente embutido
 * (mesmo formato de `GET /videos?project_id=`), então busca a lista de
 * projetos em paralelo só pra resolver `projectId -> clientName`. Dashboard,
 * projetos e canal do cliente chamam `list()` sem `projectId`
 * independentemente; um cache curto evita repetir as 2 chamadas em
 * navegações próximas no tempo. Não é passado `signal` porque a mesma
 * promise é compartilhada entre chamadores independentes.
 */
const ALL_VIDEOS_CACHE_TTL_MS = 8000
let allVideosCache: { promise: Promise<Video[]>; expiresAt: number } | null = null

function invalidateAllVideosCache() {
  allVideosCache = null
}

function fetchAllVideosCached(): Promise<Video[]> {
  const now = Date.now()
  if (allVideosCache && allVideosCache.expiresAt > now) return allVideosCache.promise

  const promise = (async () => {
    const [projects, raw] = await Promise.all([projectService.list(), fetchAllVideoPages({})])
    const clientNameByProjectId = new Map(projects.map((p) => [p.id, p.client?.name ?? '']))
    const videos = raw.map((v) => {
      const projectId = pick<string | null>(v, ['projectId', 'project_id'], null)
      return mapVideo(v, { clientName: (projectId && clientNameByProjectId.get(projectId)) ?? '' })
    })
    return videos.sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''))
  })()
  promise.catch(() => invalidateAllVideosCache())
  allVideosCache = { promise, expiresAt: now + ALL_VIDEOS_CACHE_TTL_MS }
  return promise
}

export const videoService = {
  /**
   * Sem `projectId`: agrega os vídeos de TODOS os projetos da conta (o
   * backend só lista por projeto — `GET /videos?project_id=`), usado pelo
   * dashboard, via cache curto (ver `fetchAllVideosCached`). Com `projectId`:
   * lista só os daquele projeto.
   */
  async list(projectId?: string, signal?: AbortSignal): Promise<Video[]> {
    if (isDemo()) {
      return delay(
        resolveLatestVersions(projectId ? demoVideosForProject(projectId) : demoVideos),
      )
    }
    if (projectId) {
      const project = await projectService.get(projectId, signal)
      return resolveLatestVersions(await fetchProjectVideos(project, signal))
    }
    return resolveLatestVersions(await fetchAllVideosCached())
  },

  /**
   * Página única de vídeos de um projeto (`GET /videos?project_id=&page=&limit=`),
   * para telas com "carregar mais" em vez de agregar tudo de uma vez como o
   * `list()` acima faz (ver `fetchAllVideoPages`). Não resolve `clientName`
   * por vídeo — quem chama isso já está numa tela de projeto único e não
   * precisa repetir o nome do cliente por card. Quem usa isso é responsável
   * por acumular as páginas e rodar `resolveLatestVersions` sobre a lista
   * acumulada a cada nova página (a API lista mais recente primeiro por
   * versão, então a versão nova sempre chega numa página igual ou anterior à
   * da antiga).
   */
  async listPage(
    projectId: string,
    opts: { page: number; limit?: number } = { page: 1 },
    signal?: AbortSignal,
  ): Promise<{ videos: Video[]; hasMore: boolean }> {
    if (isDemo()) {
      return delay({ videos: demoVideosForProject(projectId), hasMore: false })
    }
    const limit = opts.limit ?? VIDEOS_PAGE_LIMIT
    const res = await api.get('/videos', {
      query: { project_id: projectId, page: opts.page, limit },
      signal,
    })
    const raw = asArray<Raw>(res)
    const totalPages = pick<number>(res as Raw, ['totalPages', 'total_pages'], opts.page)
    return { videos: raw.map((v) => mapVideo(v)), hasMore: opts.page < totalPages }
  },

  /** Não existe `GET /videos/:id` no backend — resolve buscando entre todos os projetos. */
  async get(id: string, signal?: AbortSignal): Promise<Video> {
    if (isDemo()) {
      const resolved = resolveLatestVersions(demoVideos)
      return delay(resolved.find((v) => v.id === id) ?? resolved[0])
    }
    const all = await videoService.list(undefined, signal)
    const found = all.find((v) => v.id === id)
    if (!found) throw new ApiError('Vídeo não encontrado.', 404)
    return found
  },

  /** Passo 1 do upload: pega a presigned URL do R2. */
  async getUploadUrl(input: {
    fileName: string
    contentType: string
  }): Promise<{ uploadUrl: string; key: string; publicUrl: string | null; headers?: Record<string, string> }> {
    const res = await api.post<Raw>('/videos/upload-url', {
      nomeArquivo: input.fileName,
      contentType: input.contentType,
    })
    return {
      uploadUrl: pick(res, ['uploadUrl'], ''),
      key: pick(res, ['key'], ''),
      publicUrl: pick<string | null>(res, ['publicUrl'], null),
      headers: pick<Record<string, string> | undefined>(res, ['headers'], undefined),
    }
  },

  /** Passo 3 do upload: registra o vídeo no banco após subir pro R2. */
  async create(input: {
    projectId: string
    urlStorage: string
    nomeArquivo: string
    versao?: number
  }): Promise<Video> {
    const res = await api.post<Raw>('/videos', {
      projectId: input.projectId,
      urlStorage: input.urlStorage,
      nomeArquivo: input.nomeArquivo,
      versao: input.versao,
    })
    invalidateAllVideosCache()
    return mapVideo(res)
  },

  /**
   * Sobe uma nova versão vinculada a um vídeo existente (ex.: cliente pediu
   * ajuste e o editor reenvia a correção). O backend cria uma linha nova com
   * `videoPaiId` apontando pro vídeo atual e incrementa `versao`.
   *
   * A linha nova ganha um `linkPublico` próprio, mas **o link que o cliente já
   * tem continua valendo**: o público resolve qualquer link da cadeia para a
   * versão mais recente, e a resposta traz `linkPublicoEfetivo` com esse link
   * estável (é ele que `mapVideo` expõe como `publicLink`). Ou seja: nova
   * versão substitui de verdade, sem reenviar link pro cliente.
   *
   * Comentários/avaliações antigos seguem ligados à linha antiga (histórico) e
   * o status do vídeo antigo não é alterado pelo backend.
   */
  async newVersion(
    videoId: string,
    input: { urlStorage: string; nomeArquivo: string },
  ): Promise<Video> {
    if (isDemo()) return delay(demoNewVersion(videoId, input.nomeArquivo), 300)
    const res = await api.post<Raw>(`/videos/${videoId}/new-version`, {
      urlStorage: input.urlStorage,
      nomeArquivo: input.nomeArquivo,
    })
    invalidateAllVideosCache()
    return mapVideo(res)
  },

  /**
   * Define/edita o prazo de entrega do vídeo. Só o owner deve chamar isto (a
   * UI esconde a edição do editor); o backend também deve validar.
   */
  async updateDeadline(id: string, deadline: string | null): Promise<Video> {
    if (isDemo()) {
      const found = demoVideos.find((v) => v.id === id)
      return delay({ ...(found ?? demoVideos[0]), id, deadline }, 300)
    }
    const res = await api.patch<Raw>(`/videos/${id}/deadline`, { deadline })
    invalidateAllVideosCache()
    return mapVideo(res)
  },

  /** Renomeia o vídeo. Owner e cliente (via link público) podem chamar isto. */
  async updateTitle(id: string, title: string): Promise<Video> {
    if (isDemo()) {
      const found = demoVideos.find((v) => v.id === id)
      if (!found) throw new ApiError('Vídeo não encontrado.', 404)
      found.title = title
      return delay(found, 300)
    }
    const res = await api.patch<Raw>(`/videos/${id}/titulo`, { nomeArquivo: title })
    invalidateAllVideosCache()
    return mapVideo(res)
  },

  /** Define a lista de responsáveis pelo vídeo (só o owner deve chamar). A UI atual envia um único item. */
  async assignEditor(id: string, editorId: string | null): Promise<Video> {
    if (isDemo()) {
      const found = demoVideos.find((v) => v.id === id)
      return delay({ ...(found ?? demoVideos[0]), id, editorId }, 300)
    }
    const res = await api.patch<Raw>(`/videos/${id}/editor-responsavel`, {
      editorIds: editorId ? [editorId] : [],
    })
    invalidateAllVideosCache()
    return mapVideo(res)
  },

  /** Baixa o arquivo original — usa a própria `urlStorage` do vídeo, sem endpoint dedicado. */
  async getDownloadOriginalUrl(id: string): Promise<{ url: string; filename: string }> {
    if (isDemo()) {
      await delay(null, 300)
      const found = demoVideos.find((v) => v.id === id)
      return {
        url: found?.originalUrl || found?.url || found?.posterUrl || '/placeholder.svg',
        filename: `${found?.title ?? 'video'}-original.mp4`,
      }
    }
    const video = await videoService.get(id)
    const url = video.originalUrl ?? video.url
    if (!url) throw new ApiError('Arquivo original indisponível.', 404)
    return { url, filename: video.title || `video-${id}-original` }
  },

  /** Exclui o vídeo (só o owner deve chamar). */
  async remove(id: string): Promise<void> {
    if (isDemo()) {
      const idx = demoVideos.findIndex((v) => v.id === id)
      if (idx !== -1) demoVideos.splice(idx, 1)
      return void (await delay(null, 300))
    }
    await api.delete(`/videos/${id}`)
    invalidateAllVideosCache()
  },

  /**
   * Define o status do vídeo diretamente pelo owner/editor (ex.: ações em lote
   * no dashboard), sem passar pelo fluxo de aprovação do cliente no link
   * público. Autenticado, exige role owner/editor (ver API.md).
   */
  async updateStatus(id: string, status: VideoStatus): Promise<Video> {
    if (isDemo()) {
      const found = demoVideos.find((v) => v.id === id)
      if (!found) throw new ApiError('Vídeo não encontrado.', 404)
      found.status = status
      return delay(found, 300)
    }
    const res = await api.patch<Raw>(`/videos/${id}/status`, { status })
    invalidateAllVideosCache()
    return mapVideo(res)
  },

  /**
   * Move o vídeo entre as etapas do quadro Kanban (planejado → ... →
   * entregue) — eixo interno da agência, independente do `status` de decisão
   * do cliente (ver `ProductionStage`). O backend também avança
   * `aguardando_aprovacao` → `aprovado`/`ajustes` sozinho quando o cliente
   * decide pelo link público; esta rota é para as demais transições manuais.
   */
  async updateStage(id: string, etapa: ProductionStage): Promise<Video> {
    if (isDemo()) {
      const found = demoVideos.find((v) => v.id === id)
      if (!found) throw new ApiError('Vídeo não encontrado.', 404)
      found.productionStage = etapa
      return delay(found, 300)
    }
    const res = await api.patch<Raw>(`/videos/${id}/etapa`, { etapa })
    invalidateAllVideosCache()
    return mapVideo(res)
  },
}

/* ------------------------------ clients ---------------------------------- */

export const clientService = {
  async list(signal?: AbortSignal): Promise<Client[]> {
    if (isDemo()) return delay(demoClients)
    const res = await api.get('/clients', { signal })
    return asArray(res).map(mapClient)
  },
  async get(id: string, signal?: AbortSignal): Promise<Client> {
    if (isDemo()) {
      const found = demoClients.find((c) => c.id === id)
      if (!found) throw new ApiError('Cliente não encontrado.', 404)
      return delay(found)
    }
    const res = await api.get<Raw>(`/clients/${id}`, { signal })
    return mapClient(res)
  },
  async create(input: { name: string; email?: string; customFields?: Record<string, string> }): Promise<Client> {
    if (isDemo()) {
      const created: Client = {
        id: `c-${Date.now()}`,
        name: input.name,
        email: input.email ?? '',
        isExample: false,
        description: null,
        photoUrl: null,
        branding: null,
        customFields: input.customFields ?? {},
        responsibleId: null,
      }
      demoClients.push(created)
      return delay(created, 300)
    }
    const res = await api.post<Raw>('/clients', {
      nome: input.name,
      email: input.email,
      camposPersonalizados: input.customFields,
    })
    return mapClient(res)
  },
  async update(
    id: string,
    input: {
      name?: string
      email?: string
      description?: string | null
      photoUrl?: string | null
      customFields?: Record<string, string>
      responsibleId?: string | null
    },
  ): Promise<Client> {
    if (isDemo()) {
      const found = demoClients.find((c) => c.id === id)
      if (!found) throw new ApiError('Cliente não encontrado.', 404)
      if (input.name !== undefined) found.name = input.name
      if (input.email !== undefined) found.email = input.email
      if (input.description !== undefined) found.description = input.description
      if (input.photoUrl !== undefined) found.photoUrl = input.photoUrl
      if (input.customFields !== undefined) found.customFields = input.customFields
      if (input.responsibleId !== undefined) found.responsibleId = input.responsibleId
      return delay(found, 300)
    }
    const res = await api.patch<Raw>(`/clients/${id}`, {
      nome: input.name,
      email: input.email,
      descricao: input.description,
      fotoUrl: input.photoUrl,
      camposPersonalizados: input.customFields,
      responsavelId: input.responsibleId,
    })
    return mapClient(res)
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/clients/${id}`)
  },

  /**
   * Passo 1 do upload da foto de perfil: presigned URL pro R2. Path/body
   * seguem o mesmo formato de `userService.getBrandingUploadUrl` — endpoint
   * ainda não documentado em API.md, precisa ser confirmado com o back.
   */
  async getPhotoUploadUrl(input: {
    clientId: string
    fileName: string
    contentType: string
  }): Promise<{ uploadUrl: string; key: string; publicUrl: string | null; headers?: Record<string, string> }> {
    const res = await api.post<Raw>(`/clients/${input.clientId}/photo-upload-url`, {
      nomeArquivo: input.fileName,
      contentType: input.contentType,
    })
    return {
      uploadUrl: pick(res, ['uploadUrl'], ''),
      key: pick(res, ['key'], ''),
      publicUrl: pick<string | null>(res, ['publicUrl'], null),
      headers: pick<Record<string, string> | undefined>(res, ['headers'], undefined),
    }
  },

  /**
   * Passo 1 do upload do logo (marca própria) deste cliente — mesmo fluxo
   * presigned URL de `userService.getBrandingUploadUrl`, escopado ao cliente.
   * Endpoint ainda não existe no backend, ver `scratchpad/mensagem-backend-branding-cliente.md`.
   */
  async getBrandingUploadUrl(input: {
    clientId: string
    fileName: string
    contentType: string
  }): Promise<{ uploadUrl: string; key: string; publicUrl: string | null; headers?: Record<string, string> }> {
    const res = await api.post<Raw>(`/clients/${input.clientId}/branding/logo-upload-url`, {
      nomeArquivo: input.fileName,
      contentType: input.contentType,
    })
    return {
      uploadUrl: pick(res, ['uploadUrl'], ''),
      key: pick(res, ['key'], ''),
      publicUrl: pick<string | null>(res, ['publicUrl'], null),
      headers: pick<Record<string, string> | undefined>(res, ['headers'], undefined),
    }
  },

  /**
   * Passo 2: salva a marca própria do cliente (logo + cor de destaque).
   * Mesmo contrato de `userService.updateBranding`, escopado ao cliente —
   * sobrepõe a marca da agência nos links públicos deste cliente quando
   * definida (ver `resolveBranding`).
   */
  async updateBranding(
    clientId: string,
    input: { logoUrl?: string | null; accentColor?: string | null; secondaryColor?: string | null },
  ): Promise<Branding> {
    if (isDemo()) {
      const found = demoClients.find((c) => c.id === clientId)
      if (!found) throw new ApiError('Cliente não encontrado.', 404)
      const branding: Branding = {
        logoUrl: input.logoUrl !== undefined ? input.logoUrl : (found.branding?.logoUrl ?? null),
        agencyName: found.branding?.agencyName ?? null,
        accentColor:
          input.accentColor !== undefined ? input.accentColor : (found.branding?.accentColor ?? null),
        secondaryColor:
          input.secondaryColor !== undefined ? input.secondaryColor : (found.branding?.secondaryColor ?? null),
      }
      found.branding = branding.logoUrl || branding.accentColor || branding.secondaryColor ? branding : null
      return delay(branding, 300)
    }
    const body: Raw = { logoUrl: input.logoUrl, corDestaque: input.accentColor }
    // Só vai no body quando a tela mudou a secundária: o backend roda com
    // `forbidNonWhitelisted`, e um backend sem `corSecundaria` (branch
    // feat/cor-secundaria do Aprova-back ainda não publicada) recusaria até o
    // salvar só do logo.
    if (input.secondaryColor !== undefined) body.corSecundaria = input.secondaryColor
    const res = await api.patch<Raw>(`/clients/${clientId}/branding`, body)
    return (
      mapBranding(res) ?? {
        logoUrl: input.logoUrl ?? null,
        agencyName: null,
        accentColor: input.accentColor ?? null,
        secondaryColor: input.secondaryColor ?? null,
      }
    )
  },
}

/**
 * Schema de campos personalizados de cliente, por conta — owner define os
 * campos aqui (`/configuracoes/campos-cliente`); os valores em si ficam em
 * `Client.customFields`, editados na tela de detalhe de cada cliente.
 */
export const clientFieldService = {
  async list(signal?: AbortSignal): Promise<ClientFieldDefinition[]> {
    if (isDemo()) return delay(demoClientFields)
    const res = await api.get('/client-fields', { signal })
    return asArray(res)
      .map(mapClientFieldDefinition)
      .sort((a, b) => a.order - b.order)
  },

  async create(label: string): Promise<ClientFieldDefinition> {
    if (isDemo()) {
      const created: ClientFieldDefinition = {
        id: `cf-${Date.now()}`,
        label,
        order: demoClientFields.length,
      }
      demoClientFields.push(created)
      return delay(created, 200)
    }
    const res = await api.post<Raw>('/client-fields', { rotulo: label })
    return mapClientFieldDefinition(res)
  },

  async update(id: string, input: Partial<{ label: string; order: number }>): Promise<ClientFieldDefinition> {
    if (isDemo()) {
      const found = demoClientFields.find((f) => f.id === id)
      if (!found) throw new ApiError('Campo não encontrado.', 404)
      if (input.label !== undefined) found.label = input.label
      if (input.order !== undefined) found.order = input.order
      return delay(found, 200)
    }
    const res = await api.patch<Raw>(`/client-fields/${id}`, { rotulo: input.label, ordem: input.order })
    return mapClientFieldDefinition(res)
  },

  async remove(id: string): Promise<void> {
    if (isDemo()) {
      const idx = demoClientFields.findIndex((f) => f.id === id)
      if (idx >= 0) demoClientFields.splice(idx, 1)
      await delay(null, 200)
      return
    }
    await api.delete(`/client-fields/${id}`)
  },
}

/**
 * Trilha de auditoria do cliente (`GET /clients/:id/activity`) — timeline
 * paginada por cursor, gravada automaticamente pelo backend nas rotas já
 * existentes (aprovação, ajuste, comentário, nova versão, arquivo); o
 * frontend só lista, nunca cria um item diretamente. Endpoint pedido em
 * `scratchpad/mensagem-backend-central-cliente.md`.
 */
export const clientActivityService = {
  async list(
    clientId: string,
    params: { cursor?: string; limit?: number } = {},
    signal?: AbortSignal,
  ): Promise<{ items: ClientActivity[]; nextCursor: string | null }> {
    if (isDemo()) return delay(demoClientActivityPage(clientId, params))
    const res = await api.get<Raw>(`/clients/${clientId}/activity`, {
      query: { cursor: params.cursor, limit: params.limit },
      signal,
    })
    return {
      items: asArray<Raw>(res).map(mapClientActivity),
      nextCursor: pick<string | null>(res, ['nextCursor', 'next_cursor'], null),
    }
  },
}

/**
 * Arquivos operacionais internos do cliente (briefing, contrato, roteiro,
 * referência) — nunca aparecem em rotas públicas. Mesmo fluxo presigned URL
 * → PUT no R2 → registro usado por vídeos/branding. Endpoint pedido em
 * `scratchpad/mensagem-backend-central-cliente.md`.
 */
export const clientFileService = {
  async list(clientId: string, signal?: AbortSignal): Promise<ClientFile[]> {
    if (isDemo()) return delay(demoClientFiles.filter((f) => f.clientId === clientId))
    const res = await api.get(`/clients/${clientId}/files`, { signal })
    return asArray(res).map(mapClientFile)
  },

  /** Passo 1 do upload: presigned URL pro R2, mesmo formato de `clientService.getPhotoUploadUrl`. */
  async getUploadUrl(input: {
    clientId: string
    fileName: string
    contentType: string
  }): Promise<{ uploadUrl: string; key: string; publicUrl: string | null; headers?: Record<string, string> }> {
    const res = await api.post<Raw>(`/clients/${input.clientId}/files/upload-url`, {
      nomeArquivo: input.fileName,
      contentType: input.contentType,
    })
    return {
      uploadUrl: pick(res, ['uploadUrl'], ''),
      key: pick(res, ['key'], ''),
      publicUrl: pick<string | null>(res, ['publicUrl'], null),
      headers: pick<Record<string, string> | undefined>(res, ['headers'], undefined),
    }
  },

  /** Passo 2: registra o arquivo já enviado ao R2. */
  async create(
    clientId: string,
    input: {
      fileName: string
      fileUrl: string
      mimeType: string
      sizeBytes?: number
      category?: ClientFileCategory
      description?: string
    },
  ): Promise<ClientFile> {
    if (isDemo()) {
      const created: ClientFile & { clientId: string } = {
        id: `file-${Date.now()}`,
        clientId,
        fileName: input.fileName,
        fileUrl: input.fileUrl,
        mimeType: input.mimeType,
        sizeBytes: input.sizeBytes ?? null,
        category: input.category ?? 'outro',
        description: input.description ?? null,
        uploadedByName: 'Você (demo)',
        createdAt: new Date().toISOString(),
      }
      demoClientFiles.push(created)
      return delay(created, 300)
    }
    const res = await api.post<Raw>(`/clients/${clientId}/files`, {
      nomeArquivo: input.fileName,
      urlStorage: input.fileUrl,
      mimeType: input.mimeType,
      // Sem tamanhoBytes: o backend mede o arquivo no R2 sozinho e recusa o
      // campo (forbidNonWhitelisted).
      categoria: input.category,
      descricao: input.description,
    })
    return mapClientFile(res)
  },

  async update(
    clientId: string,
    fileId: string,
    input: { category?: ClientFileCategory; description?: string | null },
  ): Promise<ClientFile> {
    if (isDemo()) {
      const found = demoClientFiles.find((f) => f.id === fileId && f.clientId === clientId)
      if (!found) throw new ApiError('Arquivo não encontrado.', 404)
      if (input.category !== undefined) found.category = input.category
      if (input.description !== undefined) found.description = input.description
      return delay(found, 200)
    }
    const res = await api.patch<Raw>(`/clients/${clientId}/files/${fileId}`, {
      categoria: input.category,
      descricao: input.description,
    })
    return mapClientFile(res)
  },

  async remove(clientId: string, fileId: string): Promise<void> {
    if (isDemo()) {
      const idx = demoClientFiles.findIndex((f) => f.id === fileId && f.clientId === clientId)
      if (idx >= 0) demoClientFiles.splice(idx, 1)
      await delay(null, 200)
      return
    }
    await api.delete(`/clients/${clientId}/files/${fileId}`)
  },
}

/* ------------------------------ projects --------------------------------- */

export const projectService = {
  /** O backend não filtra por cliente — busca tudo e filtra no front quando `clientId` é passado. */
  async list(clientId?: string, signal?: AbortSignal): Promise<Project[]> {
    if (isDemo())
      return delay(clientId ? demoProjects.filter((p) => p.clientId === clientId) : demoProjects)
    const res = await api.get('/projects', { signal })
    const all = asArray(res).map(mapProject)
    return clientId ? all.filter((p) => p.clientId === clientId) : all
  },
  async get(id: string, signal?: AbortSignal): Promise<Project> {
    if (isDemo()) return delay(demoProjects.find((p) => p.id === id) ?? demoProjects[0])
    const res = await api.get<Raw>(`/projects/${id}`, { signal })
    return mapProject(res)
  },
  /**
   * Sem `clientId` cria um projeto avulso: o link da galeria funciona igual,
   * sem cadastrar cliente. `contactName` é o nome livre de quem recebe.
   */
  async create(input: { name: string; clientId?: string | null; contactName?: string | null }): Promise<Project> {
    if (isDemo()) return delay(demoCreateProject(input), 300)
    const res = await api.post<Raw>('/projects', {
      nome: input.name,
      clientId: input.clientId || null,
      contatoAvulso: input.clientId ? null : input.contactName?.trim() || null,
    })
    return mapProject(res)
  },
  /** O que "liberar armazenamento" apagaria — alimenta a confirmação antes da exclusão. */
  async storageSummary(id: string, signal?: AbortSignal): Promise<ProjectStorageSummary> {
    if (isDemo()) return delay(demoProjectStorageSummary(id))
    const res = await api.get<Raw>(`/projects/${id}/storage`, { signal })
    return mapProjectStorageSummary(res)
  },
  /**
   * Apaga DEFINITIVAMENTE os arquivos de vídeo (todas as versões) de um projeto
   * com tudo aprovado. Comentários, notas, histórico e relatórios ficam. Só owner.
   */
  async releaseStorage(id: string): Promise<{ bytes: number; videos: number; releasedAt: string }> {
    if (isDemo()) return delay(demoReleaseProjectStorage(id), 600)
    const res = await api.post<Raw>(`/projects/${id}/release-storage`, {})
    return {
      bytes: Number(pick(res, ['bytes'], 0)) || 0,
      videos: Number(pick(res, ['videos'], 0)) || 0,
      releasedAt: pick(res, ['liberadoEm', 'releasedAt'], new Date().toISOString()),
    }
  },
  async update(
    id: string,
    input: { name?: string; clientId?: string; photoUrl?: string | null },
  ): Promise<Project> {
    if (isDemo()) return delay(demoUpdateProject(id, input), 300)
    const res = await api.patch<Raw>(`/projects/${id}`, {
      nome: input.name,
      clientId: input.clientId,
      fotoUrl: input.photoUrl,
    })
    return mapProject(res)
  },
  /**
   * Passo 1/2 da foto do projeto (só imagem, mesmo formato de
   * `clientService.getPhotoUploadUrl`): pega a presigned URL, sobe pro R2 e
   * grava a `publicUrl` com `update({ photoUrl })`. Sem branch demo — quem
   * chama isto já checou `isDemo()` e usa data URL no lugar.
   */
  async getPhotoUploadUrl(
    projectId: string,
    input: { fileName: string; contentType: string },
  ): Promise<{ uploadUrl: string; key: string; publicUrl: string | null; headers?: Record<string, string> }> {
    const res = await api.post<Raw>(`/projects/${projectId}/photo-upload-url`, {
      nomeArquivo: input.fileName,
      contentType: input.contentType,
    })
    return {
      uploadUrl: pick(res, ['uploadUrl'], ''),
      key: pick(res, ['key'], ''),
      publicUrl: pick<string | null>(res, ['publicUrl'], null),
      headers: pick<Record<string, string> | undefined>(res, ['headers'], undefined),
    }
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/projects/${id}`)
  },
  /** Atribui um editor ao projeto (só owner). Idempotente — retorna a lista atualizada de membros. */
  async assignMember(projectId: string, memberId: string): Promise<ProjectMember[]> {
    if (isDemo()) return delay(demoAssignProjectMember(projectId, memberId), 300)
    const res = await api.post<Raw>(`/projects/${projectId}/members/${memberId}`, {})
    return asArray(res).map(mapProjectMember)
  },
  /** Remove o acesso de um editor ao projeto (só owner). Retorna a lista atualizada de membros. */
  async removeMember(projectId: string, memberId: string): Promise<ProjectMember[]> {
    if (isDemo()) return delay(demoRemoveProjectMember(projectId, memberId), 300)
    const res = await api.delete<Raw>(`/projects/${projectId}/members/${memberId}`)
    return asArray(res).map(mapProjectMember)
  },
}

/** Cópia funda o bastante para o estado do componente não apontar para o fixture mutável do demo. */
/** Destino de mover/copiar: quadro extra + coluna, ou produção (`boardId` null) + etapa. */
export interface DemandDestination {
  boardId: string | null
  columnId?: string | null
  stage?: ProductionStage
  position?: number
}

function destinationBody(to: DemandDestination) {
  return {
    quadroId: to.boardId,
    ...(to.boardId ? { colunaId: to.columnId ?? null } : { etapa: to.stage }),
    ...(to.position !== undefined ? { posicao: to.position } : {}),
  }
}

function cloneDemand(d: Demand): Demand {
  return {
    ...d,
    labelIds: [...d.labelIds],
    collaboratorIds: [...d.collaboratorIds],
    checklist: d.checklist.map((c) => ({ ...c })),
    attachments: d.attachments.map((a) => ({ ...a })),
  }
}

/* ------------------------------ etiquetas ---------------------------------- */

/** Etiquetas do Kanban, da conta inteira — toda a equipe vê as mesmas. */
export const labelService = {
  async list(signal?: AbortSignal): Promise<BoardLabel[]> {
    if (isDemo()) return delay(demoLabels.map((l) => ({ ...l })))
    const res = await api.get('/labels', { signal })
    return asArray(res).map(mapLabel)
  },
  async create(input: { text: string; color: LabelColor }): Promise<BoardLabel> {
    if (isDemo()) return delay(demoCreateLabel(input), 200)
    return mapLabel(await api.post<Raw>('/labels', input))
  },
  async update(id: string, input: { text?: string; color?: LabelColor }): Promise<BoardLabel> {
    if (isDemo()) return delay(demoUpdateLabel(id, input), 200)
    return mapLabel(await api.patch<Raw>(`/labels/${id}`, input))
  },
  /** Apagar a etiqueta tira ela de todos os cards (cascade no backend). */
  async remove(id: string): Promise<void> {
    if (isDemo()) {
      await delay(demoRemoveLabel(id), 200)
      return
    }
    await api.delete(`/labels/${id}`)
  },
}

/* ------------------------------ demandas ---------------------------------- */

/**
 * Cards genéricos do Kanban (projeto/campanha/gravação/demanda) sem vídeo
 * associado — ver `scratchpad/mensagem-backend-demandas-genericas.md` pro
 * contrato completo negociado com o backend.
 */
export const demandService = {
  /** `archived: true` lista só os arquivados; padrão = os que estão no quadro. */
  /** Cards de um quadro: sem `boardId`, o quadro de produção. */
  async list(signal?: AbortSignal, opts?: { archived?: boolean; boardId?: string | null }): Promise<Demand[]> {
    const archived = Boolean(opts?.archived)
    const boardId = opts?.boardId ?? null
    // Cópia rasa: `demoDemands` é mutado in-place por create/update/remove (ver
    // lib/demo.ts), e o array retornado aqui vira o estado local do componente
    // (`useQuery` + `setData`). Sem a cópia, os dois apontam pro mesmo array e
    // uma criação otimista duplica a entrada (a mutação síncrona do módulo já
    // inclui o item novo antes do componente fazer o próprio append).
    if (isDemo())
      return delay(
        demoDemands.filter((d) => Boolean(d.archivedAt) === archived && d.boardId === boardId).map(cloneDemand),
      )
    const qs = new URLSearchParams()
    if (archived) qs.set('arquivadas', 'true')
    if (boardId) qs.set('quadroId', boardId)
    const res = await api.get(`/demandas${qs.size ? `?${qs}` : ''}`, { signal })
    return asArray(res).map(mapDemand)
  },
  /** Planejador: cards ativos com prazo entre `from` e `to`, de todos os quadros. */
  async agenda(from: Date, to: Date, signal?: AbortSignal): Promise<AgendaCard[]> {
    if (isDemo()) {
      const boards = demoListBoards()
      return delay(
        demoDemands
          .filter((d) => !d.archivedAt && d.deadline)
          .filter((d) => {
            const t = new Date(d.deadline!).getTime()
            return t >= from.getTime() && t <= to.getTime()
          })
          .sort((a, b) => new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime())
          .map((d) => ({
            ...cloneDemand(d),
            boardName: d.boardId ? boards.find((b) => b.id === d.boardId)?.name ?? null : null,
            clientName: demoClients.find((c) => c.id === d.clientId)?.name ?? null,
          })),
      )
    }
    const res = await api.get('/demandas/agenda', { query: { de: from.toISOString(), ate: to.toISOString() }, signal })
    return asArray(res).map((raw: Raw) => ({
      ...mapDemand(raw),
      boardName: pick<string | null>(raw, ['quadroNome', 'boardName'], null),
      clientName: pick<string | null>(raw, ['clienteNome', 'clientName'], null),
    }))
  },
  /** Um card (ativo ou arquivado), de qualquer quadro. */
  async get(id: string, signal?: AbortSignal): Promise<Demand> {
    if (isDemo()) return delay(cloneDemand(demoFindDemandOrThrow(id)))
    return mapDemand(await api.get<Raw>(`/demandas/${id}`, { signal }))
  },
  /** Move um card de quadro extra para outra coluna do mesmo quadro. */
  async updateColumn(id: string, columnId: string, position?: number): Promise<Demand> {
    if (isDemo()) return delay(cloneDemand(demoUpdateDemandColumn(id, columnId, position)), 300)
    const res = await api.patch<Raw>(
      `/demandas/${id}/coluna`,
      position === undefined ? { colunaId: columnId } : { colunaId: columnId, posicao: position },
    )
    return mapDemand(res)
  },
  async create(input: {
    title: string
    kind: DemandKind
    clientId?: string | null
    responsibleId?: string | null
    deadline?: string | null
    description?: string | null
    labelIds?: string[]
    collaboratorIds?: string[]
    /** Quadro extra; sem ele vai para o quadro de produção. */
    boardId?: string | null
    columnId?: string | null
    /** Etapa do card no quadro de produção (sem ela: Planejado). */
    stage?: ProductionStage
  }): Promise<Demand> {
    if (isDemo()) return delay(cloneDemand(demoCreateDemand(input)), 300)
    const res = await api.post<Raw>('/demandas', {
      quadroId: input.boardId || undefined,
      colunaId: input.boardId ? input.columnId || undefined : undefined,
      etapa: input.boardId ? undefined : input.stage,
      titulo: input.title,
      tipo: input.kind,
      clienteId: input.clientId,
      responsavelId: input.responsibleId,
      prazo: input.deadline,
      descricao: input.description,
      labelIds: input.labelIds,
      collaboratorIds: input.collaboratorIds,
    })
    return mapDemand(res)
  },
  async update(
    id: string,
    input: {
      title?: string
      kind?: DemandKind
      clientId?: string | null
      responsibleId?: string | null
      deadline?: string | null
      description?: string | null
      deadlineDone?: boolean
      /** Substitui o conjunto inteiro; `[]` limpa. */
      labelIds?: string[]
      /** Substitui o conjunto inteiro; `[]` limpa. */
      collaboratorIds?: string[]
    },
  ): Promise<Demand> {
    if (isDemo()) return delay(cloneDemand(demoUpdateDemand(id, input)), 300)
    const res = await api.patch<Raw>(`/demandas/${id}`, {
      titulo: input.title,
      tipo: input.kind,
      clienteId: input.clientId,
      responsavelId: input.responsibleId,
      prazo: input.deadline,
      descricao: input.description,
      prazoConcluido: input.deadlineDone,
      labelIds: input.labelIds,
      collaboratorIds: input.collaboratorIds,
    })
    return mapDemand(res)
  },
  /** Move a demanda entre etapas do quadro Kanban — mesmo shape de `videoService.updateStage`. */
  async updateStage(id: string, etapa: ProductionStage, position?: number): Promise<Demand> {
    if (isDemo()) return delay(cloneDemand(demoUpdateDemandStage(id, etapa, position)), 300)
    const res = await api.patch<Raw>(`/demandas/${id}/etapa`, position === undefined ? { etapa } : { etapa, posicao: position })
    return mapDemand(res)
  },
  /** Tira o card do quadro sem apagar (dá para restaurar). */
  async archive(id: string): Promise<Demand> {
    if (isDemo()) return delay(cloneDemand(demoSetDemandArchived(id, true)), 250)
    return mapDemand(await api.post<Raw>(`/demandas/${id}/arquivar`, {}))
  },
  /** Devolve o card ao fim da coluna em que estava. */
  async unarchive(id: string): Promise<Demand> {
    if (isDemo()) return delay(cloneDemand(demoSetDemandArchived(id, false)), 250)
    return mapDemand(await api.post<Raw>(`/demandas/${id}/desarquivar`, {}))
  },
  async addChecklistItem(id: string, text: string): Promise<ChecklistItem> {
    if (isDemo()) return delay({ ...demoAddChecklistItem(id, text) }, 200)
    return mapChecklistItem(await api.post<Raw>(`/demandas/${id}/checklist`, { texto: text }))
  },
  async updateChecklistItem(
    id: string,
    itemId: string,
    input: { text?: string; done?: boolean; position?: number },
  ): Promise<ChecklistItem> {
    if (isDemo()) return delay({ ...demoUpdateChecklistItem(id, itemId, input) }, 200)
    return mapChecklistItem(
      await api.patch<Raw>(`/demandas/${id}/checklist/${itemId}`, {
        texto: input.text,
        concluido: input.done,
        posicao: input.position,
      }),
    )
  },
  /**
   * Anexa um arquivo ao card: URL assinada → PUT direto no R2 (com progresso)
   * → registro. Devolve o card atualizado (a 1ª imagem vira capa sozinha).
   * No demo o arquivo fica só na memória da aba (object URL).
   */
  async uploadAttachment(id: string, file: File, onProgress?: (pct: number) => void, signal?: AbortSignal): Promise<Demand> {
    const contentType = resolveContentType(file)
    if (isDemo()) {
      onProgress?.(100)
      return delay(cloneDemand(demoAddDemandAttachment(id, file.name, URL.createObjectURL(file), contentType, file.size)), 400)
    }
    const presigned = await api.post<Raw>(`/demandas/${id}/anexos/upload-url`, { nomeArquivo: file.name, contentType })
    await uploadToPresignedUrl({
      url: pick(presigned, ['uploadUrl'], ''),
      file,
      headers: pick<Record<string, string> | undefined>(presigned, ['headers'], undefined),
      onProgress: (pct) => onProgress?.(pct),
      signal,
    })
    const res = await api.post<Raw>(`/demandas/${id}/anexos`, {
      nomeArquivo: file.name,
      urlStorage: pick(presigned, ['publicUrl'], ''),
      mimeType: contentType,
    })
    return mapDemand(res)
  },
  async removeAttachment(id: string, attachmentId: string): Promise<Demand> {
    if (isDemo()) return delay(cloneDemand(demoRemoveDemandAttachment(id, attachmentId)), 250)
    return mapDemand(await api.delete<Raw>(`/demandas/${id}/anexos/${attachmentId}`))
  },
  /** Capa de imagem (anexo) ou só de cor; os dois `null` tiram a capa. */
  async setCover(id: string, attachmentId: string | null, color: LabelColor | null = null): Promise<Demand> {
    if (isDemo()) return delay(cloneDemand(demoSetDemandCover(id, attachmentId, color)), 200)
    return mapDemand(await api.patch<Raw>(`/demandas/${id}/capa`, { anexoId: attachmentId, cor: attachmentId ? null : color }))
  },
  /** Move o card para outro quadro (`boardId` null = produção, usa `stage`). Sem posição: fim da coluna. */
  async move(id: string, to: DemandDestination): Promise<Demand> {
    if (isDemo()) return delay(cloneDemand(demoMoveDemand(id, to)), 300)
    return mapDemand(await api.post<Raw>(`/demandas/${id}/mover`, destinationBody(to)))
  },
  /** Cria uma cópia do card no destino. Anexos e comentários não vão junto. */
  async copy(
    id: string,
    to: DemandDestination & { title: string; keepChecklist: boolean; keepLabels: boolean; keepMembers: boolean },
  ): Promise<Demand> {
    if (isDemo()) return delay(cloneDemand(demoCopyDemand(id, to)), 300)
    return mapDemand(
      await api.post<Raw>(`/demandas/${id}/copiar`, {
        ...destinationBody(to),
        titulo: to.title,
        manterChecklist: to.keepChecklist,
        manterEtiquetas: to.keepLabels,
        manterMembros: to.keepMembers,
      }),
    )
  },
  /** Comentários do card, mais recente primeiro. */
  async listComments(id: string, signal?: AbortSignal): Promise<DemandComment[]> {
    if (isDemo()) return delay(demoListDemandComments(id))
    return asArray(await api.get(`/demandas/${id}/comentarios`, { signal })).map(mapDemandComment)
  },
  /** `mentions` = ids marcados com @ (recebem notificação). */
  async addComment(id: string, text: string, mentions: string[]): Promise<DemandComment> {
    if (isDemo()) return delay(demoAddDemandComment(id, text, mentions), 250)
    return mapDemandComment(await api.post<Raw>(`/demandas/${id}/comentarios`, { texto: text, mencionados: mentions }))
  },
  async updateComment(id: string, commentId: string, text: string): Promise<DemandComment> {
    if (isDemo()) return delay(demoUpdateDemandComment(id, commentId, text), 200)
    return mapDemandComment(await api.patch<Raw>(`/demandas/${id}/comentarios/${commentId}`, { texto: text }))
  },
  async removeComment(id: string, commentId: string): Promise<void> {
    if (isDemo()) {
      await delay(demoRemoveDemandComment(id, commentId), 200)
      return
    }
    await api.delete(`/demandas/${id}/comentarios/${commentId}`)
  },
  /** Histórico do card, mais recente primeiro. */
  async listActivity(id: string, signal?: AbortSignal): Promise<DemandActivity[]> {
    if (isDemo()) return delay(demoListDemandActivity(id))
    return asArray(await api.get(`/demandas/${id}/atividades`, { signal })).map(mapDemandActivity)
  },
  async removeChecklistItem(id: string, itemId: string): Promise<void> {
    if (isDemo()) {
      await delay(demoRemoveChecklistItem(id, itemId), 200)
      return
    }
    await api.delete(`/demandas/${id}/checklist/${itemId}`)
  },
  async remove(id: string): Promise<void> {
    if (isDemo()) return void (await delay(demoRemoveDemand(id), 300))
    await api.delete(`/demandas/${id}`)
  },
}

/* ------------------------------ portfólios -------------------------------- */

/**
 * Vitrine da agência (só owner): coleções de vídeos curadas manualmente, cada
 * uma com link público próprio (/p/:link) — distinto da galeria de projeto
 * (`projectService`/`getProjectGallery`), que espelha 1:1 os vídeos de uma
 * entrega e carrega status de aprovação. Aqui não há isso: um vídeo só entra
 * quando o owner escolhe (selecionando um já existente ou subindo um novo
 * direto pro portfólio), e a página pública nunca expõe cliente/projeto.
 *
 * Endpoints ainda não existem no backend — ver
 * `scratchpad/mensagem-backend-portfolios.md` para o contrato esperado. Até lá,
 * a experiência completa roda em modo demo.
 */
export const portfolioService = {
  async list(signal?: AbortSignal): Promise<Portfolio[]> {
    if (isDemo()) return delay(demoPortfolios)
    const res = await api.get('/portfolios', { signal })
    return asArray(res).map(mapPortfolio)
  },
  async get(id: string, signal?: AbortSignal): Promise<Portfolio> {
    if (isDemo()) {
      const found = demoPortfolios.find((p) => p.id === id)
      if (!found) throw new ApiError('Portfólio não encontrado.', 404)
      return delay(found)
    }
    const res = await api.get<Raw>(`/portfolios/${id}`, { signal })
    return mapPortfolio(res)
  },
  async create(input: { name: string; description?: string; categoryId?: string | null }): Promise<Portfolio> {
    if (isDemo()) return delay(demoCreatePortfolio(input), 300)
    const res = await api.post<Raw>('/portfolios', {
      nome: input.name,
      descricao: input.description,
      categoriaId: input.categoryId,
    })
    return mapPortfolio(res)
  },
  async update(
    id: string,
    input: {
      name?: string
      description?: string | null
      categoryId?: string | null
      coverUrl?: string | null
      clientId?: string | null
    },
  ): Promise<Portfolio> {
    if (isDemo()) return delay(demoUpdatePortfolio(id, input), 300)
    const res = await api.patch<Raw>(`/portfolios/${id}`, {
      nome: input.name,
      descricao: input.description,
      categoriaId: input.categoryId,
      capaUrl: input.coverUrl,
      clienteId: input.clientId,
    })
    return mapPortfolio(res)
  },
  async remove(id: string): Promise<void> {
    if (isDemo()) return void (await delay(demoDeletePortfolio(id), 300))
    await api.delete(`/portfolios/${id}`)
  },
  /** Passo 1/2 do upload de capa (só imagem, mesmo padrão de `clientService.getPhotoUploadUrl`). */
  async getCoverUploadUrl(
    portfolioId: string,
    input: { fileName: string; contentType: string },
  ): Promise<{ uploadUrl: string; key: string; publicUrl: string | null; headers?: Record<string, string> }> {
    const res = await api.post<Raw>(`/portfolios/${portfolioId}/cover-upload-url`, {
      nomeArquivo: input.fileName,
      contentType: input.contentType,
    })
    return {
      uploadUrl: pick(res, ['uploadUrl'], ''),
      key: pick(res, ['key'], ''),
      publicUrl: pick<string | null>(res, ['publicUrl'], null),
      headers: pick<Record<string, string> | undefined>(res, ['headers'], undefined),
    }
  },
  /** Adiciona um vídeo já existente (de qualquer projeto) ao portfólio — o backend copia url/poster nesse momento. */
  async addExistingVideo(
    portfolioId: string,
    videoId: string,
    input: { title?: string; description?: string } = {},
  ): Promise<Portfolio> {
    if (isDemo())
      return delay(demoAddExistingPortfolioVideo(portfolioId, videoId, input), 300)
    const res = await api.post<Raw>(`/portfolios/${portfolioId}/videos`, {
      videoId,
      titulo: input.title,
      descricao: input.description,
    })
    return mapPortfolio(res)
  },
  /**
   * Passo 1/3 do upload dedicado ao portfólio (mesmo shape de
   * `videoService.getUploadUrl`). Sem branch demo: quem chama isto já checou
   * `isDemo()` antes (mesmo padrão de `upload-view.tsx`), pra não gerar uma
   * URL presignada falsa que ninguém vai usar.
   */
  async getUploadUrl(
    portfolioId: string,
    input: { fileName: string; contentType: string },
  ): Promise<{
    uploadUrl: string
    key: string
    publicUrl: string | null
    headers?: Record<string, string>
  }> {
    const res = await api.post<Raw>(`/portfolios/${portfolioId}/upload-url`, {
      nomeArquivo: input.fileName,
      contentType: input.contentType,
    })
    return {
      uploadUrl: pick(res, ['uploadUrl'], ''),
      key: pick(res, ['key'], ''),
      publicUrl: pick<string | null>(res, ['publicUrl'], null),
      headers: pick<Record<string, string> | undefined>(res, ['headers'], undefined),
    }
  },
  /** Passo 3/3: registra o vídeo ou foto enviado direto pro portfólio (sem projeto/cliente por trás). */
  async confirmUpload(
    portfolioId: string,
    input: {
      urlStorage: string
      nomeArquivo: string
      mediaType: PortfolioItemMediaType
      title?: string
      description?: string
    },
  ): Promise<Portfolio> {
    if (isDemo())
      return delay(
        demoAddUploadedPortfolioVideo(portfolioId, {
          mediaType: input.mediaType,
          title: input.title || input.nomeArquivo,
          description: input.description ?? null,
          // Foto/design: `urlStorage` já É a imagem a mostrar (thumbnail e
          // tela cheia são a mesma URL, sem pipeline de otimização separado).
          // Vídeo: fica em `videoUrl`, o poster só chega depois do processamento.
          videoUrl: input.mediaType === 'video' ? input.urlStorage : null,
          posterUrl: input.mediaType === 'video' ? null : input.urlStorage,
        }),
        300,
      )
    const res = await api.post<Raw>(`/portfolios/${portfolioId}/videos/upload-complete`, {
      urlStorage: input.urlStorage,
      nomeArquivo: input.nomeArquivo,
      tipoMidia: input.mediaType,
      titulo: input.title,
      descricao: input.description,
    })
    return mapPortfolio(res)
  },
  async updateVideo(
    portfolioId: string,
    videoId: string,
    input: { title?: string; description?: string | null; highlighted?: boolean },
  ): Promise<Portfolio> {
    if (isDemo()) return delay(demoUpdatePortfolioVideo(portfolioId, videoId, input), 300)
    const res = await api.patch<Raw>(`/portfolios/${portfolioId}/videos/${videoId}`, {
      titulo: input.title,
      descricao: input.description,
      destaque: input.highlighted,
    })
    return mapPortfolio(res)
  },
  async removeVideo(portfolioId: string, videoId: string): Promise<Portfolio> {
    if (isDemo()) return delay(demoRemovePortfolioVideo(portfolioId, videoId), 300)
    const res = await api.delete<Raw>(`/portfolios/${portfolioId}/videos/${videoId}`)
    return mapPortfolio(res)
  },
  /** Reordena os vídeos do portfólio (botões subir/descer na UI de gestão). */
  async reorder(portfolioId: string, orderedVideoIds: string[]): Promise<Portfolio> {
    if (isDemo()) return delay(demoReorderPortfolioVideos(portfolioId, orderedVideoIds), 300)
    const res = await api.patch<Raw>(`/portfolios/${portfolioId}/videos/order`, {
      videoIds: orderedVideoIds,
    })
    return mapPortfolio(res)
  },
}

/* --------------------------- perfil do portfólio --------------------------- */

/**
 * Perfil da vitrine da agência (owner): uma foto + o hub público
 * (`/portfolio/:hubLink` no frontend) que reúne todos os portfólios,
 * agrupados pelas categorias abaixo. Distinto de `portfolioService`, que
 * gerencia cada álbum individualmente.
 */
export const portfolioProfileService = {
  async get(signal?: AbortSignal): Promise<PortfolioProfile> {
    if (isDemo()) return delay(demoPortfolioProfile)
    const res = await api.get<Raw>('/portfolio-profile', { signal })
    return mapPortfolioProfile(res)
  },
  /** Passo 1/2 do upload da foto de perfil (só imagem, mesmo padrão de `clientService.getPhotoUploadUrl`). */
  async getPhotoUploadUrl(input: {
    fileName: string
    contentType: string
  }): Promise<{ uploadUrl: string; key: string; publicUrl: string | null; headers?: Record<string, string> }> {
    const res = await api.post<Raw>('/portfolio-profile/photo-upload-url', {
      nomeArquivo: input.fileName,
      contentType: input.contentType,
    })
    return {
      uploadUrl: pick(res, ['uploadUrl'], ''),
      key: pick(res, ['key'], ''),
      publicUrl: pick<string | null>(res, ['publicUrl'], null),
      headers: pick<Record<string, string> | undefined>(res, ['headers'], undefined),
    }
  },
  async updatePhoto(photoUrl: string | null): Promise<PortfolioProfile> {
    if (isDemo()) return delay(demoUpdatePortfolioProfilePhoto(photoUrl), 300)
    const res = await api.patch<Raw>('/portfolio-profile', { fotoUrl: photoUrl })
    return mapPortfolioProfile(res)
  },
  /** Passo 1/2 do upload da capa do hub (só imagem, mesmo padrão da foto de perfil). */
  async getCoverUploadUrl(input: {
    fileName: string
    contentType: string
  }): Promise<{ uploadUrl: string; key: string; publicUrl: string | null; headers?: Record<string, string> }> {
    const res = await api.post<Raw>('/portfolio-profile/cover-upload-url', {
      nomeArquivo: input.fileName,
      contentType: input.contentType,
    })
    return {
      uploadUrl: pick(res, ['uploadUrl'], ''),
      key: pick(res, ['key'], ''),
      publicUrl: pick<string | null>(res, ['publicUrl'], null),
      headers: pick<Record<string, string> | undefined>(res, ['headers'], undefined),
    }
  },
  async updateCover(coverUrl: string | null): Promise<PortfolioProfile> {
    if (isDemo()) return delay(demoUpdatePortfolioProfileCover(coverUrl), 300)
    const res = await api.patch<Raw>('/portfolio-profile', { capaUrl: coverUrl })
    return mapPortfolioProfile(res)
  },
  /** Bio + links de contato + tema do hub — foto/capa têm fluxo de upload próprio, à parte. */
  async update(input: {
    bio?: string | null
    links?: { label: string; url: string }[]
    templateId?: PortfolioTemplateId | null
  }): Promise<PortfolioProfile> {
    if (isDemo()) return delay(demoUpdatePortfolioProfile(input), 300)
    const res = await api.patch<Raw>('/portfolio-profile', {
      bio: input.bio,
      links: input.links?.map((l) => ({ rotulo: l.label, url: l.url })),
      templateId: input.templateId,
    })
    return mapPortfolioProfile(res)
  },
  async listCategories(signal?: AbortSignal): Promise<PortfolioCategory[]> {
    if (isDemo()) return delay([...demoPortfolioCategories].sort((a, b) => a.order - b.order))
    const res = await api.get('/portfolio-categories', { signal })
    return asArray(res).map(mapPortfolioCategory).sort((a, b) => a.order - b.order)
  },
  async createCategory(input: { name: string }): Promise<PortfolioCategory> {
    if (isDemo()) return delay(demoCreateCategory(input), 300)
    const res = await api.post<Raw>('/portfolio-categories', { nome: input.name })
    return mapPortfolioCategory(res)
  },
  /** Renomeia e/ou troca a capa da categoria. `coverUrl: null` remove a capa (a vitrine volta a usar a do primeiro álbum). */
  async updateCategory(
    id: string,
    input: { name?: string; coverUrl?: string | null },
  ): Promise<PortfolioCategory> {
    if (isDemo()) return delay(demoUpdateCategory(id, input), 300)
    const res = await api.patch<Raw>(`/portfolio-categories/${id}`, {
      nome: input.name,
      capaUrl: input.coverUrl,
    })
    return mapPortfolioCategory(res)
  },
  /** Passo 1/2 do upload da capa da categoria (só imagem, mesmo padrão de `portfolioService.getCoverUploadUrl`). */
  async getCategoryCoverUploadUrl(
    categoryId: string,
    input: { fileName: string; contentType: string },
  ): Promise<{ uploadUrl: string; key: string; publicUrl: string | null; headers?: Record<string, string> }> {
    const res = await api.post<Raw>(`/portfolio-categories/${categoryId}/cover-upload-url`, {
      nomeArquivo: input.fileName,
      contentType: input.contentType,
    })
    return {
      uploadUrl: pick(res, ['uploadUrl'], ''),
      key: pick(res, ['key'], ''),
      publicUrl: pick<string | null>(res, ['publicUrl'], null),
      headers: pick<Record<string, string> | undefined>(res, ['headers'], undefined),
    }
  },
  /** Exclui a categoria — os álbuns associados ficam com `categoryId: null` ("Sem categoria"), não são apagados. */
  async removeCategory(id: string): Promise<void> {
    if (isDemo()) return void (await delay(demoRemoveCategory(id), 300))
    await api.delete(`/portfolio-categories/${id}`)
  },
  async reorderCategories(orderedIds: string[]): Promise<PortfolioCategory[]> {
    if (isDemo()) return delay(demoReorderCategories(orderedIds), 300)
    const res = await api.patch<Raw>('/portfolio-categories/order', { categoryIds: orderedIds })
    return asArray(res).map(mapPortfolioCategory)
  },
}

/* --------------------------- public (cliente) ---------------------------- */

export const publicService = {
  async getByLink(link: string, signal?: AbortSignal): Promise<PublicVideo> {
    if (isDemoVideoLink(link)) return delay(demoPublicVideo(link))
    const res = await api.get<Raw>(`/public/videos/${encodeURIComponent(link)}`, {
      auth: false,
      signal,
    })
    const projetoRaw = pick<Raw | null>(res, ['projeto', 'project'], null)
    const clienteRaw = pick<Raw | null>(res, ['cliente', 'client'], null)
    const agenciaRaw = pick<Raw | null>(res, ['agencia', 'agency', 'branding'], null)
    const overallRaw = pick<number | string | null>(res, ['notaGeral', 'nota_geral'], null)
    // Reaproveita `mapClient` (mesmos nomes de campo de `/clients`) pra extrair
    // a foto/descrição configuradas pelo owner, exibidas no modo Reels.
    const cliente = clienteRaw ? mapClient(clienteRaw) : null
    return {
      video: mapVideo(res, { clientName: cliente?.name ?? null }),
      comments: asArray(pick(res, ['comments'], [])).map(mapComment),
      previousVersionComments: asArray(
        pick(res, ['comentariosVersoesAnteriores', 'previousVersionComments'], []),
      ).map(mapPreviousVersionComment),
      ratings: asArray(pick(res, ['ratings'], [])).map(mapRating),
      ratingQuestions: asArray(pick(res, ['ratingQuestions', 'rating_questions'], []))
        .map(mapRatingQuestion)
        .sort((a, b) => a.order - b.order),
      overallRating: overallRaw === null || overallRaw === '' ? null : Number(overallRaw),
      projectName: pick<string | null>(projetoRaw, ['nome', 'name'], null),
      branding: mapBranding(agenciaRaw),
      queue: asArray(pick(res, ['queue'], []))
        .map(mapQueueItem)
        .filter((q) => q.link),
      clientPhotoUrl: cliente?.photoUrl ?? null,
      clientDescription: cliente?.description ?? null,
    }
  },

  /**
   * URL temporária de download, assinada pelo backend com
   * `Content-Disposition: attachment`. Ela deve ser aberta diretamente pelo
   * navegador (sem fetch/blob), especialmente para o Safari/iPhone não tentar
   * manter arquivos grandes em memória nem bloquear o download cross-origin.
   */
  async getDownloadUrl(
    link: string,
    type: 'original' | 'otimizado' = 'original',
  ): Promise<{ url: string; filename: string; type: 'original' | 'otimizado'; statusProcessing: string }> {
    if (isDemoVideoLink(link)) {
      const demo = await demoPublicVideo(link)
      const url = type === 'original' ? demo.video.originalUrl ?? demo.video.url : demo.video.url ?? demo.video.originalUrl
      return {
        url: url ?? '',
        filename: demo.video.title || 'video.mp4',
        type,
        statusProcessing: demo.video.processingStatus,
      }
    }
    const res = await api.get<Raw>(`/public/videos/${encodeURIComponent(link)}/download`, {
      auth: false,
      query: { tipo: type },
    })
    const returnedType = pick<string>(res, ['tipo', 'type'], type)
    return {
      url: pick<string>(res, ['url'], ''),
      filename: pick<string>(res, ['filename', 'nomeArquivo', 'nome_arquivo'], 'video.mp4'),
      type: returnedType === 'original' ? 'original' : 'otimizado',
      statusProcessing: pick<string>(res, ['statusProcessamento', 'status_processing'], ''),
    }
  },

  async addComment(
    link: string,
    input: { text: string; timestamp: number; author?: string; audioUrl?: string | null },
  ): Promise<Comment> {
    if (isDemoVideoLink(link))
      return delay(
        {
          id: cryptoId(),
          author: input.author || 'Você',
          timestamp: input.timestamp,
          text: input.text,
          audioUrl: input.audioUrl ?? null,
          createdAt: new Date().toISOString(),
          authorRole: 'client',
          parentId: null,
        },
        250,
      )
    const res = await api.post<Raw>(
      `/public/videos/${encodeURIComponent(link)}/comments`,
      {
        timestampVideo: input.timestamp,
        texto: input.text,
        autorNome: (input.author ?? '').trim() || 'Cliente',
        audioUrl: input.audioUrl ?? undefined,
      },
      { auth: false },
    )
    return mapComment(res)
  },

  /**
   * Presigned URL pra upload direto do áudio gravado pelo cliente (mesmo
   * padrão 3-etapas de `videoService.getUploadUrl`), pro comentário por voz.
   * Endpoint ainda não existe no backend — precisa ser criado lá seguindo
   * este mesmo contrato antes desta função funcionar fora do modo demo.
   */
  async getCommentAudioUploadUrl(
    link: string,
    input: { fileName: string; contentType: string },
  ): Promise<{ uploadUrl: string; key: string; publicUrl: string | null; headers?: Record<string, string> }> {
    const res = await api.post<Raw>(
      `/public/videos/${encodeURIComponent(link)}/comments/audio-upload-url`,
      { nomeArquivo: input.fileName, contentType: input.contentType },
      { auth: false },
    )
    return {
      uploadUrl: pick(res, ['uploadUrl'], ''),
      key: pick(res, ['key'], ''),
      publicUrl: pick<string | null>(res, ['publicUrl'], null),
      headers: pick<Record<string, string> | undefined>(res, ['headers'], undefined),
    }
  },

  async addRating(
    link: string,
    input: { questionId: string; category: string; value: number },
  ): Promise<Rating> {
    if (isDemoVideoLink(link))
      return delay(
        {
          id: cryptoId(),
          questionId: input.questionId,
          category: input.category,
          value: input.value,
        },
        200,
      )
    // `questionId` carrega o id da pergunta de avaliação (RatingQuestion.id).
    const res = await api.post<Raw>(
      `/public/videos/${encodeURIComponent(link)}/ratings`,
      { ratingQuestionId: input.questionId, nota: input.value },
      { auth: false },
    )
    return mapRating(res)
  },

  /**
   * Aprova o vídeo. `overallRating` (nota geral, 1-5) alimenta o desempenho do
   * editor; `testimonial` é o recado opcional do cliente pra equipe, que
   * aparece no card "Feedback dos clientes" do dashboard.
   */
  async approve(link: string, overallRating?: number, testimonial?: string): Promise<void> {
    if (isDemoVideoLink(link)) return void (await delay(null, 300))
    const depoimento = testimonial?.trim()
    await api.post(
      `/public/videos/${encodeURIComponent(link)}/approve`,
      { notaGeral: overallRating, ...(depoimento ? { depoimento } : {}) },
      { auth: false },
    )
  },

  async requestChanges(link: string): Promise<void> {
    if (isDemoVideoLink(link)) return void (await delay(null, 300))
    await api.post(`/public/videos/${encodeURIComponent(link)}/request-changes`, undefined, {
      auth: false,
    })
  },

  /** Renomeia o vídeo a partir da tela pública do cliente. */
  async updateTitle(link: string, title: string): Promise<Video> {
    if (isDemoVideoLink(link)) {
      const found = demoVideos.find((v) => v.publicLink === link) ?? demoVideos[0]
      found.title = title
      return delay(found, 300)
    }
    const res = await api.patch<Raw>(
      `/public/videos/${encodeURIComponent(link)}/titulo`,
      { nomeArquivo: title },
      { auth: false },
    )
    return mapVideo(res)
  },

  /** Galeria pública do projeto: um link só listando todos os vídeos da entrega. */
  async getProjectGallery(link: string, signal?: AbortSignal): Promise<ProjectGallery> {
    if (isDemoProjectLink(link)) return delay(demoProjectGallery(link))
    const res = await api.get<Raw>(`/public/projects/${encodeURIComponent(link)}`, {
      auth: false,
      signal,
    })
    const projetoRaw = pick<Raw | null>(res, ['projeto', 'project'], null)
    const clienteRaw = pick<Raw | null>(res, ['cliente', 'client'], null)
    const agenciaRaw = pick<Raw | null>(res, ['agencia', 'agency', 'branding'], null)
    // Marca própria do cliente (se configurada) sobrepõe a da agência nesta
    // galeria — é o link que o cliente dono do projeto abre.
    const clienteBrandingRaw = pick<Raw | null>(clienteRaw, ['branding'], null)
    return {
      projectName: pick(projetoRaw, ['nome', 'name'], ''),
      clientName: pick(clienteRaw, ['nome', 'name'], ''),
      branding: resolveBranding(mapBranding(agenciaRaw), mapBranding(clienteBrandingRaw)),
      videos: hideSupersededGalleryVideos(
        asArray(pick(res, ['videos'], []))
          .map(mapGalleryVideoItem)
          .filter((v) => v.link),
      )
        // Backend não garante ordem; sem isso o vídeo recém-enviado podia
        // aparecer depois de vídeos antigos do mesmo projeto na galeria.
        .sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? '')),
    }
  },

  /** Gera um ZIP temporário dos vídeos selecionados da galeria pública. */
  async downloadProjectGallery(link: string, videoLinks: string[]): Promise<PublicProjectDownload> {
    if (isDemoProjectLink(link)) {
      const available = new Set(demoProjectGallery(link).videos.map((video) => video.link))
      const selected = videoLinks.filter((videoLink) => available.has(videoLink))
      return delay({
        // ZIP vazio válido, apenas para manter o fluxo demonstrável sem backend/R2.
        url: selected.length ? 'data:application/zip;base64,UEsFBgAAAAAAAAAAAAAAAAAAAAAAAA==' : null,
        filename: selected.length ? 'entrega-demo.zip' : null,
        totalVideos: selected.length,
        totalBytes: 0,
        expiresIn: 900,
        skipped: videoLinks
          .filter((videoLink) => !available.has(videoLink))
          .map((videoLink) => ({ link: videoLink, reason: 'not_found' as const })),
      })
    }
    const res = await api.post<Raw>(
      `/public/projects/${encodeURIComponent(link)}/download`,
      { videoLinks },
      { auth: false },
    )
    return {
      url: pick<string | null>(res, ['url'], null),
      filename: pick<string | null>(res, ['filename', 'nomeArquivo'], null),
      totalVideos: pick<number>(res, ['totalVideos', 'total_videos'], 0),
      totalBytes: pick<number>(res, ['totalBytes', 'total_bytes'], 0),
      expiresIn: pick<number>(res, ['expiresIn', 'expires_in'], 0),
      skipped: asArray(pick(res, ['skipped'], [])).map((item) => ({
        link: pick<string>(item, ['link'], ''),
        reason: pick<'processing' | 'unavailable' | 'not_found'>(
          item,
          ['reason'],
          'unavailable',
        ),
      })),
    }
  },

  /**
   * Portfólio público da agência (vitrine): grade de vídeos sem nenhum dado
   * de cliente/projeto exposto — exceto a marca, quando o álbum foi
   * personalizado pra um cliente (`Portfolio.clientId`), caso em que a marca
   * desse cliente sobrepõe a da agência.
   */
  async getPortfolioByLink(link: string, signal?: AbortSignal): Promise<PublicPortfolio> {
    if (isDemoPortfolioLink(link)) return delay(demoPublicPortfolio(link))
    const res = await api.get<Raw>(`/public/portfolios/${encodeURIComponent(link)}`, {
      auth: false,
      signal,
    })
    const agenciaRaw = pick<Raw | null>(res, ['agencia', 'agency', 'branding'], null)
    const clienteBrandingRaw = pick<Raw | null>(res, ['cliente', 'client'], null)
    return {
      name: pick(res, ['nome', 'name'], ''),
      description: pick<string | null>(res, ['descricao', 'description'], null),
      branding: resolveBranding(
        mapBranding(agenciaRaw),
        mapBranding(pick<Raw | null>(clienteBrandingRaw, ['branding'], null)),
      ),
      videos: asArray(pick(res, ['videos'], []))
        .map(mapPortfolioItem)
        .sort((a, b) => a.order - b.order),
    }
  },

  /** Hub público da agência (vitrine central): perfil + álbuns agrupados por categoria, sem nenhum dado de cliente/projeto. */
  async getPortfolioHub(hubLink: string, signal?: AbortSignal): Promise<PublicPortfolioHub> {
    if (isDemoHubLink(hubLink)) return delay(demoPublicPortfolioHub())
    const res = await api.get<Raw>(`/public/portfolio-hub/${encodeURIComponent(hubLink)}`, {
      auth: false,
      signal,
    })
    const agenciaRaw = pick<Raw | null>(res, ['agencia', 'agency', 'branding'], null)
    return {
      agencyName: pick<string | null>(agenciaRaw, ['nome', 'name'], null),
      photoUrl: pick<string | null>(res, ['fotoUrl', 'foto_url', 'photoUrl'], null),
      coverUrl: pick<string | null>(res, ['capaUrl', 'capa_url', 'coverUrl'], null),
      bio: pick<string | null>(res, ['bio', 'biografia'], null),
      links: asArray(pick(res, ['links', 'linksContato', 'links_contato'], [])).map(mapPortfolioLink),
      branding: mapBranding(agenciaRaw),
      templateId: normalizePortfolioTemplateId(pick(res, ['templateId', 'template_id', 'tema', 'theme'], null)),
      categories: asArray(pick(res, ['categorias', 'categories'], [])).map((c: Raw) => ({
        id: String(pick(c, ['id', '_id'], '')),
        name: pick(c, ['nome', 'name'], ''),
        coverUrl: pick<string | null>(c, ['capaUrl', 'capa_url', 'coverUrl', 'cover_url'], null),
        portfolios: asArray(pick(c, ['portfolios', 'videos'], [])).map(mapPortfolioHubItem),
      })),
    }
  },
}

/* ------------------------------- checkday -------------------------------- */

function mapCheckDayItem(raw: Raw): CheckDayItem {
  const kind = String(pick(raw, ['kind', 'tipo'], 'check'))
  return {
    id: String(pick(raw, ['id', '_id'], cryptoId())),
    text: pick(raw, ['text', 'texto'], ''),
    checked: Boolean(pick(raw, ['checked', 'concluido'], false)),
    kind: kind === 'bullet' ? 'bullet' : 'check',
  }
}

function mapCheckDayNote(raw: Raw): CheckDayNote {
  return {
    id: String(pick(raw, ['id', '_id'], cryptoId())),
    title: pick(raw, ['title', 'titulo'], ''),
    body: pick<string | null>(raw, ['body', 'corpo', 'texto'], null) ?? '',
    items: asArray(pick(raw, ['items', 'itens'], [])).map(mapCheckDayItem),
    imageUrl: pick<string | null>(raw, ['imageUrl', 'imagemUrl', 'image_url'], null),
    updatedAt: pick<string | null>(raw, ['updatedAt', 'atualizadoEm', 'atualizado_em'], null),
  }
}

/**
 * Notas do CheckDay. Ficam na CONTA (não no navegador): é o que faz a nota
 * escrita no notebook aparecer no celular, e vice-versa.
 */
export const checkDayNoteService = {
  async list(signal?: AbortSignal): Promise<CheckDayNote[]> {
    if (isDemo()) return delay(demoCheckDayNotes())
    const res = await api.get('/checkday/notes', { signal })
    return asArray(res).map(mapCheckDayNote)
  },

  async create(input: {
    title: string
    body?: string
    items?: CheckDayItem[]
    imageUrl?: string | null
  }): Promise<CheckDayNote> {
    if (isDemo()) return delay(demoCreateCheckDayNote(input), 200)
    const res = await api.post<Raw>('/checkday/notes', {
      title: input.title,
      body: input.body,
      items: input.items,
      // `IsUrl()` no backend rejeita null/"" — só manda quando há imagem.
      imageUrl: input.imageUrl || undefined,
    })
    return mapCheckDayNote(res)
  },

  async update(
    id: string,
    input: { title?: string; body?: string; items?: CheckDayItem[]; imageUrl?: string | null },
  ): Promise<CheckDayNote> {
    if (isDemo()) return delay(demoUpdateCheckDayNote(id, input), 200)
    const res = await api.patch<Raw>(`/checkday/notes/${id}`, {
      title: input.title,
      body: input.body,
      items: input.items,
      imageUrl: input.imageUrl,
    })
    return mapCheckDayNote(res)
  },

  async remove(id: string): Promise<void> {
    if (isDemo()) return void (await delay(demoDeleteCheckDayNote(id), 200))
    await api.delete(`/checkday/notes/${id}`)
  },
}

/* -------------------------- canal interno (agência) ---------------------- */

export const internalCommentService = {
  /** Comentários do canal interno (visível só para owner/editor). */
  async list(videoId: string, signal?: AbortSignal): Promise<Comment[]> {
    if (isDemo()) return delay(demoInternalComments(videoId))
    const res = await api.get(`/videos/${videoId}/comments/internal`, { signal })
    return asArray(res).map(mapComment)
  },

  /** Canal interno das versões anteriores deste vídeo (só leitura), mais recente primeiro. */
  async listPreviousVersions(videoId: string, signal?: AbortSignal): Promise<PreviousVersionComment[]> {
    if (isDemo()) return delay(demoInternalPreviousVersionComments(videoId))
    const res = await api.get(`/videos/${videoId}/comments/internal/previous-versions`, { signal })
    return asArray(res).map(mapPreviousVersionComment)
  },

  /**
   * Publica um comentário interno. `parentId` transforma o envio numa
   * resposta dentro da thread.
   */
  async add(
    videoId: string,
    input: { text: string; timestamp: number; parentId?: string | null },
  ): Promise<Comment> {
    if (isDemo())
      return delay(
        {
          id: cryptoId(),
          author: demoMe().name,
          timestamp: input.timestamp,
          text: input.text,
          audioUrl: null,
          createdAt: new Date().toISOString(),
          authorRole: demoMe().teamRole,
          parentId: input.parentId ?? null,
        },
        250,
      )
    const res = await api.post<Raw>(`/videos/${videoId}/comments/internal`, {
      timestampVideo: input.timestamp,
      texto: input.text,
      parentId: input.parentId ?? undefined,
    })
    return mapComment(res)
  },
}

/* --------------------- canal do cliente (visão agência) ------------------ */

export const clientChannelService = {
  /**
   * Visão autenticada do canal do cliente para um vídeo (por id). Reaproveita o
   * endpoint público através do link do vídeo, então owner e cliente enxergam
   * exatamente os mesmos comentários e respostas.
   */
  async get(videoId: string, signal?: AbortSignal): Promise<PublicVideo> {
    if (isDemo()) return delay(demoClientChannel(videoId))
    const video = await videoService.get(videoId, signal)
    if (!video.publicLink) {
      // Sem link público ainda: devolve só o vídeo, sem comentários.
      return {
        video,
        comments: [],
        previousVersionComments: [],
        ratings: [],
        ratingQuestions: [],
        overallRating: null,
        projectName: null,
        branding: null,
        queue: [],
        clientPhotoUrl: null,
        clientDescription: null,
      }
    }
    const pub = await publicService.getByLink(video.publicLink, signal)
    // Mantém o vídeo autenticado (mais completo) por cima do público.
    return { ...pub, video }
  },

  /** Resposta da agência publicada no canal do cliente. */
  async reply(
    videoId: string,
    input: { text: string; timestamp: number },
  ): Promise<Comment> {
    if (isDemo())
      return delay(
        {
          id: cryptoId(),
          author: demoMe().name,
          timestamp: input.timestamp,
          text: input.text,
          audioUrl: null,
          createdAt: new Date().toISOString(),
          authorRole: 'agency',
          parentId: null,
        },
        250,
      )
    const res = await api.post<Raw>(`/videos/${videoId}/comments/client-reply`, {
      timestampVideo: input.timestamp,
      texto: input.text,
    })
    return mapComment(res)
  },

  /** Remove um comentário do cliente do canal (ação do owner). */
  async remove(videoId: string, commentId: string): Promise<void> {
    if (isDemo()) return void (await delay(null, 200))
    await api.delete(`/videos/${videoId}/comments/${commentId}`)
  },

  /**
   * Move um comentário do cliente para a discussão interna do mesmo vídeo
   * (`targetVideoId` normalmente é o próprio `videoId`), onde passa a
   * aparecer na revisão interna. O comentário original some do canal do
   * cliente.
   */
  async moveToInternal(
    videoId: string,
    comment: Comment,
    targetVideoId: string,
  ): Promise<Comment> {
    if (isDemo())
      return delay(
        { ...comment, id: cryptoId(), createdAt: new Date().toISOString(), parentId: null },
        300,
      )
    const res = await api.post<Raw>(`/videos/${videoId}/comments/${comment.id}/move`, {
      videoDestinoId: targetVideoId,
    })
    return mapComment(res)
  },
}

/* ------------------------------ dashboard -------------------------------- */

export const dashboardService = {
  async insights(signal?: AbortSignal): Promise<DashboardInsights> {
    if (isDemo()) return delay(demoInsights())
    const res = await api.get<Raw>('/dashboard/insights', {
      query: { horas_pendentes: 48 },
      signal,
    })
    const fastRaw = pick<Raw | null>(res, ['clienteAprovacaoMaisRapida'], null)
    return {
      pendingOver48h: Number(pick(res, ['videosPendentesAtrasados'], 0)) || 0,
      fastestClient: fastRaw
        ? {
            name: pick(fastRaw, ['nome'], ''),
            avgHours: Number(pick(fastRaw, ['tempoMedioHoras'], 0)) || 0,
          }
        : null,
      approvedThisMonth: Number(pick(res, ['videosAprovadosNoMes'], 0)) || 0,
    }
  },
}

/* --------------------------- notificações --------------------------------- */

export const notificationService = {
  /** `unreadOnly` mapeia pro query param `naoLidas` — sem ele, o backend traz lidas + não lidas. */
  async list(unreadOnly?: boolean, signal?: AbortSignal): Promise<AppNotification[]> {
    if (isDemo()) {
      demoTickIncomingNotification()
      return delay(unreadOnly ? demoNotifications.filter((n) => !n.read) : [...demoNotifications])
    }
    const res = await api.get('/notifications', {
      query: { naoLidas: unreadOnly || undefined },
      signal,
    })
    return asArray(res).map(mapNotification)
  },
  /**
   * Hoje o backend devolve o número cru (não `{ count }}`) — aceita os dois
   * formatos pra não quebrar se isso for ajustado depois.
   */
  async unreadCount(signal?: AbortSignal): Promise<number> {
    if (isDemo()) {
      demoTickIncomingNotification()
      return delay(demoNotifications.filter((n) => !n.read).length)
    }
    const res = await api.get<unknown>('/notifications/unread-count', { signal })
    if (typeof res === 'number') return res
    return Number(pick(res as Raw, ['count'], 0)) || 0
  },
  async markRead(id: string): Promise<void> {
    if (isDemo()) {
      const found = demoNotifications.find((n) => n.id === id)
      if (found) found.read = true
      return
    }
    await api.patch(`/notifications/${id}/read`)
  },
  async markAllRead(): Promise<void> {
    if (isDemo()) {
      demoNotifications.forEach((n) => (n.read = true))
      return
    }
    await api.patch('/notifications/read-all')
  },
  async preferences(signal?: AbortSignal): Promise<NotificationPreferences> {
    if (isDemo()) return delay({ ...demoNotificationPreferences })
    return mapNotificationPreferences(await api.get<Raw>('/notifications/preferences', { signal }))
  },
  async updatePreferences(input: Partial<NotificationPreferences>): Promise<NotificationPreferences> {
    if (isDemo()) {
      Object.assign(demoNotificationPreferences, input)
      return delay({ ...demoNotificationPreferences }, 250)
    }
    const res = await api.patch<Raw>('/notifications/preferences', {
      emailResumoDiario: input.dailyDigest,
      emailImediato: input.immediate,
      emailTiposDesligados: input.mutedTypes,
    })
    return mapNotificationPreferences(res)
  },
}

/* ----------------------------- user / branding --------------------------- */

export const userService = {
  /**
   * Atualiza o perfil pessoal do usuário logado (nome, e-mail, foto).
   * `PATCH /users/me` ainda não existe no backend documentado em API.md —
   * precisa ser adicionado lá (aceitando `{ nome?, email?, fotoUrl? }` e
   * devolvendo o `User` atualizado) antes disso funcionar fora do demo.
   */
  async updateProfile(input: {
    name?: string
    email?: string
    photoUrl?: string | null
  }): Promise<User> {
    if (isDemo()) {
      const current = demoMe()
      return {
        ...current,
        name: input.name ?? current.name,
        email: input.email ?? current.email,
        photoUrl: input.photoUrl !== undefined ? input.photoUrl : current.photoUrl,
      }
    }
    const res = await api.patch<Raw>('/users/me', {
      nome: input.name,
      email: input.email,
      fotoUrl: input.photoUrl,
    })
    return mapUser(res)
  },

  /**
   * Presigned URL para subir a foto de perfil (avatar) ao R2. Mesmo fluxo de
   * 3 passos do logo da agência, mas para o próprio usuário — endpoint
   * ainda não existe no backend documentado em API.md, precisa ser
   * adicionado lá (`POST /users/me/photo-upload-url`) antes disso funcionar
   * fora do demo.
   */
  async getProfileUploadUrl(input: {
    fileName: string
    contentType: string
  }): Promise<{ uploadUrl: string; key: string; publicUrl: string | null; headers?: Record<string, string> }> {
    const res = await api.post<Raw>('/users/me/photo-upload-url', {
      nomeArquivo: input.fileName,
      contentType: input.contentType,
    })
    return {
      uploadUrl: pick(res, ['uploadUrl'], ''),
      key: pick(res, ['key'], ''),
      publicUrl: pick<string | null>(res, ['publicUrl'], null),
      headers: pick<Record<string, string> | undefined>(res, ['headers'], undefined),
    }
  },

  /**
   * Passo 1: presigned URL para subir o logo da agência ao R2.
   * Path e body seguem `POST /users/me/branding/logo-upload-url`.
   */
  async getBrandingUploadUrl(input: {
    fileName: string
    contentType: string
  }): Promise<{ uploadUrl: string; key: string; publicUrl: string | null; headers?: Record<string, string> }> {
    const res = await api.post<Raw>('/users/me/branding/logo-upload-url', {
      nomeArquivo: input.fileName,
      contentType: input.contentType,
    })
    return {
      uploadUrl: pick(res, ['uploadUrl'], ''),
      key: pick(res, ['key'], ''),
      publicUrl: pick<string | null>(res, ['publicUrl'], null),
      headers: pick<Record<string, string> | undefined>(res, ['headers'], undefined),
    }
  },

  /**
   * Passo 2: salva o branding. O DTO documentado (`API.md`) só aceita
   * `{ logoUrl?, corDestaque? }` — `nome` não é um campo aceito por esse
   * endpoint. Enviar `nome: null` (agência sem nome definido) faz o backend
   * responder 400 "Dados invalidos enviados ao banco de dados", então só
   * incluímos `nome` no body quando há um valor não vazio.
   */
  async updateBranding(input: {
    logoUrl?: string | null
    agencyName?: string | null
    accentColor?: string | null
    secondaryColor?: string | null
  }): Promise<Branding> {
    if (isDemo())
      return {
        logoUrl: input.logoUrl ?? null,
        agencyName: input.agencyName ?? null,
        accentColor: input.accentColor ?? null,
        secondaryColor: input.secondaryColor ?? null,
      }
    const body: Raw = {
      logoUrl: input.logoUrl,
      corDestaque: input.accentColor,
    }
    if (input.agencyName) body.nome = input.agencyName
    // Ver o comentário em `clientService.updateBranding`: só envia quando mudou.
    if (input.secondaryColor !== undefined) body.corSecundaria = input.secondaryColor
    const res = await api.patch<Raw>('/users/me/branding', body)
    return (
      mapBranding(res) ?? {
        logoUrl: input.logoUrl ?? null,
        agencyName: input.agencyName ?? null,
        accentColor: input.accentColor ?? null,
        secondaryColor: input.secondaryColor ?? null,
      }
    )
  },
}

/* ------------------------------- sessões ----------------------------------- */

/** Sessões ativas (dispositivos logados) da própria conta. */
export const sessionService = {
  async list(signal?: AbortSignal): Promise<Session[]> {
    if (isDemo()) return delay(demoSessions())
    const res = await api.get('/account/sessions', { signal })
    return asArray(res).map(mapSession)
  },

  /** Encerra uma sessão específica (ex.: notebook perdido de um colaborador). */
  async revoke(id: string): Promise<void> {
    if (isDemo()) return void (await delay(null, 300))
    await api.delete(`/account/sessions/${id}`)
  },

  /** Encerra todas as sessões da conta, exceto a que fez a própria requisição. */
  async revokeAllOthers(): Promise<void> {
    if (isDemo()) return void (await delay(null, 400))
    await api.delete('/account/sessions')
  },
}

/* ------------------------------- relatório ------------------------------- */

export const reportService = {
  /** Histórico de notas dos clientes — inclui vídeos/projetos já excluídos. */
  async ratings(range: { from?: string; to?: string }, signal?: AbortSignal): Promise<RatingsReport> {
    if (isDemo()) return delay(demoRatingsReport(range))
    const res = await api.get<Raw>('/reports/ratings', {
      query: { de: range.from, ate: range.to },
      signal,
    })
    return {
      questions: asArray<Raw>(pick(res, ['perguntas', 'questions'], [])).map((q) => ({
        id: String(pick(q, ['id'], '')),
        text: pick(q, ['texto', 'text'], ''),
        order: Number(pick(q, ['ordem', 'order'], 0)) || 0,
        active: Boolean(pick(q, ['ativo', 'active'], true)),
      })),
      ratings: asArray<Raw>(pick(res, ['avaliacoes', 'ratings'], [])).map((r) => ({
        id: String(pick(r, ['id'], cryptoId())),
        score: Number(pick(r, ['nota', 'score'], 0)) || 0,
        createdAt: pick(r, ['criadoEm', 'createdAt'], ''),
        questionId: pick<string | null>(r, ['ratingQuestionId', 'questionId'], null),
        videoId: pick<string | null>(r, ['videoId'], null),
        projectId: pick<string | null>(r, ['projectId'], null),
        clientId: pick<string | null>(r, ['clienteId', 'clientId'], null),
        videoTitle: pick(r, ['videoNome', 'videoTitle'], 'Vídeo'),
        version: pick<number | null>(r, ['versao', 'version'], null),
        posterUrl: pick<string | null>(r, ['thumbnailUrl', 'posterUrl'], null),
        projectName: pick(r, ['projetoNome', 'projectName'], ''),
        clientName: pick(r, ['clienteNome', 'clientName'], ''),
        deleted: Boolean(pick(r, ['excluido', 'deleted'], false)),
        comment: pick<string | null>(r, ['comentario', 'depoimento', 'comment'], null) || null,
      })),
    }
  },
  /** Relatório do projeto em PDF — o backend devolve o binário direto (não JSON). */
  async getProjectReport(
    projectId: string,
  ): Promise<{ url: string; filename: string }> {
    const filename = `relatorio-${projectId}.pdf`
    if (isDemo()) {
      await delay(null, 500)
      return { url: buildDemoReport(projectId), filename: `relatorio-${projectId}.txt` }
    }
    const token = getToken()
    let res: Response
    try {
      res = await fetch(`${API_URL}/api/projects/${projectId}/report`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      })
    } catch {
      throw new ApiError('Não foi possível conectar ao servidor.', 0)
    }
    if (!res.ok) throw new ApiError('Não foi possível gerar o relatório.', res.status)
    const blob = await res.blob()
    return { url: URL.createObjectURL(blob), filename }
  },
}

/* --------------------------- dados de exemplo ---------------------------- */

export const sampleDataService = {
  /**
   * Remove o cliente/projeto/vídeos de exemplo (isExemplo). Não existe um
   * endpoint dedicado — reaproveita `DELETE /clients/:id`, que já apaga em
   * cascata os projetos e vídeos do cliente de exemplo.
   */
  async remove(): Promise<void> {
    if (isDemo()) return void (await delay(null, 400))
    const clients = await clientService.list()
    const examples = clients.filter((c) => c.isExample)
    await Promise.all(examples.map((c) => clientService.remove(c.id)))
    invalidateAllVideosCache()
  },
}

/* -------------------------------- admin ---------------------------------- */

export const adminService = {
  /**
   * Painel do super admin. O contrato é nosso (Aprova-back
   * src/admin/admin-dashboard.service.ts), então vai sem mapper defensivo.
   */
  async dashboard(signal?: AbortSignal): Promise<AdminDashboard> {
    if (isDemo()) return delay(demoAdminDashboard())
    return api.get<AdminDashboard>('/admin/dashboard', { signal })
  },
  /** Armazenamento real do R2. `refresh` ignora o cache de 10 min do backend. */
  async storage(refresh = false, signal?: AbortSignal): Promise<AdminStorageReport> {
    if (isDemo()) return delay(demoAdminStorage())
    return api.get<AdminStorageReport>(`/admin/storage${refresh ? '?atualizar=1' : ''}`, { signal })
  },
  async people(signal?: AbortSignal): Promise<AdminPerson[]> {
    if (isDemo()) return delay(demoAdminPeople())
    return api.get<AdminPerson[]>('/admin/people', { signal })
  },
  async errorVideos(signal?: AbortSignal): Promise<AdminErrorVideo[]> {
    if (isDemo()) return delay(demoAdminErrorVideos())
    return api.get<AdminErrorVideo[]>('/admin/videos/errors', { signal })
  },
  async reprocessVideo(id: string): Promise<void> {
    if (isDemo()) return void (await delay(null, 300))
    await api.post(`/admin/videos/${id}/reprocess`, {})
  },
  async users(signal?: AbortSignal): Promise<AdminUser[]> {
    if (isDemo()) return delay(demoAdminUsers)
    const res = await api.get('/admin/users', { signal })
    return asArray(res).map(mapAdminUser)
  },
  async metrics(signal?: AbortSignal): Promise<AdminMetrics> {
    if (isDemo()) return delay(demoMetrics)
    const res = await api.get<Raw>('/admin/metrics', { signal })
    const usersRaw = pick<Raw>(res, ['users'], {})
    const videosRaw = pick<Raw>(res, ['videos'], {})
    const porStatusRaw = pick<Raw>(videosRaw, ['porStatus'], {})
    return {
      totalUsers: Number(pick(usersRaw, ['total'], 0)) || 0,
      totalVideos: Number(pick(videosRaw, ['total'], 0)) || 0,
      pendingVideos: Number(pick(porStatusRaw, ['pendente'], 0)) || 0,
      approvedVideos: Number(pick(porStatusRaw, ['aprovado'], 0)) || 0,
    }
  },
  async updateUserStatus(id: string, status: UserStatus): Promise<AdminUser> {
    if (isDemo()) {
      const found = demoAdminUsers.find((u) => u.id === id)
      return delay({ ...(found ?? demoAdminUsers[0]), id, status }, 300)
    }
    const res = await api.patch<Raw>(`/admin/users/${id}/status`, {
      status: status === 'suspended' ? 'suspenso' : 'ativo',
    })
    return mapAdminUser(res)
  },
  /**
   * Único jeito hoje de ativar um plano pago (não existe checkout). O
   * formato de resposta ainda não está documentado, então a tela admin
   * atualiza a linha localmente após o PATCH resolver, em vez de depender
   * do corpo devolvido.
   */
  async updatePlan(accountId: string, plan: PlanId): Promise<void> {
    if (isDemo()) return void (await delay(null, 300))
    await api.patch(`/admin/accounts/${accountId}/plan`, { plan })
  },
}

/* -------------------------------- planos ---------------------------------- */

function normalizePlanId(raw: unknown): PlanId {
  const plan = String(raw ?? '').toLowerCase()
  return plan === 'portfolio' || plan === 'free' || plan === 'pro' || plan === 'agencia'
    ? plan
    : 'free'
}

function mapPlanStatus(raw: Raw): PlanStatus {
  const limitsRaw = pick<Raw>(raw, ['limits', 'limites'], {})
  const usageRaw = pick<Raw>(raw, ['usage', 'uso'], {})
  return {
    plan: normalizePlanId(pick(raw, ['plan', 'plano'], 'free')),
    limits: {
      maxClients: pick<number | null>(limitsRaw, ['maxClients'], null),
      maxVideosPerMonth: pick<number | null>(limitsRaw, ['maxVideosPerMonth', 'maxApprovalFilesPerMonth'], null),
      maxRatingQuestions: pick<number | null>(limitsRaw, ['maxRatingQuestions'], null),
      maxExtraEditors: pick<number | null>(limitsRaw, ['maxExtraEditors'], null),
      whiteLabel: Boolean(pick(limitsRaw, ['whiteLabel'], false)),
      // O backend expõe `reports: 'none' | 'basic' | 'advanced'`; PDF libera em qualquer nível pago.
      pdfReports: Boolean(
        pick<boolean | null>(limitsRaw, ['pdfReports'], null) ??
          ['basic', 'advanced'].includes(String(pick(limitsRaw, ['reports'], 'none'))),
      ),
      priorityQueue: Boolean(pick(limitsRaw, ['priorityQueue', 'priorityProcessing'], false)),
      teamPerformance: Boolean(pick(limitsRaw, ['teamPerformance'], false)),
      publishContent: Boolean(pick(limitsRaw, ['publishContent'], false)),
      storageGb: pick<number | null>(limitsRaw, ['storageGb'], null),
    },
    usage: {
      clients: Number(pick(usageRaw, ['clients'], 0)) || 0,
      extraEditors: Number(pick(usageRaw, ['extraEditors'], 0)) || 0,
      videosThisMonth: Number(pick(usageRaw, ['videosThisMonth'], 0)) || 0,
      ratingQuestions: Number(pick(usageRaw, ['ratingQuestions'], 0)) || 0,
    },
    subscription: mapPlanSubscription(pick<Raw | null>(raw, ['assinatura', 'subscription'], null)),
  }
}

function mapPlanSubscription(raw: Raw | null): PlanSubscription | null {
  if (!raw) return null
  const cycle = String(pick(raw, ['ciclo', 'cycle'], '')).toUpperCase()
  return {
    active: Boolean(pick(raw, ['ativa', 'active'], false)),
    cycle: cycle === 'YEARLY' || cycle === 'MONTHLY' ? cycle : null,
    suspended: Boolean(pick(raw, ['suspensa', 'suspended'], false)),
  }
}

export const planService = {
  async me(signal?: AbortSignal): Promise<PlanStatus> {
    if (isDemo()) return delay(demoPlanStatus())
    const res = await api.get<Raw>('/plans/me', { signal })
    return mapPlanStatus(res)
  },
}

/* -------------------------------- cobrança -------------------------------- */

export interface CheckoutPayer {
  cpfCnpj: string
  phoneNumber: string
  postalCode: string
  address: string
  addressNumber: string
  complement?: string
  province: string
}

export const billingService = {
  /**
   * Inicia o checkout recorrente na Asaas. A resposta é a URL da fatura
   * hospedada na Asaas — o front deve navegar o navegador inteiro pra lá
   * (`window.location.href`), não abrir como modal/iframe.
   *
   * Dados do pagador são enviados para preencher o checkout hospedado. O CEP
   * também permite ao backend resolver o código IBGE da cidade exigido pela Asaas.
   */
  async checkout(
    plan: PlanId,
    cycle: BillingCycle,
    payer: CheckoutPayer,
  ): Promise<{ url: string }> {
    if (isDemo()) {
      // Sem gateway de verdade no demo: simula sucesso imediato navegando
      // direto pra tela de retorno, e já troca o plano localmente.
      demoSetPlan(plan)
      return delay({ url: '/configuracoes/plano?status=sucesso' }, 400)
    }
    const res = await api.post<Raw>('/billing/checkout', {
      plan,
      cycle,
      ...payer,
    })
    return { url: pick(res, ['url'], '') }
  },

  /** Reconcilia uma única vez o retorno do checkout com a Asaas. */
  async sync(): Promise<{ plan: PlanId }> {
    if (isDemo()) return delay({ plan: demoPlanStatus().plan }, 200)
    const res = await api.post<Raw>('/billing/sync')
    return { plan: normalizePlanId(pick(res, ['plan'], 'free')) }
  },

  /**
   * Sobe/desce de plano dentro da assinatura já paga: o back muda o valor da
   * mesma assinatura na Asaas e o plano novo vale na hora (sem checkout).
   */
  async changePlan(plan: PlanId): Promise<{ plan: PlanId }> {
    if (isDemo()) {
      demoSetPlan(plan)
      return delay({ plan }, 400)
    }
    const res = await api.post<Raw>('/billing/change-plan', { plan })
    return { plan: normalizePlanId(pick(res, ['plan'], plan)) }
  },

  /** Cancela a assinatura na hora, sem período de graça. */
  async cancel(): Promise<{ plan: PlanId }> {
    if (isDemo()) {
      demoSetPlan('free')
      return delay({ plan: 'free' }, 300)
    }
    const res = await api.post<Raw>('/billing/cancel')
    return { plan: normalizePlanId(pick(res, ['plan'], 'free')) }
  },
}

/* -------------------------------- equipe --------------------------------- */

export const teamService = {
  /** Membros da conta/agência. */
  async members(signal?: AbortSignal): Promise<TeamMember[]> {
    if (isDemo()) return delay(demoTeamMembers())
    const res = await api.get('/account/members', { signal })
    return asArray(res).map(mapTeamMember)
  },

  /**
   * Convida um novo editor por e-mail — expira em 3 dias (`expiresAt` no
   * retorno). A resposta traz `inviteUrl`, que o owner pode repassar
   * manualmente, além de disparar o envio real via `sendInviteEmail`. Se já
   * existir um convite anterior para esse e-mail mas ele tiver expirado, o
   * backend cancela o antigo e cria este automaticamente (sem 409) — o 409
   * só ocorre para usuário ativo ou convite ainda válido.
   */
  async invite(email: string): Promise<TeamMember & { inviteUrl?: string | null }> {
    if (isDemo()) {
      const token = `demo-${Date.now()}`
      const origin = siteOrigin()
      return delay(
        {
          id: `invite-${Date.now()}`,
          name: '',
          email,
          photoUrl: null,
          teamRole: 'editor',
          status: 'invited',
          createdAt: new Date().toISOString(),
          expiresAt: null,
          inviteUrl: `${origin}/convite/${token}`,
        },
        400,
      )
    }
    const res = await api.post<Raw>('/account/invite', { email })
    const inviteUrl = pick<string | null>(res, ['inviteUrl'], null)
    return {
      ...mapTeamMember({ email, status: 'invited', teamRole: 'editor', ...(res ?? {}) }),
      inviteUrl,
    }
  },

  /** Suspende ou reativa um membro. */
  async updateStatus(id: string, status: MemberStatus): Promise<TeamMember> {
    if (isDemo()) {
      const found = demoTeamMembers().find((m) => m.id === id)
      return delay({ ...(found ?? demoTeamMembers()[0]), id, status }, 300)
    }
    const res = await api.patch<Raw>(`/account/members/${id}/status`, {
      status: toBackendMemberStatus(status),
    })
    return mapTeamMember(res)
  },

  /** Cancela/exclui um convite pendente (membro ainda com status "invited"). */
  async cancelInvite(id: string): Promise<void> {
    if (isDemo()) {
      await delay(null, 300)
      return
    }
    await api.delete(`/account/invite/${id}`)
  },

  /**
   * Reenvia o e-mail do convite (mesmo `inviteUrl`) e renova `expiresAt`
   * para +3 dias a partir de agora — funciona mesmo se o convite já tinha
   * expirado, então o retorno atualizado substitui a linha expirada no
   * lugar em vez de criar uma nova (ver uso em `components/team-view.tsx`).
   */
  async sendInviteEmail(id: string): Promise<TeamMember> {
    if (isDemo()) {
      const found = demoTeamMembers().find((m) => m.id === id)
      return delay(
        { ...(found ?? demoTeamMembers()[0]), id, expiresAt: new Date(Date.now() + 3 * 86_400_000).toISOString() },
        500,
      )
    }
    const res = await api.post<Raw>(`/account/invite/${id}/send-email`)
    return mapTeamMember(res)
  },

  /**
   * Promove um editor ativo a owner. `PATCH /account/members/:id/role`
   * ainda não existe no backend documentado em API.md — precisa ser
   * adicionado lá antes disso funcionar fora do demo.
   */
  async promoteToOwner(id: string): Promise<TeamMember> {
    if (isDemo()) {
      const found = demoTeamMembers().find((m) => m.id === id)
      return delay({ ...(found ?? demoTeamMembers()[0]), id, teamRole: 'owner' }, 300)
    }
    const res = await api.patch<Raw>(`/account/members/${id}/role`, { teamRole: 'owner' })
    return mapTeamMember(res)
  },

  /**
   * Sessões ativas de UM MEMBRO da equipe, na visão do owner (ex.: derrubar o
   * notebook de um editor que saiu, sem precisar suspender a conta inteira).
   */
  async memberSessions(memberId: string, signal?: AbortSignal): Promise<Session[]> {
    if (isDemo()) return delay(demoMemberSessions(memberId))
    const res = await api.get(`/account/members/${memberId}/sessions`, { signal })
    return asArray(res).map(mapSession)
  },

  async revokeMemberSession(memberId: string, sessionId: string): Promise<void> {
    if (isDemo()) return void (await delay(null, 300))
    await api.delete(`/account/members/${memberId}/sessions/${sessionId}`)
  },

  async revokeAllMemberSessions(memberId: string): Promise<void> {
    if (isDemo()) return void (await delay(null, 400))
    await api.delete(`/account/members/${memberId}/sessions`)
  },
}

/* ---------------------- perguntas de avaliação (owner) -------------------- */

export const ratingQuestionService = {
  /** Perguntas de avaliação da conta, ordenadas para exibição (inclui inativas). */
  async list(signal?: AbortSignal): Promise<RatingQuestion[]> {
    if (isDemo()) return delay(demoRatingQuestions())
    const res = await api.get('/rating-questions', { signal })
    return asArray(res)
      .map(mapRatingQuestion)
      .sort((a, b) => a.order - b.order)
  },

  async create(text: string): Promise<RatingQuestion> {
    if (isDemo()) return delay({ id: `q-${Date.now()}`, text, order: 999, active: true }, 300)
    const res = await api.post<Raw>('/rating-questions', { texto: text })
    return mapRatingQuestion(res)
  },

  async update(
    id: string,
    input: { text?: string; order?: number; active?: boolean },
  ): Promise<RatingQuestion> {
    if (isDemo()) {
      const found = demoRatingQuestions().find((q) => q.id === id)
      return delay({ ...(found ?? demoRatingQuestions()[0]), id, ...input }, 250)
    }
    const res = await api.patch<Raw>(`/rating-questions/${id}`, {
      texto: input.text,
      ordem: input.order,
      ativo: input.active,
    })
    return mapRatingQuestion(res)
  },

  async remove(id: string): Promise<void> {
    if (isDemo()) return void (await delay(null, 250))
    await api.delete(`/rating-questions/${id}`)
  },
}

/* ------------------------- desempenho da equipe --------------------------- */

export const teamPerformanceService = {
  /** `from`/`to` (ISO) filtram pela data de aprovação; sem eles, desde sempre. */
  async list(
    signal?: AbortSignal,
    period?: { from?: string | null; to?: string | null },
  ): Promise<EditorPerformance[]> {
    if (isDemo()) return delay(demoTeamPerformance())
    const params: Record<string, string> = {}
    if (period?.from) params.de = period.from
    if (period?.to) params.ate = period.to
    const res = await api.get('/team/performance', { signal, query: params })
    return asArray(res).map(mapEditorPerformance)
  },
}

/* ------------------------------ calendário -------------------------------- */

function mapCrewMember(raw: Raw): CrewMember {
  return {
    id: pick(raw, ['id', '_id'], ''),
    name: pick(raw, ['name', 'nome'], ''),
    userId: pick<string | null>(raw, ['userId', 'user_id', 'memberId', 'member_id'], null),
  }
}

function mapCalendarActivity(raw: Raw): CalendarActivity {
  const crewRaw = pick<Raw[]>(raw, ['crew', 'equipe'], [])
  return {
    id: pick(raw, ['id', '_id'], ''),
    title: pick(raw, ['title', 'titulo'], ''),
    type: pick<CalendarActivityType>(raw, ['type', 'tipo'], 'gravacao'),
    startAt: pick(raw, ['startAt', 'inicio', 'dataInicio', 'start_at'], ''),
    endAt: pick<string | null>(raw, ['endAt', 'fim', 'dataFim', 'end_at'], null),
    clientId: pick<string | null>(raw, ['clientId', 'clienteId', 'client_id'], null),
    clientName: pick<string | null>(raw, ['clientName', 'clienteNome', 'client_name'], null),
    crew: Array.isArray(crewRaw) ? crewRaw.map(mapCrewMember) : [],
    demandId: pick<string | null>(raw, ['demandId', 'demandaId'], null),
    notes: pick<string | null>(raw, ['notes', 'notas', 'observacoes'], null),
  }
}

let demoCalendarColors: CalendarColors = { reuniao: '#1e6bff' }

/**
 * Cores dos tipos de evento do calendário (`/account/calendar-colors`).
 * Qualquer membro lê; só o owner altera. `null` volta o tipo ao padrão.
 */
export const calendarColorsService = {
  async get(signal?: AbortSignal): Promise<CalendarColors> {
    if (isDemo()) return delay({ ...demoCalendarColors }, 150)
    const res = await api.get<Raw>('/account/calendar-colors', { signal })
    return mapCalendarColors(res)
  },

  async update(input: Partial<Record<CalendarActivityType, string | null>>): Promise<CalendarColors> {
    if (isDemo()) {
      const next = { ...demoCalendarColors }
      for (const [type, color] of Object.entries(input) as [CalendarActivityType, string | null][]) {
        if (color) next[type] = color
        else delete next[type]
      }
      demoCalendarColors = next
      return delay({ ...next }, 300)
    }
    const res = await api.patch<Raw>('/account/calendar-colors', input)
    return mapCalendarColors(res)
  },
}

function mapCalendarColors(raw: Raw | null | undefined): CalendarColors {
  const out: CalendarColors = {}
  if (!raw || typeof raw !== 'object') return out
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)) {
      out[key as CalendarActivityType] = value
    }
  }
  return out
}

/**
 * Calendário operacional da agência (aba Calendário). Endpoints `/recording-events`
 * ainda não existem no backend documentado em API.md — precisam ser
 * adicionados lá (aceitando/devolvendo os campos mapeados acima) antes disso
 * funcionar fora do demo.
 */
export const calendarService = {
  async list(signal?: AbortSignal): Promise<CalendarActivity[]> {
    if (isDemo()) return delay(demoCalendarActivities)
    const res = await api.get('/recording-events', { signal })
    return asArray(res).map(mapCalendarActivity)
  },

  async create(input: {
    title: string
    type: CalendarActivityType
    startAt: string
    endAt?: string | null
    clientId?: string | null
    clientName?: string | null
    crew?: CrewMember[]
    demandId?: string | null
    notes?: string | null
  }): Promise<CalendarActivity> {
    if (isDemo()) {
      const created: CalendarActivity = {
        id: `ev-${Date.now()}`,
        title: input.title,
        type: input.type,
        startAt: input.startAt,
        endAt: input.endAt ?? null,
        clientId: input.clientId ?? null,
        clientName: input.clientName ?? null,
        crew: input.crew ?? [],
        demandId: input.demandId ?? null,
        notes: input.notes ?? null,
      }
      demoCalendarActivities.push(created)
      return delay(created, 300)
    }
    const res = await api.post<Raw>('/recording-events', {
      titulo: input.title,
      tipo: input.type,
      dataInicio: input.startAt,
      dataFim: input.endAt,
      clienteId: input.clientId,
      equipeIds: input.crew?.map((c) => c.id),
      demandaId: input.demandId,
      observacoes: input.notes,
    })
    return mapCalendarActivity(res)
  },

  async update(
    id: string,
    input: Partial<{
      title: string
      type: CalendarActivityType
      startAt: string
      endAt: string | null
      clientId: string | null
      clientName: string | null
      crew: CrewMember[]
      demandId: string | null
      notes: string | null
    }>,
  ): Promise<CalendarActivity> {
    if (isDemo()) {
      const found = demoCalendarActivities.find((e) => e.id === id)
      if (!found) throw new ApiError('Evento não encontrado.', 404)
      Object.assign(found, input)
      return delay(found, 300)
    }
    const res = await api.patch<Raw>(`/recording-events/${id}`, {
      titulo: input.title,
      tipo: input.type,
      dataInicio: input.startAt,
      dataFim: input.endAt,
      clienteId: input.clientId,
      equipeIds: input.crew?.map((c) => c.id),
      demandaId: input.demandId,
      observacoes: input.notes,
    })
    return mapCalendarActivity(res)
  },

  async remove(id: string): Promise<void> {
    if (isDemo()) {
      const idx = demoCalendarActivities.findIndex((e) => e.id === id)
      if (idx >= 0) demoCalendarActivities.splice(idx, 1)
      await delay(null, 200)
      return
    }
    await api.delete(`/recording-events/${id}`)
  },

  /**
   * Notifica os integrantes da equipe vinculados a uma conta real
   * (`CrewMember.userId`) sobre essa atividade — quem não tem conta no
   * Aprova (freelancer, motorista) não recebe nada, não tem pra onde mandar.
   * `notified` no retorno é quantos de fato tinham conta vinculada.
   */
  async notifyCrew(id: string, memberIds: string[]): Promise<{ notified: number }> {
    if (isDemo()) return delay(demoNotifyCrew(id, memberIds), 300)
    const res = await api.post<Raw>(`/recording-events/${id}/notify`, { equipeIds: memberIds })
    return { notified: Number(pick(res, ['notificados', 'notified'], memberIds.length)) || 0 }
  },
}

function mapGoogleDriveItem(raw: Raw): GoogleDriveItem {
  const mimeType = pick<string>(raw, ['mimeType', 'mime_type'], '')
  return {
    id: String(pick(raw, ['id'], '')),
    name: pick(raw, ['name', 'nome'], ''),
    mimeType,
    isFolder: pick(raw, ['isFolder', 'is_folder'], mimeType === 'application/vnd.google-apps.folder'),
    iconLink: pick(raw, ['iconLink', 'icon_link'], null),
    webViewLink: pick(raw, ['webViewLink', 'webViewLinkUrl', 'web_view_link'], null),
    sizeBytes: (() => {
      const n = Number(pick(raw, ['sizeBytes', 'size'], NaN))
      return Number.isFinite(n) && n > 0 ? n : null
    })(),
  }
}

function mapDriveImport(raw: Raw): DriveImport {
  const status = String(pick(raw, ['status'], 'na_fila')) as DriveImportStatus
  return {
    importId: String(pick(raw, ['importId', 'id'], '')),
    status: ['na_fila', 'importando', 'concluido', 'erro'].includes(status) ? status : 'na_fila',
    progress: Number(pick(raw, ['progresso', 'progress'], 0)) || 0,
    videoId: pick(raw, ['videoId'], null),
    error: pick(raw, ['erro', 'error'], null),
  }
}

function mapProjectDriveItem(raw: Raw): ProjectDriveItem {
  const mimeType = pick<string>(raw, ['mimeType', 'mime_type'], '')
  const linkedBy = pick<Raw | null>(raw, ['linkedByUser', 'linkedBy'], null)
  return {
    id: String(pick(raw, ['id'], '')),
    googleFileId: String(pick(raw, ['googleFileId', 'google_file_id'], '')),
    name: pick(raw, ['nome', 'name'], ''),
    mimeType,
    isFolder: Boolean(pick(raw, ['isFolder', 'is_folder'], mimeType === 'application/vnd.google-apps.folder')),
    webViewLink: pick(raw, ['webViewLink', 'web_view_link'], null),
    linkedAt: pick(raw, ['criadoEm', 'createdAt', 'linkedAt'], null),
    linkedByName: linkedBy ? pick(linkedBy, ['nome', 'name'], null) : null,
  }
}

/**
 * Integração OAuth com o Google Drive (`/configuracoes/integracoes`). O
 * front só vincula referências a arquivos/pastas do Drive da conta
 * conectada — nunca faz upload, cópia, movimentação nem muda permissões.
 * O OAuth do Google ainda está em modo de testes: só contas cadastradas
 * como testadoras conseguem completar o `connect`.
 */
export const googleDriveService = {
  async getStatus(signal?: AbortSignal): Promise<GoogleDriveStatus> {
    if (isDemo()) return delay(demoGoogleDriveStatus())
    const res = await api.get<Raw>('/integrations/google-drive/status', { signal })
    return {
      connected: Boolean(pick(res, ['connected', 'isConnected', 'active'], false)),
      email: pick(res, ['googleEmail', 'email', 'accountEmail'], null),
    }
  },

  /**
   * URL de início do fluxo OAuth — o front deve navegar o navegador inteiro
   * pra lá (`window.location.href`), não abrir como popup/iframe.
   */
  async getConnectUrl(): Promise<string> {
    if (isDemo()) {
      // Sem OAuth de verdade no demo: simula sucesso imediato e recarrega a
      // própria tela de integrações já conectada (mesmo padrão do checkout).
      demoSetGoogleDriveConnected(true)
      return delay('/configuracoes/integracoes', 400)
    }
    const res = await api.get<Raw>('/integrations/google-drive/connect')
    return pick(res, ['url', 'authUrl', 'redirectUrl'], '')
  },

  /**
   * Lista arquivos/pastas da conta conectada. O DTO do backend só aceita
   * `q` (busca por nome) e `parentId` (conteúdo de uma pasta) — qualquer
   * outra chave volta `400 property X should not exist`.
   */
  async listItems(
    query?: { q?: string; parentId?: string },
    signal?: AbortSignal,
  ): Promise<GoogleDriveItem[]> {
    if (isDemo()) return delay(demoGoogleDriveItems(query))
    const res = await api.get('/integrations/google-drive/items', { query, signal })
    return asArray(res).map(mapGoogleDriveItem)
  },

  /**
   * Token curto (escopo `drive.file`) para abrir o Google Picker com a conta
   * conectada. Não existe no demo — lá o seletor usa a lista simulada.
   */
  async getPickerToken(): Promise<string> {
    const res = await api.get<Raw>('/integrations/google-drive/picker-token')
    return pick(res, ['accessToken', 'access_token', 'token'], '')
  },

  /**
   * Importa um vídeo do Drive para aprovação no projeto. O backend copia
   * Drive → armazenamento em segundo plano e registra o vídeo pelo mesmo
   * fluxo do upload; acompanhe com `getImport` até `concluido`/`erro`.
   */
  async startImport(input: {
    projectId: string
    googleFileId: string
    name?: string
  }): Promise<DriveImport> {
    if (isDemo()) return delay(demoStartDriveImport(input), 300)
    const res = await api.post<Raw>('/integrations/google-drive/import', {
      projectId: input.projectId,
      googleFileId: input.googleFileId,
      ...(input.name ? { nomeArquivo: input.name } : {}),
    })
    return mapDriveImport(res)
  },

  async getImport(importId: string): Promise<DriveImport> {
    if (isDemo()) return delay(demoDriveImportStatus(importId), 150)
    return mapDriveImport(await api.get<Raw>(`/integrations/google-drive/import/${importId}`))
  },

  /** Itens do Drive vinculados ao projeto (mais recentes primeiro). */
  async listProjectItems(projectId: string, signal?: AbortSignal): Promise<ProjectDriveItem[]> {
    if (isDemo()) return delay(demoProjectDriveItems(projectId))
    const res = await api.get(`/projects/${projectId}/google-drive-items`, { signal })
    return asArray(res).map(mapProjectDriveItem)
  },

  /**
   * Vincula uma pasta/arquivo do Drive de QUEM ESTÁ LOGADO ao projeto. O
   * backend relê o item no Google (nome/link atualizados) e é idempotente:
   * vincular de novo o mesmo item só atualiza os dados.
   */
  async linkToProject(projectId: string, item: GoogleDriveItem): Promise<ProjectDriveItem> {
    if (isDemo()) return delay(demoLinkProjectDriveItem(projectId, item), 300)
    const res = await api.post<Raw>(`/projects/${projectId}/google-drive-items`, {
      googleFileId: item.id,
    })
    return mapProjectDriveItem(res)
  },

  /** Desfaz o vínculo — nada é apagado no Drive. */
  async unlinkFromProject(projectId: string, itemId: string): Promise<void> {
    if (isDemo()) {
      demoUnlinkProjectDriveItem(projectId, itemId)
      return delay(undefined, 250)
    }
    await api.delete(`/projects/${projectId}/google-drive-items/${itemId}`)
  },
}

/**
 * Conexão PESSOAL (owner ou editor) com o Google Agenda: o backend cria,
 * edita e apaga no Google os eventos do calendário em que a pessoa está
 * escalada (responsável ou equipe com conta vinculada). Sync de mão única,
 * Check → Google. O callback do OAuth volta pra `/calendario?google=...`.
 */
export const googleCalendarService = {
  async getStatus(signal?: AbortSignal): Promise<GoogleDriveStatus> {
    if (isDemo()) return delay(demoGoogleCalendarStatus())
    const res = await api.get<Raw>('/integrations/google-calendar/status', { signal })
    return {
      connected: Boolean(pick(res, ['connected', 'isConnected', 'active'], false)),
      email: pick(res, ['googleEmail', 'email', 'accountEmail'], null),
    }
  },

  /** URL de consentimento — navegar a janela inteira pra lá, como no Drive. */
  async getConnectUrl(): Promise<string> {
    if (isDemo()) {
      demoSetGoogleCalendarConnected(true)
      return delay('/calendario?google=conectado', 400)
    }
    const res = await api.get<Raw>('/integrations/google-calendar/connect')
    return pick(res, ['url', 'authUrl', 'redirectUrl'], '')
  },

  /** Para o sync futuro; eventos já criados no Google continuam lá. */
  async disconnect(): Promise<void> {
    if (isDemo()) {
      demoSetGoogleCalendarConnected(false)
      return delay(undefined, 300)
    }
    await api.delete('/integrations/google-calendar/disconnect')
  },
}

/* ------------------------------ meta (IG/FB) ------------------------------ */

function mapSocialProfile(raw: Raw): SocialProfile {
  const client = pick<Raw | null>(raw, ['cliente', 'client'], null)
  return {
    id: String(pick(raw, ['id'], cryptoId())),
    platform: pick<string>(raw, ['plataforma', 'platform'], 'instagram') === 'facebook' ? 'facebook' : 'instagram',
    name: pick(raw, ['nome', 'name'], ''),
    username: pick<string | null>(raw, ['username'], null),
    photoUrl: pick<string | null>(raw, ['fotoUrl', 'photoUrl', 'pictureUrl'], null),
    active: Boolean(pick(raw, ['ativo', 'active'], true)),
    client: client
      ? { id: String(pick(client, ['id'], '')), name: pick(client, ['nome', 'name'], '') }
      : null,
  }
}

function mapMetaStatus(raw: Raw): MetaStatus {
  return {
    configured: Boolean(pick(raw, ['configured'], false)),
    connected: Boolean(pick(raw, ['connected'], false)),
    facebookUserName: pick<string | null>(raw, ['fbUserName', 'facebookUserName'], null),
    profiles: asArray(pick(raw, ['profiles', 'perfis'], [])).map(mapSocialProfile),
  }
}

// Estado do modo demo da integração com a Meta. Fica aqui (e não em
// lib/demo.ts) porque é só desta integração; uma nova export em demo.ts
// também exigiria reiniciar o `next dev` (ver CLAUDE.md).
// Persistido no localStorage (como o demo do Google Drive) porque a volta do
// "OAuth" recarrega a página.
const DEMO_META_KEY = 'aprova_demo_meta'
const DEMO_META_EMPTY: MetaStatus = { configured: true, connected: false, facebookUserName: null, profiles: [] }
function loadDemoMeta(): MetaStatus {
  try {
    const saved = window.localStorage.getItem(DEMO_META_KEY)
    return saved ? (JSON.parse(saved) as MetaStatus) : DEMO_META_EMPTY
  } catch {
    return DEMO_META_EMPTY
  }
}
function saveDemoMeta(next: MetaStatus) {
  try {
    window.localStorage.setItem(DEMO_META_KEY, JSON.stringify(next))
  } catch {
    // modo privado: o demo só não lembra a conexão
  }
}
const DEMO_META_PROFILES: SocialProfile[] = [
  { id: 'sp-1', platform: 'instagram', name: 'Bela Cosméticos', username: 'belacosmeticos', photoUrl: null, active: true, client: null },
  { id: 'sp-2', platform: 'facebook', name: 'Bela Cosméticos', username: null, photoUrl: null, active: true, client: null },
  { id: 'sp-3', platform: 'instagram', name: 'Studio Fit', username: 'studiofit', photoUrl: null, active: true, client: null },
]

/**
 * Conexão da AGÊNCIA com a Meta: Páginas do Facebook e Instagram
 * profissionais dos clientes, usados no agendamento de publicações. Conectar,
 * desconectar e vincular perfil a cliente é do owner. O callback do OAuth
 * volta para `/configuracoes/integracoes?meta=conectado|erro|cancelado`.
 */
export const metaService = {
  async getStatus(signal?: AbortSignal): Promise<MetaStatus> {
    if (isDemo()) return delay(loadDemoMeta())
    const res = await api.get<Raw>('/integrations/meta/status', { signal })
    return mapMetaStatus(res)
  },

  /** URL do Facebook Login — navegar a janela inteira pra lá. */
  async getConnectUrl(): Promise<string> {
    if (isDemo()) {
      saveDemoMeta({
        configured: true,
        connected: true,
        facebookUserName: 'Você (demo)',
        profiles: DEMO_META_PROFILES.map((profile) => ({ ...profile })),
      })
      return delay('/configuracoes/integracoes?meta=conectado', 400)
    }
    const res = await api.get<Raw>('/integrations/meta/connect')
    return pick(res, ['url', 'authUrl'], '')
  },

  /** Busca de novo na Meta as Páginas/Instagram (ex.: cliente novo deu acesso). */
  async syncProfiles(): Promise<SocialProfile[]> {
    if (isDemo()) return delay(loadDemoMeta().profiles, 500)
    const res = await api.post('/integrations/meta/profiles/sync', {})
    return asArray(res).map(mapSocialProfile)
  },

  async linkProfile(profileId: string, clientId: string | null): Promise<SocialProfile> {
    if (isDemo()) {
      const client = clientId ? demoClients.find((c) => c.id === clientId) : null
      const current = loadDemoMeta()
      const next = {
        ...current,
        profiles: current.profiles.map((profile) =>
          profile.id === profileId
            ? { ...profile, client: client ? { id: client.id, name: client.name } : null }
            : profile,
        ),
      }
      saveDemoMeta(next)
      const updated = next.profiles.find((profile) => profile.id === profileId)
      if (!updated) throw new ApiError('Perfil não encontrado.', 404)
      return delay(updated, 200)
    }
    const res = await api.patch<Raw>(`/integrations/meta/profiles/${profileId}`, {
      clienteId: clientId,
    })
    return mapSocialProfile(res)
  },

  async disconnect(): Promise<void> {
    if (isDemo()) {
      saveDemoMeta(DEMO_META_EMPTY)
      return delay(undefined, 300)
    }
    await api.delete('/integrations/meta/disconnect')
  },
}

/* ------------------------- insights das redes (IG/FB) ------------------------- */

function mapSocialMetrics(raw: Raw): SocialMetrics {
  const num = (keys: string[]) => {
    const value = pick<unknown>(raw, keys, undefined)
    return typeof value === 'number' && Number.isFinite(value) ? value : undefined
  }
  return {
    views: num(['views']),
    reach: num(['alcance', 'reach']),
    likes: num(['curtidas', 'likes']),
    comments: num(['comentarios', 'comments']),
    shares: num(['compartilhamentos', 'shares']),
    saves: num(['salvamentos', 'saves', 'saved']),
    interactions: num(['interacoes', 'interactions']),
    clicks: num(['cliques', 'clicks']),
    avgWatchMs: num(['tempoMedioMs', 'avgWatchMs']),
  }
}

function mapClientSocialInsights(raw: Raw): ClientSocialInsights {
  return {
    days: Number(pick(raw, ['dias', 'days'], 30)) || 30,
    profiles: asArray(pick(raw, ['perfis', 'profiles'], [])).map((p: Raw) => {
      const totals = pick<Raw>(p, ['totais', 'totals'], {})
      return {
        id: String(pick(p, ['id'], cryptoId())),
        platform: pick<string>(p, ['plataforma', 'platform'], 'instagram') === 'facebook' ? 'facebook' : 'instagram',
        name: pick(p, ['nome', 'name'], ''),
        username: pick<string | null>(p, ['username'], null),
        photoUrl: pick<string | null>(p, ['fotoUrl', 'photoUrl'], null),
        active: Boolean(pick(p, ['ativo', 'active'], true)),
        followers: pick<number | null>(p, ['seguidores', 'followers'], null),
        syncedAt: pick<string | null>(p, ['sincronizadoEm', 'syncedAt'], null),
        error: pick<string | null>(p, ['erro', 'error'], null),
        totals: { ...mapSocialMetrics(totals), posts: Number(pick(totals, ['publicacoes', 'posts'], 0)) || 0 },
      }
    }),
    posts: asArray(pick(raw, ['publicacoes', 'posts'], [])).map((m: Raw) => ({
      id: String(pick(m, ['id'], cryptoId())),
      profileId: String(pick(m, ['profileId'], '')),
      platform: pick<string>(m, ['plataforma', 'platform'], 'instagram') === 'facebook' ? 'facebook' : 'instagram',
      kind: pick(m, ['tipo', 'kind'], 'FEED'),
      mediaType: pick<string | null>(m, ['midiaTipo', 'mediaType'], null),
      caption: pick<string | null>(m, ['legenda', 'caption'], null),
      thumbUrl: pick<string | null>(m, ['thumbUrl'], null),
      permalink: pick<string | null>(m, ['permalink'], null),
      publishedAt: pick(m, ['publicadoEm', 'publishedAt'], new Date().toISOString()),
      metrics: mapSocialMetrics(pick<Raw>(m, ['metricas', 'metrics'], {})),
    })),
  }
}

function demoClientSocialInsights(clientId: string, days: number): ClientSocialInsights {
  // Números determinísticos por cliente, pra tela não "pular" a cada refetch.
  let seed = [...clientId].reduce((acc, ch) => acc + ch.charCodeAt(0), 7)
  const rand = (max: number) => {
    seed = (seed * 9301 + 49297) % 233280
    return Math.floor((seed / 233280) * max)
  }
  const profiles = [
    { id: `${clientId}-ig`, platform: 'instagram' as const, name: 'Perfil do cliente', username: 'cliente.oficial' },
    { id: `${clientId}-fb`, platform: 'facebook' as const, name: 'Página do cliente', username: null },
  ]
  const posts: SocialInsightsPost[] = []
  const count = Math.max(3, Math.round(days / 3))
  for (let i = 0; i < count; i++) {
    const profile = profiles[i % 3 === 2 ? 1 : 0]
    const ig = profile.platform === 'instagram'
    const views = 800 + rand(25000)
    const likes = Math.round(views * (0.02 + rand(60) / 1000))
    const comments = Math.round(likes * 0.06)
    const shares = Math.round(likes * 0.1)
    const saves = ig ? Math.round(likes * 0.12) : undefined
    posts.push({
      id: `${clientId}-m${i}`,
      profileId: profile.id,
      platform: profile.platform,
      kind: ig ? (i % 2 === 0 ? 'REELS' : 'FEED') : 'post',
      mediaType: 'VIDEO',
      caption: ['Bastidores da gravação de hoje 🎬', 'Lançamento da nova coleção ✨', 'Dica rápida do especialista', 'Depoimento de cliente 💬', 'Promo da semana — corre!'][i % 5],
      thumbUrl: null,
      permalink: null,
      publishedAt: new Date(Date.now() - (i * days * 86_400_000) / count - 3_600_000).toISOString(),
      metrics: {
        views,
        reach: Math.round(views * 0.7),
        likes,
        comments,
        shares,
        saves,
        interactions: likes + comments + shares + (saves ?? 0),
        avgWatchMs: ig && i % 2 === 0 ? 4000 + rand(9000) : undefined,
      },
    })
  }
  return {
    days,
    profiles: profiles.map((profile) => {
      const own = posts.filter((post) => post.profileId === profile.id)
      const sum = (key: keyof SocialMetrics) => own.reduce((acc, post) => acc + (post.metrics[key] ?? 0), 0)
      return {
        ...profile,
        photoUrl: null,
        active: true,
        followers: profile.platform === 'instagram' ? 12480 : 3310,
        syncedAt: new Date(Date.now() - 2 * 3_600_000).toISOString(),
        error: null,
        totals: {
          posts: own.length,
          views: sum('views'),
          reach: sum('reach'),
          likes: sum('likes'),
          comments: sum('comments'),
          shares: sum('shares'),
          saves: sum('saves'),
          interactions: sum('interactions'),
        },
      }
    }),
    posts,
  }
}

/**
 * Insights do Instagram/Facebook de um cliente: TODAS as publicações dos
 * perfis vinculados a ele (não só as feitas pelo Check). O back guarda em
 * cache e atualiza 1x/dia; `refresh` força uma leitura na Meta (limitada a
 * 1 a cada 10 min por perfil).
 */
export const socialInsightsService = {
  async forClient(clientId: string, days: number, signal?: AbortSignal): Promise<ClientSocialInsights> {
    if (isDemo()) return delay(demoClientSocialInsights(clientId, days))
    const res = await api.get<Raw>(`/social-insights/clientes/${clientId}?dias=${days}`, { signal })
    return mapClientSocialInsights(res)
  },

  async refresh(clientId: string, days: number): Promise<ClientSocialInsights> {
    if (isDemo()) return delay(demoClientSocialInsights(clientId, days), 900)
    const res = await api.post<Raw>(`/social-insights/clientes/${clientId}/atualizar?dias=${days}`, {})
    return mapClientSocialInsights(res)
  },
}

/* --------------------------- publicações (IG/FB) --------------------------- */

const SOCIAL_FORMATS: SocialFormat[] = ['ig_feed', 'ig_reels', 'ig_story', 'fb_video', 'fb_reel']
const SOCIAL_STATUSES: SocialPostStatus[] = ['agendado', 'publicando', 'publicado', 'parcial', 'erro', 'cancelado']

function normalizeSocialStatus(value: unknown): SocialPostStatus {
  return SOCIAL_STATUSES.includes(value as SocialPostStatus) ? (value as SocialPostStatus) : 'agendado'
}

function mapScheduledPostTarget(raw: Raw): ScheduledPostTarget {
  const profile = mapSocialProfile(pick<Raw>(raw, ['profile', 'perfil'], {}))
  const format = pick<string>(raw, ['formato', 'format'], 'ig_feed')
  return {
    id: String(pick(raw, ['id'], cryptoId())),
    format: SOCIAL_FORMATS.includes(format as SocialFormat) ? (format as SocialFormat) : 'ig_feed',
    status: normalizeSocialStatus(pick(raw, ['status'], 'agendado')),
    permalink: pick<string | null>(raw, ['permalink'], null),
    error: pick<string | null>(raw, ['erro', 'error'], null),
    attempts: Number(pick(raw, ['tentativas', 'attempts'], 0)) || 0,
    publishedAt: pick<string | null>(raw, ['publicadoEm', 'publishedAt'], null),
    profile: {
      id: profile.id,
      platform: profile.platform,
      name: profile.name,
      username: profile.username,
      photoUrl: profile.photoUrl,
      active: profile.active,
    },
  }
}

function mapScheduledPost(raw: Raw): ScheduledPost {
  const video = pick<Raw>(raw, ['video'], {})
  const client = pick<Raw | null>(raw, ['cliente', 'client'], null)
  const author = pick<Raw | null>(raw, ['criadoPor', 'createdBy'], null)
  return {
    id: String(pick(raw, ['id'], cryptoId())),
    caption: pick(raw, ['legenda', 'caption'], ''),
    scheduledAt: pick(raw, ['agendadoPara', 'scheduledAt'], new Date().toISOString()),
    status: normalizeSocialStatus(pick(raw, ['status'], 'agendado')),
    createdAt: pick<string | null>(raw, ['criadoEm', 'createdAt'], null),
    video: {
      id: String(pick(video, ['id'], '')),
      title: pick(video, ['nomeArquivo', 'titulo', 'title'], 'Vídeo'),
      posterUrl: pick<string | null>(video, ['thumbnailUrl', 'posterUrl'], null),
      projectId: pick<string | null>(video, ['projectId', 'projetoId'], null),
    },
    client: client ? { id: String(pick(client, ['id'], '')), name: pick(client, ['nome', 'name'], '') } : null,
    createdBy: author ? { id: String(pick(author, ['id'], '')), name: pick(author, ['nome', 'name'], '') } : null,
    targets: asArray(pick(raw, ['targets', 'destinos'], [])).map(mapScheduledPostTarget),
  }
}

export interface ScheduledPostInput {
  videoId: string
  caption: string
  /** ISO; `null` = publicar agora. */
  scheduledAt: string | null
  targets: { profileId: string; format: SocialFormat }[]
}

// Demo: publicações ficam no localStorage e "saem" sozinhas quando o horário
// passa (na próxima leitura), pra dar pra ver o ciclo completo no planejador.
const DEMO_SOCIAL_KEY = 'aprova_demo_social_posts'
function loadDemoSocialPosts(): ScheduledPost[] {
  let posts: ScheduledPost[] = []
  try {
    const saved = window.localStorage.getItem(DEMO_SOCIAL_KEY)
    posts = saved ? (JSON.parse(saved) as ScheduledPost[]) : []
  } catch {
    posts = []
  }
  const now = Date.now()
  let changed = false
  for (const post of posts) {
    if (post.status !== 'agendado' || new Date(post.scheduledAt).getTime() > now) continue
    changed = true
    for (const target of post.targets) {
      if (target.status !== 'agendado') continue
      target.status = 'publicado'
      target.publishedAt = post.scheduledAt
      target.attempts = 1
      target.permalink =
        target.profile.platform === 'instagram'
          ? `https://www.instagram.com/${target.profile.username ?? ''}`
          : 'https://www.facebook.com/'
    }
    post.status = demoAggregate(post.targets)
  }
  if (changed) saveDemoSocialPosts(posts)
  return posts
}
function saveDemoSocialPosts(posts: ScheduledPost[]) {
  try {
    window.localStorage.setItem(DEMO_SOCIAL_KEY, JSON.stringify(posts))
  } catch {
    // modo privado
  }
}
function demoAggregate(targets: ScheduledPostTarget[]): SocialPostStatus {
  const live = targets.map((t) => t.status).filter((s) => s !== 'cancelado')
  if (live.length === 0) return 'cancelado'
  if (live.includes('publicando')) return 'publicando'
  if (live.includes('agendado')) return 'agendado'
  if (live.every((s) => s === 'publicado')) return 'publicado'
  if (live.every((s) => s === 'erro')) return 'erro'
  return 'parcial'
}
function demoSocialPost(id: string): ScheduledPost {
  const post = loadDemoSocialPosts().find((p) => p.id === id)
  if (!post) throw new ApiError('Publicação não encontrada.', 404)
  return post
}
function demoReplaceSocialPost(updated: ScheduledPost): ScheduledPost {
  saveDemoSocialPosts(loadDemoSocialPosts().map((p) => (p.id === updated.id ? updated : p)))
  return updated
}

export const socialPostService = {
  async list(range: { from?: string; to?: string; videoId?: string } = {}, signal?: AbortSignal): Promise<ScheduledPost[]> {
    if (isDemo()) {
      const posts = loadDemoSocialPosts().filter(
        (p) =>
          (!range.from || p.scheduledAt >= range.from) &&
          (!range.to || p.scheduledAt <= range.to) &&
          (!range.videoId || p.video.id === range.videoId),
      )
      return delay(posts.sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt)))
    }
    const res = await api.get('/social-posts', {
      query: { from: range.from, to: range.to, videoId: range.videoId },
      signal,
    })
    return asArray(res).map(mapScheduledPost)
  },

  async create(input: ScheduledPostInput): Promise<ScheduledPost> {
    if (isDemo()) {
      const video = resolveLatestVersions(demoVideos).find((v) => v.id === input.videoId)
      const project = demoProjects.find((p) => p.id === video?.projectId)
      const client = demoClients.find((c) => c.id === project?.clientId) ?? null
      const profiles = loadDemoMeta().profiles
      const post: ScheduledPost = {
        id: cryptoId(),
        caption: input.caption,
        scheduledAt: input.scheduledAt ?? new Date().toISOString(),
        status: 'agendado',
        createdAt: new Date().toISOString(),
        video: {
          id: input.videoId,
          title: video?.title ?? 'Vídeo',
          posterUrl: video?.posterUrl ?? null,
          projectId: video?.projectId ?? null,
        },
        client: client ? { id: client.id, name: client.name } : null,
        createdBy: { id: demoUser.id, name: demoUser.name },
        targets: input.targets.map((t) => {
          const profile = profiles.find((p) => p.id === t.profileId)
          return {
            id: cryptoId(),
            format: t.format,
            status: 'agendado' as const,
            permalink: null,
            error: null,
            attempts: 0,
            publishedAt: null,
            profile: {
              id: t.profileId,
              platform: profile?.platform ?? 'instagram',
              name: profile?.name ?? '',
              username: profile?.username ?? null,
              photoUrl: profile?.photoUrl ?? null,
              active: true,
            },
          }
        }),
      }
      saveDemoSocialPosts([...loadDemoSocialPosts(), post])
      return delay(input.scheduledAt ? post : demoSocialPost(post.id), 500)
    }
    const res = await api.post<Raw>('/social-posts', {
      videoId: input.videoId,
      legenda: input.caption,
      ...(input.scheduledAt && { agendadoPara: input.scheduledAt }),
      targets: input.targets.map((t) => ({ profileId: t.profileId, formato: t.format })),
    })
    return mapScheduledPost(res)
  },

  async update(id: string, patch: { caption?: string; scheduledAt?: string }): Promise<ScheduledPost> {
    if (isDemo()) {
      const post = demoSocialPost(id)
      return delay(
        demoReplaceSocialPost({
          ...post,
          caption: patch.caption ?? post.caption,
          scheduledAt: patch.scheduledAt ?? post.scheduledAt,
        }),
        300,
      )
    }
    const res = await api.patch<Raw>(`/social-posts/${id}`, {
      ...(patch.caption !== undefined && { legenda: patch.caption }),
      ...(patch.scheduledAt !== undefined && { agendadoPara: patch.scheduledAt }),
    })
    return mapScheduledPost(res)
  },

  /** Cancela o que ainda não saiu (o que já foi publicado continua no ar). */
  async cancel(id: string): Promise<ScheduledPost> {
    if (isDemo()) {
      const post = demoSocialPost(id)
      const targets = post.targets.map((t) =>
        t.status === 'agendado' ? { ...t, status: 'cancelado' as const } : t,
      )
      return delay(demoReplaceSocialPost({ ...post, targets, status: demoAggregate(targets) }), 300)
    }
    const res = await api.delete<Raw>(`/social-posts/${id}`)
    return mapScheduledPost(res)
  },

  async retry(postId: string, targetId: string): Promise<ScheduledPost> {
    if (isDemo()) {
      const post = demoSocialPost(postId)
      const targets = post.targets.map((t) =>
        t.id === targetId ? { ...t, status: 'publicado' as const, error: null, publishedAt: new Date().toISOString() } : t,
      )
      return delay(demoReplaceSocialPost({ ...post, targets, status: demoAggregate(targets) }), 500)
    }
    const res = await api.post<Raw>(`/social-posts/${postId}/targets/${targetId}/retry`, {})
    return mapScheduledPost(res)
  },
}

/**
 * Roster de equipe de gravação — nomes livres (freelancers, motorista, etc.)
 * sem precisar de conta/convite no Aprova. Endpoint `/crew` ainda não existe
 * no backend documentado em API.md, mesma situação de `/recording-events`.
 */
export const crewService = {
  async list(signal?: AbortSignal): Promise<CrewMember[]> {
    if (isDemo()) return delay(demoCrewRoster)
    const res = await api.get('/crew', { signal })
    return asArray(res).map(mapCrewMember)
  },

  /**
   * `userId` vincula esse nome a uma conta real da equipe (`TeamMember`) —
   * usado ao adicionar alguém pelo seletor "Conta da equipe" no calendário,
   * em vez do campo de nome livre. `null` é o caso comum (freelancer, gente
   * sem conta no Aprova).
   */
  async create(name: string, userId: string | null = null): Promise<CrewMember> {
    if (isDemo()) {
      const created: CrewMember = {
        id: `crew-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name,
        userId,
      }
      demoCrewRoster.push(created)
      return delay(created, 200)
    }
    const res = await api.post<Raw>('/crew', { nome: name, userId })
    return mapCrewMember(res)
  },

  /** Exclui o nome do roster — o backend também o tira de todas as atividades. */
  async remove(id: string): Promise<void> {
    if (isDemo()) {
      demoRemoveCrewMember(id)
      return delay(undefined, 200)
    }
    await api.delete(`/crew/${id}`)
  },
}

/* ------------------------------- convites -------------------------------- */

export const inviteService = {
  /**
   * Aceita um convite. O backend decide sozinho o caso a partir do e-mail do
   * convite: e-mail novo cria a conta (`name` obrigatório, `password` vira a
   * senha); e-mail que já tem conta em qualquer agência só confirma
   * identidade (`password` é a senha atual, `name` é ignorado). Retorna
   * sessão já autenticada, igual login.
   */
  async accept(
    token: string,
    input: { name?: string; password: string },
  ): Promise<AuthResponse> {
    if (isDemo()) {
      await delay(null, 400)
      return { token: DEMO_TOKEN, user: demoUser }
    }
    const res = await api.post<Raw>(
      `/account/invite/${encodeURIComponent(token)}/accept`,
      { nome: input.name, senha: input.password },
      { auth: false },
    )
    const accessToken = pick(res, ['access_token', 'accessToken'], '')
    const userRaw = pick<Raw | null>(res, ['user'], null)
    if (!accessToken) throw new Error('Resposta de aceite de convite sem token.')
    return { token: accessToken, user: userRaw ? mapUser(userRaw) : mapUser(res) }
  },
}
