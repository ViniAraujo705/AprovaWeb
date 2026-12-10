import { Suspense } from 'react'
import { PublicationsView } from '@/components/publications-view'

// Owner e editor: o editor também agenda os vídeos dos projetos dele.
export default function PublicacoesPage() {
  return (
    // useSearchParams (?criar=<videoId>) exige um limite de Suspense.
    <Suspense fallback={null}>
      <PublicationsView />
    </Suspense>
  )
}
