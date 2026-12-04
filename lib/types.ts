/**
 * Tipos de domínio usados pelo frontend.
 *
 * As respostas cruas da API são normalizadas para estes shapes em
 * `lib/services.ts`, então os componentes trabalham sempre com um formato
 * estável mesmo que os nomes dos campos do backend variem levemente.
 */

export type Role = 'admin' | 'user'

/**
 * Papel do usuário DENTRO da conta/agência (eixo diferente de `Role`, que é o
 * papel de sistema). O dono da conta é `owner`; editores são convidados.
 * Usado para liberar/esconder gestão de equipe, canal do cliente e branding.
 */
export type TeamRole = 'owner' | 'editor'

export const teamRoleLabel: Record<TeamRole, string> = {
  owner: 'Dono',
  editor: 'Editor',
}

export interface User {
  id: string
  name: string
  email: string
  role: Role
  /** Papel na conta/agência (owner/editor). Default: owner. */
  teamRole: TeamRole
  /** Foto de perfil do usuário (avatar), quando configurada. */
  photoUrl: string | null
  /** Marca própria da agência (logo/nome), quando configurada. */
  branding?: Branding | null
  /** Quando o usuário se cadastrou (ISO). Usado pela tela da promo de lançamento. */
  createdAt?: string | null
}

export interface AuthResponse {
  token: string
  user: User
}

/** Uma agência da qual o usuário logado é membro (owner ou editor). */
export interface AccountOption {
  accountId: string
  nomeAgencia: string
  role: TeamRole
  /** Só presente em `GET /auth/my-accounts`: marca a conta do token atual. */
  isCurrent?: boolean
}

/**
 * Resultado de login/cadastro social: sucesso direto (1 conta vinculada) ou
 * um passo intermediário de seleção quando o e-mail tem 2+ agências — ver
 * `authService.selectAccount` e a seção "Multi-conta" em API.md.
 */
export type LoginResult =
  | ({ requiresAccountSelection?: false } & AuthResponse)
  | {
      requiresAccountSelection: true
      pendingToken: string
      accounts: AccountOption[]
    }

// Status exibidos na UI (pt-BR). O backend pode devolver em inglês; ver
// `normalizeStatus` em services.ts.
export type VideoStatus = 'pendente' | 'aprovado' | 'ajuste' | 'erro'

export const statusLabel: Record<VideoStatus, string> = {
  pendente: 'Pendente',
  aprovado: 'Aprovado',
  ajuste: 'Ajuste',
  erro: 'Erro',
}

/**
 * Etapa de produção interna do vídeo (quadro Kanban do dashboard) — eixo
 * DIFERENTE de `VideoStatus`: `status` é a decisão do CLIENTE (aprovado/
 * ajuste/pendente) vinda do fluxo de aprovação público; `productionStage` é
 * o estágio interno da agência, que existe antes do vídeo ir pro cliente
 * (planejamento, gravação, edição) e depois da aprovação (entrega). O
 * backend sincroniza automaticamente `aguardando_aprovacao`→`aprovado`/
 * `ajustes` quando o cliente decide pelo link público; as demais etapas só
 * mudam manualmente, arrastando o card no board.
 */
export type ProductionStage =
  | 'planejado'
  | 'producao'
  | 'edicao'
  | 'aguardando_aprovacao'
  | 'ajustes'
  | 'aprovado'
  | 'entregue'

export const productionStageLabel: Record<ProductionStage, string> = {
  planejado: 'Planejado',
  producao: 'Em produção',
  edicao: 'Em edição',
  aguardando_aprovacao: 'Aguardando aprovação',
  ajustes: 'Ajustes',
  aprovado: 'Aprovado',
  entregue: 'Entregue',
}

export interface Client {
  id: string
  name: string
  email: string
  /** Cliente de exemplo criado no onboarding (isExemplo). */
  isExample: boolean
  /** Legenda exibida no modo Reels da tela pública do cliente (bio estilo Instagram). */
  description: string | null
  /** Foto de perfil do cliente, exibida como avatar no modo Reels. */
  photoUrl: string | null
  /**
   * Marca própria deste cliente (logo + cor), distinta da foto de perfil
   * acima (que é um avatar pro modo Reels, não uma logomarca). Quando
   * definida, sobrepõe a marca da agência nos links públicos que pertencem
   * a este cliente (galeria do projeto, e portfólio quando associado a ele) —
   * ver `resolveBranding` em `lib/services.ts`.
   */
  branding: Branding | null
  /**
   * Valores dos campos personalizados da conta, por id de
   * `ClientFieldDefinition` — só entra aqui o campo que tem valor
   * preenchido pra este cliente; um campo definido na conta mas nunca
   * preenchido pra um cliente específico simplesmente não aparece no mapa.
   */
  customFields: Record<string, string>
  /** Id do profissional da equipe responsável por este cliente (gerente de conta), definido pelo owner. */
  responsibleId: string | null
}

/**
 * Campo personalizado de cadastro de cliente, definido pela agência (owner)
 * em `/configuracoes/campos-cliente` — schema por conta, não por cliente.
 * Os valores em si ficam em `Client.customFields`, por id deste registro.
 */
export interface ClientFieldDefinition {
  id: string
  label: string
  order: number
}

export type ClientActivityType =
  | 'video_enviado'
  | 'aprovacao_cliente'
  | 'ajuste_solicitado'
  | 'comentario_cliente'
  | 'resposta_agencia'
  | 'nova_versao'
  | 'arquivo_enviado'
  | 'arquivo_removido'
  | 'nota_atualizada'

export type ClientActivityActorType = 'cliente' | 'owner' | 'editor' | 'sistema'

/**
 * Item da trilha de auditoria do cliente (`GET /clients/:id/activity`),
 * gravado automaticamente pelo backend nas rotas já existentes (aprovação,
 * ajuste, comentário, nova versão, arquivo) — o frontend nunca cria isso
 * diretamente, só lista. Ver `scratchpad/mensagem-backend-central-cliente.md`.
 */
export interface ClientActivity {
  id: string
  type: ClientActivityType
  createdAt: string
  actorType: ClientActivityActorType | null
  actorName: string | null
  videoId: string | null
  projectId: string | null
  fileId: string | null
  description: string
}

export type ClientFileCategory = 'briefing' | 'contrato' | 'referencia' | 'roteiro' | 'outro'

/**
 * Arquivo operacional interno do cliente (briefing, contrato, roteiro,
 * referência) — distinto dos vídeos de aprovação, nunca exposto em rotas
 * públicas. Mesmo fluxo de upload presigned URL → R2 usado por vídeos/branding.
 */
export interface ClientFile {
  id: string
  fileName: string
  fileUrl: string
  mimeType: string
  sizeBytes: number | null
  category: ClientFileCategory
  description: string | null
  uploadedByName: string | null
  createdAt: string
}

export interface Project {
  id: string
  name: string
  clientId: string
  client?: Client
  /** Projeto de exemplo criado no onboarding (is_exemplo). */
  isExample: boolean
  /** Link público (slug) da galeria do projeto, para a rota /g/:linkPublico. */
  publicLink: string | null
  /**
   * Miniatura do projeto escolhida pela agência. `null` = projeto sem foto,
   * e aí cada tela cai no fallback que já usava (avatar do cliente na lista,
   * ícone de pasta dentro do cliente). Só interno — a galeria pública do
   * cliente (/g/:link) não mostra isso.
   */
  photoUrl: string | null
  /** Editores com acesso a este projeto. Só vem em `GET /projects/:id`. */
  members?: ProjectMember[]
  /** criadoEm do projeto — desempate da ordem por entrega quando ainda não há vídeo. */
  createdAt?: string | null
  /**
   * Projeto avulso (sem cliente cadastrado, `clientId` vazio): nome livre de
   * quem recebe o link, se a agência informou. Sempre `null` com cliente.
   */
  contactName?: string | null
}

/**
 * O que "liberar armazenamento" apagaria de um projeto (`GET /projects/:id/storage`).
 * `releasable` só é true com todas as entregas aprovadas; senão `reason` explica.
 */
export interface ProjectStorageSummary {
  releasable: boolean
  reason: string | null
  videos: number
  files: number
  bytes: number
  /** Quando os arquivos foram apagados, se já foram. */
  releasedAt: string | null
}

/** Editor atribuído a um projeto (`GET /projects/:id`, `POST/DELETE /projects/:id/members/:memberId`). */
export interface ProjectMember {
  id: string
  userId: string
  name: string
  email: string
}

/**
 * Tipo de um card genérico do Kanban que não é vídeo — vídeo continua sendo
 * um `Video` normal, não entra aqui. Ver `scratchpad/mensagem-backend-demandas-genericas.md`.
 */
export type DemandKind = 'projeto' | 'campanha' | 'gravacao' | 'demanda'

/**
 * Card genérico do quadro Kanban sem vídeo associado (`GET/POST/PATCH/DELETE
 * /demandas`) — projeto, campanha, gravação ou demanda avulsa. Reaproveita o
 * mesmo `ProductionStage` de `Video.productionStage`, já que o quadro trata
 * os dois tipos de card igual.
 */
export interface Demand {
  id: string
  title: string
  kind: DemandKind
  clientId: string | null
  responsibleId: string | null
  deadline: string | null
  productionStage: ProductionStage
  createdAt: string
  /** Etiquetas da conta aplicadas ao card (`DemandaLabel`). Compartilhado com a equipe toda. */
  labelIds: string[]
  /** Membros marcados como colaboradores, além do responsável (`DemandaCollaborator`). */
  collaboratorIds: string[]
  /** Texto livre do card (briefing, links, observações). */
  description: string | null
  /** Ordem dentro da coluna, crescente — compartilhada com a equipe. */
  position: number
  /** Quando foi arquivado; `null` = está no quadro. */
  archivedAt: string | null
  /** Prazo marcado como cumprido (para de alertar). */
  deadlineDone: boolean
  checklist: ChecklistItem[]
  /** Quantos comentários da equipe o card tem. */
  commentsCount: number
  attachments: DemandAttachment[]
  /** Anexo de imagem usado como capa do card (null = sem capa). */
  coverAttachmentId: string | null
  /** Capa só de cor (estilo Trello); exclusiva com a capa de imagem. */
  coverColor: LabelColor | null
  /** Quadro extra do card; null = quadro de produção (coluna = `productionStage`). */
  boardId: string | null
  /** Coluna do quadro extra (ignorada no quadro de produção). */
  columnId: string | null
}

/** Coluna livre de um quadro extra do Kanban. */
export interface KanbanColumn {
  id: string
  name: string
  position: number
}

/** Quadro extra do Kanban (o de produção, com as etapas fixas, não é um destes). */
export interface KanbanBoard {
  id: string
  name: string
  position: number
  columns: KanbanColumn[]
  /** Cards ativos (não arquivados). */
  cardsCount: number
  /** Fundo escolhido para o quadro; null = fundo padrão do Check. */
  background: BoardBackground | null
}

/** Paleta fixa de fundos do quadro, nas cores da identidade Check. */
export type BoardBackground = 'verde' | 'musgo' | 'grafite' | 'areia' | 'lima' | 'ceu'

/** Card com prazo no Planejador (GET /demandas/agenda), de qualquer quadro. */
export interface AgendaCard extends Demand {
  /** Nome do quadro extra; null = quadro de produção. */
  boardName: string | null
  clientName: string | null
}

/** Arquivo anexado a um card do Kanban. */
export interface DemandAttachment {
  id: string
  name: string
  url: string
  mimeType: string
  sizeBytes: number | null
  createdAt: string
  uploadedBy: { id: string; name: string } | null
}

/** Quem escreveu um comentário/fez uma ação no card (null = saiu da conta). */
export interface DemandAuthor {
  id: string
  name: string
  photoUrl: string | null
}

/** Comentário da equipe num card do Kanban. */
export interface DemandComment {
  id: string
  text: string
  /** Ids dos membros marcados com @. */
  mentions: string[]
  createdAt: string
  editedAt: string | null
  author: DemandAuthor | null
}

/** Linha do histórico do card ("Marina moveu para Edição"). */
export interface DemandActivity {
  id: string
  type: string
  data: Record<string, unknown> | null
  createdAt: string
  author: DemandAuthor | null
}

/** Item do checklist de um card do Kanban. */
export interface ChecklistItem {
  id: string
  text: string
  done: boolean
  position: number
}

/** Cores aceitas pelo backend (`enum LabelColor`). */
export type LabelColor = 'red' | 'orange' | 'amber' | 'emerald' | 'sky' | 'violet' | 'pink'

/** Etiqueta do Kanban, da conta inteira (GET/POST/PATCH/DELETE /labels). */
export interface BoardLabel {
  id: string
  text: string
  color: LabelColor
}

// Estado do processamento do vídeo otimizado no backend. Enquanto está
// "processando" a tela do cliente mostra a thumbnail com um indicador sutil.
export type VideoProcessingStatus = 'processando' | 'pronto'

export interface Video {
  id: string
  title: string
  type: string
  status: VideoStatus
  /** Duração em segundos (0 se desconhecida). */
  duration: number
  /** URL de reprodução (otimizada quando pronta, senão o arquivo original). */
  url: string | null
  /** URL do arquivo original enviado (urlStorage), para "baixar original". */
  originalUrl: string | null
  /** URL do poster/thumbnail. */
  posterUrl: string | null
  /** Link público (slug) para a rota /v/:link. */
  publicLink: string | null
  clientName: string
  projectId: string | null
  commentsCount: number
  /** Data/hora do comentário mais recente (para ordenar por atividade recente). Null sem comentários. */
  lastCommentAt: string | null
  createdAt: string | null
  /** Status do processamento do vídeo otimizado (status_processamento). */
  processingStatus: VideoProcessingStatus
  /** Etapa de produção interna (quadro Kanban) — ver `ProductionStage`. */
  productionStage: ProductionStage
  /** Vídeo pertencente ao projeto de exemplo do onboarding (is_exemplo). */
  isExample: boolean
  /**
   * Prazo de entrega definido pelo owner (ISO date), visível só para a equipe
   * da agência (owner/editor) — nunca exibido nas telas do cliente.
   */
  deadline: string | null
  /**
   * Id do editor responsável pelo vídeo (membro da equipe), definido pelo
   * owner. Alimenta o cálculo de desempenho do editor.
   */
  editorId: string | null
  /** Número da versão (versao). 1 para o upload original. */
  version: number
  /** Id do vídeo que esta versão substitui, se houver (videoPai.id). */
  videoPaiId: string | null
  /**
   * Computado no frontend (não vem da API): id da versão mais recente da
   * cadeia de versões deste vídeo. Igual ao próprio id quando já é a mais
   * recente. Backend não expõe relação pai→filho, só filho→pai, então isso
   * é resolvido percorrendo a lista completa — ver `resolveLatestVersions`
   * em lib/services.ts.
   */
  latestVersionId: string
  /**
   * Quando o arquivo foi apagado ao liberar o armazenamento do projeto
   * aprovado. Com isto preenchido `url`/`originalUrl` vêm nulos: comentários,
   * notas e histórico continuam, só não há mais o que tocar ou baixar.
   */
  fileRemovedAt?: string | null
  /** Quando o cliente aprovou (`aprovadoEm`); conta como entrega no dashboard. */
  approvedAt?: string | null
}

/**
 * Quem escreveu um comentário.
 * - `client`: comentário do cliente no canal público.
 * - `owner`/`editor`: membros da agência (canal interno).
 * - `agency`: resposta da agência publicada no canal do cliente.
 */
export type CommentAuthorRole = 'client' | 'owner' | 'editor' | 'agency'

export interface Comment {
  id: string
  author: string
  /** Momento do vídeo, em segundos. */
  timestamp: number
  text: string
  /** URL do áudio gravado pelo cliente, quando o comentário foi falado em vez de escrito. */
  audioUrl: string | null
  createdAt: string | null
  /** Papel de quem escreveu (para badges e diferenciação visual). */
  authorRole: CommentAuthorRole | null
  /** Comentário-pai numa thread (parent_comment_id). null = comentário raiz. */
  parentId: string | null
}

/**
 * Comentário feito numa versão ANTERIOR do vídeo. Nada é apagado ao subir
 * nova versão: cada versão é um vídeo novo e os comentários ficam presos à
 * versão em que foram feitos. As telas mostram estes recolhidos e só leitura —
 * o `timestamp` se refere ao corte antigo, então não vira marcador na timeline.
 */
export interface PreviousVersionComment extends Comment {
  /** Versão (versao) em que o comentário foi feito. */
  version: number
}

/** Um comentário raiz com suas respostas (thread), para o canal interno. */
export interface CommentThread {
  comment: Comment
  replies: Comment[]
}

/** true para autores do lado da agência (owner/editor/agency). */
export function isAgencyAuthor(role: CommentAuthorRole | null): boolean {
  return role === 'owner' || role === 'editor' || role === 'agency'
}

export interface Rating {
  id: string
  /** Id da pergunta de avaliação correspondente (null em dados legados). */
  questionId: string | null
  /** Texto da categoria/pergunta no momento da nota (fallback de exibição). */
  category: string
  value: number
}

/** Pergunta de avaliação customizável por agência (GET/POST/PATCH/DELETE /rating-questions). */
export interface RatingQuestion {
  id: string
  text: string
  /** Posição na lista (menor = primeiro). */
  order: number
  active: boolean
}

/**
 * Identidade visual (logo + cor de destaque) exibida numa tela pública.
 * Mesmo shape usado tanto para a marca da agência (`User.branding`) quanto
 * para a marca própria de um cliente (`Client.branding`) — ver
 * `resolveBranding` em `lib/services.ts` para como as duas se combinam.
 */
export interface Branding {
  /** URL do logo enviado (null = usar o fallback: logo do cliente, senão o padrão do sistema). */
  logoUrl: string | null
  /** Nome de exibição (opcional, usado como alt/label). */
  agencyName: string | null
  /** Cor primária em hex (ex: "#ff5a36"), null = cair no próximo nível (cliente → agência → padrão do sistema). */
  accentColor: string | null
  /**
   * Cor secundária em hex — selos, chips e botões escuros (`--accent`) e a
   * segunda cor dos gráficos. Mesma regra de herança da primária.
   */
  secondaryColor: string | null
}

export interface PublicVideo {
  video: Video
  comments: Comment[]
  /** Comentários do canal do cliente feitos nas versões anteriores, mais recente primeiro. */
  previousVersionComments: PreviousVersionComment[]
  ratings: Rating[]
  /** Perguntas de avaliação ativas da agência, na ordem de exibição. */
  ratingQuestions: RatingQuestion[]
  /** Nota geral já registrada (1-5), se o cliente já avaliou. */
  overallRating: number | null
  /** Nome do projeto (para título/Open Graph). */
  projectName: string | null
  /** Marca da agência dona do vídeo (logo no topo da tela pública). */
  branding: Branding | null
  /**
   * Todos os vídeos do mesmo cliente (o atual incluso), na ordem de exibição —
   * alimenta a navegação por swipe estilo Reels na aba "Preview Reels".
   * Vazio quando o cliente só tem este vídeo.
   */
  queue: QueueVideoItem[]
  /** Foto de perfil do cliente (configurada pelo owner), usada como avatar no modo Reels. */
  clientPhotoUrl: string | null
  /** Legenda do cliente (configurada pelo owner), exibida como legenda no modo Reels. */
  clientDescription: string | null
}

/** Item leve de um vídeo do cliente, usado só para montar a fila de swipe. */
export interface QueueVideoItem {
  link: string
  title: string
  posterUrl: string | null
  status: VideoStatus
}

/** Um vídeo listado na galeria pública do projeto (GET /public/projects/:linkPublico). */
export interface GalleryVideoItem {
  /** id interno do vídeo — usado só para resolver qual é a versão mais recente, nunca exposto na UI. */
  id: string
  /** id do vídeo que esta versão substitui, se houver (ver `id`). */
  videoPaiId: string | null
  /** linkPublico do vídeo — usado para montar a URL do player (/v/:link). */
  link: string
  title: string
  posterUrl: string | null
  status: VideoStatus
  processingStatus: VideoProcessingStatus
  version: number
  createdAt: string | null
  /** Arquivo apagado ao liberar o armazenamento do projeto (ver `Video.fileRemovedAt`). */
  fileRemovedAt?: string | null
}

/** Galeria pública de um projeto: um link só para todos os vídeos da entrega. */
export interface ProjectGallery {
  projectName: string
  clientName: string
  branding: Branding | null
  videos: GalleryVideoItem[]
}

/** Resultado do ZIP temporário gerado para baixar uma seleção da galeria pública. */
export interface PublicProjectDownload {
  url: string | null
  filename: string | null
  totalVideos: number
  totalBytes: number
  expiresIn: number
  skipped: Array<{
    link: string
    reason: 'processing' | 'unavailable' | 'not_found'
  }>
}

/** Um item de portfólio é um vídeo, uma foto ou uma peça de design — `mediaType` distingue os três. */
export type PortfolioItemMediaType = 'video' | 'foto' | 'design'

/**
 * Tema visual opcional aplicado ao hub público (`/portfolio/:hubLink`).
 * `null` em `PortfolioProfile.templateId` = "Livre", o layout padrão de
 * sempre (sidebar à esquerda, grade simples) — escolher um destes é opt-in.
 */
export type PortfolioTemplateId = 'minimalista' | 'grade' | 'revista' | 'editorial-escuro' | 'retrato'

/** Link de contato/externo livre (site, WhatsApp, Instagram, ...) no perfil do portfólio. */
export interface PortfolioLink {
  id: string
  label: string
  url: string
}

/**
 * Um item (vídeo ou foto) dentro de um portfólio (vitrine da agência,
 * distinta da galeria de projeto/aprovação). Sem `status` de aprovação: aqui
 * o item já é um "case" pronto para mostrar a possíveis clientes, não algo em
 * fluxo de revisão. `videoUrl`/`posterUrl` são denormalizados no momento em
 * que o item entra no portfólio (vídeo selecionado de um projeto existente,
 * ou vídeo/foto enviado direto), então a rota pública não precisa resolver o
 * `Video` original.
 *
 * Para `mediaType: 'foto'`, `videoUrl` é sempre `null` e `posterUrl` é a
 * própria foto (usada tanto como thumbnail na grade quanto em tela cheia no
 * lightbox) — sem pipeline de otimização separado, como existe pra vídeo.
 */
export interface PortfolioItem {
  id: string
  mediaType: PortfolioItemMediaType
  title: string
  description: string | null
  videoUrl: string | null
  posterUrl: string | null
  processingStatus: VideoProcessingStatus
  order: number
  /** Marcado pelo owner como um dos trabalhos em destaque do portfólio (ex: badge "Destaque" na vitrine pública). */
  highlighted: boolean
  createdAt: string | null
}

/** Portfólio da agência (owner): coleção curada de vídeos/fotos com link público próprio, para atrair novos clientes. */
export interface Portfolio {
  id: string
  name: string
  description: string | null
  /** Link público (slug) para a rota /p/:link. */
  link: string
  /** Categoria/aba do hub público a que este álbum pertence (null = "Sem categoria"). */
  categoryId: string | null
  /** Capa explícita definida pelo owner; se null, o frontend usa o poster do primeiro item como fallback. */
  coverUrl: string | null
  /**
   * Cliente ao qual este álbum foi personalizado (opcional) — quando definido,
   * a página pública deste álbum usa a marca desse cliente (`Client.branding`)
   * em vez da marca da agência. Útil para montar um case personalizado pra
   * apresentar a um prospect com a cara dele. `null` = álbum genérico da
   * vitrine, sem vínculo com cliente (o caso comum).
   */
  clientId: string | null
  videos: PortfolioItem[]
  createdAt: string | null
  updatedAt: string | null
}

/** Portfólio como visto na rota pública /p/:link (GET /public/portfolios/:link) — sem dado de cliente exposto, exceto a marca quando o álbum foi personalizado para um. */
export interface PublicPortfolio {
  name: string
  description: string | null
  branding: Branding | null
  videos: PortfolioItem[]
}

/** Categoria/aba livre criada pelo owner para agrupar álbuns de portfólio no hub público. */
export interface PortfolioCategory {
  id: string
  name: string
  order: number
  /**
   * Capa própria da categoria, exibida no card dela na vitrine do hub. `null` =
   * o hub cai no fallback histórico (capa do primeiro álbum com capa), que é
   * justamente o que confunde quem chega de fora: uma aba com 3 álbuns
   * aparecia com a cara do primeiro deles em vez de representar a categoria.
   */
  coverUrl: string | null
}

/** Perfil da vitrine da agência: identidade + o link público do hub que reúne todos os álbuns (/portfolio/:hubLink). */
export interface PortfolioProfile {
  photoUrl: string | null
  /** Capa exibida no topo do hub público (banner acima do perfil). */
  coverUrl: string | null
  /** Bio/apresentação livre exibida no hub público, abaixo do nome. */
  bio: string | null
  /** Links externos e formas de contato (site, WhatsApp, Instagram, ...), na ordem de exibição. */
  links: PortfolioLink[]
  /** Nunca null — gerado automaticamente na primeira leitura, como o `publicLink` de projeto. */
  hubLink: string
  /** Tema visual escolhido para o hub público — `null` = "Livre" (layout padrão). */
  templateId: PortfolioTemplateId | null
}

/**
 * Um álbum como aparece agrupado numa categoria do hub público — versão
 * enxuta, sem `videos[]`. `mediaType` é o tipo predominante entre os itens do
 * álbum (maioria simples definida pelo backend) — usado só para o filtro
 * foto/vídeo dentro de uma categoria no hub, já que um álbum pode misturar os
 * dois tipos internamente.
 */
export interface PortfolioHubItem {
  id: string
  name: string
  description: string | null
  link: string
  coverUrl: string | null
  mediaType: PortfolioItemMediaType
  /** Logo do cliente dono do álbum (`Portfolio.clientId` → `Client.branding.logoUrl`), quando configurada — mostrada no hover do card na vitrine. `null` = sem logo, cai no nome. */
  logoUrl: string | null
}

/** Hub público da agência (rota /portfolio/:hubLink): perfil + álbuns agrupados por categoria, sem nenhum dado de cliente/projeto. */
export interface PublicPortfolioHub {
  agencyName: string | null
  photoUrl: string | null
  coverUrl: string | null
  bio: string | null
  links: PortfolioLink[]
  branding: Branding | null
  templateId: PortfolioTemplateId | null
  categories: PublicPortfolioHubCategory[]
}

/** Uma aba do hub público: a categoria + os álbuns dela. `coverUrl` é a capa própria da aba; quando `null`, a vitrine cai na capa do primeiro álbum. */
export interface PublicPortfolioHubCategory {
  id: string
  name: string
  coverUrl: string | null
  portfolios: PortfolioHubItem[]
}

/** Cards de destaque do dashboard (GET /dashboard/insights). */
export interface DashboardInsights {
  /** Vídeos pendentes há mais de 48h. */
  pendingOver48h: number
  /** Cliente mais rápido para aprovar (menor tempo médio). */
  fastestClient: { name: string; avgHours: number } | null
  /** Total de vídeos aprovados no mês atual. */
  approvedThisMonth: number
}

export type UserStatus = 'active' | 'inactive' | 'suspended'

export interface AdminUser extends User {
  status: UserStatus
  createdAt: string | null
  /**
   * Plano da conta (só relevante para linhas `teamRole: 'owner'`). `GET
   * /admin/users` ainda não documenta esse campo — pode vir `undefined`, e a
   * tela admin trata a ausência como 'free'.
   */
  plan?: PlanId | null
}

export interface AdminMetrics {
  totalUsers: number
  totalVideos: number
  pendingVideos: number
  approvedVideos: number
}

/* ------------------------- painel do super admin -------------------------- */

/** Situação financeira de uma agência (ver GET /admin/dashboard). */
export type AdminSituacao = 'pagante' | 'inadimplente' | 'checkout_pendente' | 'cortesia' | 'gratis'

export interface AdminAccountRow {
  id: string
  agencia: string
  owner: {
    id: string
    nome: string
    email: string
    status: 'ativo' | 'suspenso'
    emailConfirmado: boolean
    login: 'email' | 'google' | 'apple'
  } | null
  plano: PlanId
  planoContratado: PlanId | null
  ciclo: 'MONTHLY' | 'YEARLY' | null
  valorCiclo: number
  valorMensal: number
  situacao: AdminSituacao
  emAberto: number
  criadoEm: string
  ultimoAcesso: string | null
  clientes: number
  projetos: number
  membros: number
  videos: number
}

export interface AdminDebtor {
  contaId: string
  agencia: string
  nome: string | null
  email: string | null
  plano: PlanId | null
  ciclo: 'MONTHLY' | 'YEARLY' | null
  valor: number
  cobrancas: number
  vencimento: string | null
  diasAtraso: number | null
  linkFatura: string | null
  ultimoAcesso: string | null
}

export interface AdminPayment {
  id: string
  contaId: string | null
  agencia: string | null
  valor: number
  liquido: number | null
  data: string
  forma: string | null
  descricao: string | null
  status: string
}

export type AdminStorageCategoria =
  | 'videos'
  | 'videos_otimizados'
  | 'miniaturas'
  | 'portfolio'
  | 'arquivos_clientes'
  | 'anexos_kanban'
  | 'audios'
  | 'checkday'
  | 'marca_fotos'

/** `GET /admin/storage` — armazenamento real do R2 (Aprova-back src/admin/admin-storage.service.ts). */
export interface AdminStorageReport {
  disponivel: boolean
  erro: string | null
  atualizadoEm: string
  totalBytes: number
  totalArquivos: number
  custoEstimadoUsdMes: number
  porCategoria: { categoria: AdminStorageCategoria; label: string; bytes: number; arquivos: number }[]
  porConta: {
    accountId: string
    nomeAgencia: string
    plano: PlanId
    bytes: number
    arquivos: number
    porCategoria: Partial<Record<AdminStorageCategoria, number>>
  }[]
  naoVinculados: { bytes: number; arquivos: number; porPasta: { pasta: string; bytes: number; arquivos: number }[] }
}

/** `GET /admin/people` — toda pessoa com login, com as agências de que participa. */
export interface AdminPerson {
  id: string
  nome: string
  email: string
  status: 'ativo' | 'suspenso'
  criadoEm: string
  emailConfirmado: boolean
  login: 'email' | 'google' | 'apple'
  ultimoAcesso: string | null
  contas: {
    accountId: string
    nomeAgencia: string
    plano: PlanId
    papel: 'owner' | 'editor' | 'admin'
    status: 'ativo' | 'suspenso'
  }[]
}

/** `GET /admin/videos/errors` — vídeos cujo processamento falhou. */
export interface AdminErrorVideo {
  id: string
  nomeArquivo: string
  versao: number
  criadoEm: string
  project: {
    id: string
    nome: string
    account: { id: string; nomeAgencia: string; users: { id: string; nome: string; email: string }[] }
  }
}

export interface AdminDashboard {
  geradoEm: string
  inscricoes: {
    total: number
    hoje: number
    ultimos7: number
    ultimos30: number
    mesAtual: number
    mesAnterior: number
    emailConfirmado: number
    porDia: { dia: string; total: number }[]
    porMes: { mes: string; total: number }[]
  }
  planos: Partial<Record<PlanId, number>>
  situacoes: Partial<Record<AdminSituacao, number>>
  financeiro: {
    mrr: number
    arr: number
    assinantes: number
    ticketMedio: number
    mrrEmRisco: number
    porPlano: { plano: PlanId; assinantes: number; mensais: number; anuais: number; mrr: number }[]
    asaas: {
      disponivel: boolean
      erro: string | null
      saldo: number | null
      recebidoMes: number
      recebidoMesAnterior: number
      aReceber: number
      vencido: number
      receitaPorMes: { mes: string; total: number }[]
    }
    ultimosPagamentos: AdminPayment[]
  }
  inadimplentes: AdminDebtor[]
  usuarios: { total: number; suspensos: number; ativos7d: number; ativos30d: number }
  contas: AdminAccountRow[]
}

/* --------------------------------- planos --------------------------------- */

export type PlanId = 'portfolio' | 'free' | 'pro' | 'agencia'

export const planLabel: Record<PlanId, string> = {
  portfolio: 'Portfólio',
  free: 'Free',
  pro: 'Pro',
  agencia: 'Agência',
}

/** Ciclo de cobrança da assinatura (Asaas). */
export type BillingCycle = 'MONTHLY' | 'YEARLY'

/** `null` em qualquer campo = ilimitado (Pro e Agência não têm teto nesses eixos). */
export interface PlanLimits {
  maxClients: number | null
  maxVideosPerMonth: number | null
  maxRatingQuestions: number | null
  maxExtraEditors: number | null
  whiteLabel: boolean
  pdfReports: boolean
  priorityQueue: boolean
  teamPerformance: boolean
  /** Agendar/publicar vídeos aprovados no Instagram e Facebook (Meta). */
  publishContent: boolean
  storageGb: number | null
}

export interface PlanUsage {
  clients: number
  extraEditors: number
  videosThisMonth: number
  ratingQuestions: number
}

/** Assinatura paga na Asaas (independente do plano em vigor). */
export interface PlanSubscription {
  /** Há assinatura com pagamento confirmado — trocar de plano não passa pelo checkout. */
  active: boolean
  cycle: BillingCycle | null
  /** Cobrança vencida: o plano caiu pra free até o pagamento. */
  suspended: boolean
}

export interface PlanStatus {
  plan: PlanId
  limits: PlanLimits
  usage: PlanUsage
  subscription?: PlanSubscription | null
}

/* ------------------------------- equipe ---------------------------------- */

export type MemberStatus = 'active' | 'invited' | 'suspended'

export const memberStatusLabel: Record<MemberStatus, string> = {
  active: 'Ativo',
  invited: 'Convite pendente',
  suspended: 'Suspenso',
}

/** Membro da conta/agência (GET /account/members). */
export interface TeamMember {
  id: string
  name: string
  email: string
  /**
   * Foto de perfil do membro, quando ele configurou uma. Convite pendente
   * (`status: 'invited'`) nunca tem foto — a conta ainda nem existe.
   */
  photoUrl: string | null
  teamRole: TeamRole
  status: MemberStatus
  createdAt: string | null
  /**
   * Prazo para o convite ser aceito, se o backend enviar essa data (ainda
   * não documentado em API.md — hoje sempre `null`). Convite com `status
   * === 'invited'` e `expiresAt` no passado é tratado como expirado na UI.
   */
  expiresAt: string | null
}

/* ------------------------------- sessões ----------------------------------- */

/** Tipo de dispositivo (define o ícone exibido), inferido do user-agent no backend. */
export type SessionDeviceType = 'desktop' | 'mobile' | 'tablet' | 'unknown'

/** Uma sessão autenticada ativa da conta (GET /account/sessions). */
export interface Session {
  id: string
  /** Ex.: "Chrome · macOS". */
  device: string
  deviceType: SessionDeviceType
  /** Cidade/região aproximada por IP, quando o backend resolve geolocalização. */
  location: string | null
  ip: string | null
  createdAt: string | null
  lastActiveAt: string | null
  /** true só para a sessão do navegador que fez a própria requisição. */
  current: boolean
}

/* --------------------------- desempenho da equipe ------------------------- */

/** Faixa de desempenho do editor, conforme a nota média (0-10). */
export type PerformanceTier = 'verde' | 'amarelo' | 'laranja' | 'vermelho' | 'sem_dados'

/** Vídeo aprovado que entrou na conta do desempenho de uma pessoa. */
export interface PerformanceVideo {
  videoId: string
  name: string
  projectName: string
  /** Nota 0-10; null quando aprovado sem nota. */
  score: number | null
  /** Versões até aprovar (1 = de primeira). */
  versions: number
  approvedAt: string
  /** null quando o vídeo não tinha prazo. */
  onTime: boolean | null
}

/** Uma linha de GET /team/performance. */
export interface EditorPerformance {
  editorId: string
  name: string
  avatarUrl: string | null
  role: 'owner' | 'editor'
  /** Nota média (0-10) dos vídeos aprovados no período; null quando "sem_dados". */
  averageScore: number | null
  approvedVideosCount: number
  tier: PerformanceTier
  /** Média de versões até aprovar (1,0 = tudo de primeira). */
  averageVersions: number | null
  approvedFirstTry: number
  approvedWithDeadline: number
  approvedOnTime: number
  /** Nota média do período anterior de mesmo tamanho. */
  previousAverageScore: number | null
  /** Fotografia de agora, independe do período. */
  inProgress: number
  inAdjustment: number
  overdue: number
  videos: PerformanceVideo[]
}

/* ---------------------------- notificações --------------------------------- */

export type NotificationType =
  | 'comentario_cliente'
  | 'aprovacao_cliente'
  | 'ajuste_solicitado'
  | 'avaliacao_cliente'
  | 'prazo_proximo'
  | 'prazo_vencido'
  | 'nova_demanda'
  /** Alguém marcou a pessoa (@nome) num comentário de card do Kanban. */
  | 'mencao_demanda'
  /** Comentário novo num card em que a pessoa é responsável/colaboradora. */
  | 'comentario_demanda'
  | 'aguardando_cliente'
  | 'lembrete_gravacao'
  /** Publicação agendada no Instagram/Facebook saiu / falhou. */
  | 'publicacao_ok'
  | 'publicacao_erro'

/**
 * Notificação de ação do cliente num vídeo, ou lembrete de gravação próxima
 * (GET /notifications). Nomeado `AppNotification` (não `Notification`) pra
 * não colidir com a Notification API do browser.
 */
export interface AppNotification {
  id: string
  type: NotificationType
  read: boolean
  createdAt: string | null
  /** Presente pros tipos de ação do cliente num vídeo; `null` em `lembrete_gravacao`. */
  video: {
    id: string
    title: string
    posterUrl: string | null
    publicLink: string | null
    projectName: string
    clientName: string
  } | null
  /** Presente só em `lembrete_gravacao` — evento da escala (`/calendario`) que está próximo. */
  event: {
    id: string
    title: string
    startAt: string
    clientName: string | null
  } | null
  /** Card do Kanban em `nova_demanda` e nos avisos de prazo de demanda. */
  demand: {
    id: string
    title: string
    deadline: string | null
    clientName: string | null
  } | null
}

/** Preferências de e-mail das notificações (GET/PATCH /notifications/preferences). */
export interface NotificationPreferences {
  /** Resumo diário às 8h com o que ainda não foi lido. */
  dailyDigest: boolean
  /** Aprovação do cliente e prazo vencido chegam por e-mail na hora. */
  immediate: boolean
  /** Tipos que não vão para o e-mail de jeito nenhum (continuam no sininho). */
  mutedTypes: NotificationType[]
}

/* ---------------------------- relatório de avaliações ---------------------- */

/** Uma nota dada pelo cliente (GET /reports/ratings). Sobrevive à exclusão do vídeo/projeto/cliente. */
export interface RatingRecord {
  id: string
  score: number
  createdAt: string
  /** `null` = nota geral dada na aprovação. */
  questionId: string | null
  videoId: string | null
  projectId: string | null
  clientId: string | null
  videoTitle: string
  version: number | null
  posterUrl: string | null
  projectName: string
  clientName: string
  /** Vídeo (ou o projeto/cliente dele) já foi excluído — sem link pra abrir. */
  deleted: boolean
  /** Recado do cliente ao aprovar; só existe na nota geral (`questionId` nulo). */
  comment: string | null
}

export interface RatingsReport {
  questions: { id: string; text: string; order: number; active: boolean }[]
  ratings: RatingRecord[]
}

/* ------------------------------ calendário ---------------------------------- */

/**
 * Pessoa da equipe de gravação — só um nome livre, sem conta/login no Aprova.
 * Reaproveitável entre eventos (roster salvo, não precisa digitar de novo).
 */
export interface CrewMember {
  id: string
  name: string
  /**
   * Id do `TeamMember` (conta real, com login) por trás desse nome, quando
   * vinculado explicitamente pelo owner/editor — `null` pra gente da equipe
   * sem conta no Aprova (freelancer, motorista etc.), o caso comum. Só quem
   * tem `userId` pode ser notificado da gravação (ver `calendarService.notifyCrew`).
   */
  userId: string | null
}

/** Categoria de uma atividade do calendário operacional. */
export type CalendarActivityType =
  | 'gravacao'
  | 'captacao'
  | 'ensaio'
  | 'reuniao'
  | 'entrega'
  | 'prazo'
  | 'evento'
  | 'demanda_interna'

/**
 * Cor personalizada de cada tipo de evento do calendário, por conta. Só os
 * tipos personalizados aparecem; o resto usa a cor padrão do sistema.
 */
export type CalendarColors = Partial<Record<CalendarActivityType, string>>

/** Atividade da agência no calendário operacional (aba Calendário). */
export interface CalendarActivity {
  id: string
  title: string
  type: CalendarActivityType
  /** Data e hora de início (ISO). */
  startAt: string
  /** Data e hora de término (ISO), opcional — mesmo dia do início. */
  endAt: string | null
  clientId: string | null
  /** Nome do cliente resolvido (pra exibir sem precisar de outra chamada). */
  clientName: string | null
  /** Quem vai participar — pode incluir gente sem conta no Aprova. */
  crew: CrewMember[]
  /** Demanda do Kanban vinculada, quando `type === 'demanda_interna'`. */
  demandId: string | null
  notes: string | null
}

/** Status da conexão OAuth do Google Drive da agência (`/configuracoes/integracoes`). */
export interface GoogleDriveStatus {
  connected: boolean
  /** Conta Google conectada, quando disponível. */
  email: string | null
}

/** Rede de um perfil conectado via Meta (agendamento de publicações). */
export type SocialPlatform = 'facebook' | 'instagram'

/**
 * Página do Facebook ou Instagram profissional que a agência pode usar para
 * publicar (GET /integrations/meta/status). `client` é o cliente da agência
 * a quem o perfil pertence (pré-seleciona no agendamento).
 */
export interface SocialProfile {
  id: string
  platform: SocialPlatform
  name: string
  username: string | null
  photoUrl: string | null
  /** false quando a conta conectada perdeu acesso a este perfil. */
  active: boolean
  client: { id: string; name: string } | null
}

/**
 * Métricas de uma publicação (ou soma de várias). A Meta não devolve todas
 * para todo tipo de mídia: ausente = indisponível, não zero.
 */
export interface SocialMetrics {
  views?: number
  reach?: number
  likes?: number
  comments?: number
  shares?: number
  saves?: number
  interactions?: number
  clicks?: number
  /** Tempo médio assistido do Reels, em ms. */
  avgWatchMs?: number
}

/** Perfil do cliente com os totais do período (GET /social-insights/clientes/:id). */
export interface SocialInsightsProfile {
  id: string
  platform: SocialPlatform
  name: string
  username: string | null
  photoUrl: string | null
  active: boolean
  followers: number | null
  syncedAt: string | null
  /** Última sincronização falhou (ex.: permissão de insights faltando). */
  error: string | null
  totals: SocialMetrics & { posts: number }
}

/** Uma publicação da conta do cliente (feita ou não pelo Check). */
export interface SocialInsightsPost {
  id: string
  profileId: string
  platform: SocialPlatform
  /** IG: REELS | FEED | STORY; FB: post. */
  kind: string
  mediaType: string | null
  caption: string | null
  thumbUrl: string | null
  permalink: string | null
  publishedAt: string
  metrics: SocialMetrics
}

export interface ClientSocialInsights {
  days: number
  profiles: SocialInsightsProfile[]
  posts: SocialInsightsPost[]
}

/**
 * Onde o vídeo sai em cada rede. No Instagram, todo vídeo de feed via API é
 * Reels: `ig_feed` aparece no feed e na aba Reels, `ig_reels` só na aba.
 */
export type SocialFormat = 'ig_feed' | 'ig_reels' | 'ig_story' | 'fb_video' | 'fb_reel'

export type SocialPostStatus = 'agendado' | 'publicando' | 'publicado' | 'parcial' | 'erro' | 'cancelado'

/** Um destino (perfil + formato) de uma publicação, com status próprio. */
export interface ScheduledPostTarget {
  id: string
  format: SocialFormat
  status: SocialPostStatus
  permalink: string | null
  error: string | null
  attempts: number
  publishedAt: string | null
  profile: Pick<SocialProfile, 'id' | 'platform' | 'name' | 'username' | 'photoUrl' | 'active'>
}

/** Publicação agendada (ou já publicada) de um vídeo aprovado. */
export interface ScheduledPost {
  id: string
  caption: string
  scheduledAt: string
  /** Agregado dos destinos (`parcial` = uns saíram, outros falharam). */
  status: SocialPostStatus
  createdAt: string | null
  video: { id: string; title: string; posterUrl: string | null; projectId: string | null }
  client: { id: string; name: string } | null
  createdBy: { id: string; name: string } | null
  targets: ScheduledPostTarget[]
}

/** Conexão da AGÊNCIA com a Meta (Instagram + Facebook). */
export interface MetaStatus {
  /** false = o servidor ainda não tem o App da Meta configurado. */
  configured: boolean
  connected: boolean
  facebookUserName: string | null
  profiles: SocialProfile[]
}

/** Arquivo ou pasta do Google Drive da conta conectada. */
export interface GoogleDriveItem {
  id: string
  name: string
  mimeType: string
  isFolder: boolean
  iconLink: string | null
  webViewLink: string | null
  /** Tamanho em bytes (o Drive não informa para pastas e Docs nativos). */
  sizeBytes: number | null
}

/** Importação de um arquivo do Drive para aprovação (backend: Drive → R2 em segundo plano). */
export type DriveImportStatus = 'na_fila' | 'importando' | 'concluido' | 'erro'

export interface DriveImport {
  importId: string
  status: DriveImportStatus
  /** 0..100 */
  progress: number
  videoId: string | null
  error: string | null
}

/** Pasta/arquivo do Drive vinculado a um projeto (só a referência, nada é copiado). */
export interface ProjectDriveItem {
  /** id do vínculo no Check (usado para desvincular). */
  id: string
  /** id do arquivo/pasta no Google Drive. */
  googleFileId: string
  name: string
  mimeType: string
  isFolder: boolean
  webViewLink: string | null
  linkedAt: string | null
  linkedByName: string | null
}

/** Tipo de linha dentro de uma nota do CheckDay: item de checklist ou tópico de lista. */
export type CheckDayItemKind = 'check' | 'bullet'

export interface CheckDayItem {
  id: string
  text: string
  checked: boolean
  kind: CheckDayItemKind
}

/**
 * Nota/checklist do CheckDay (GET /checkday/notes). É da CONTA, não do
 * navegador: owner e editores da agência veem as mesmas notas, e é isso que
 * faz o que foi escrito no notebook aparecer no celular.
 */
export interface CheckDayNote {
  id: string
  title: string
  body: string
  items: CheckDayItem[]
  imageUrl: string | null
  updatedAt: string | null
}
