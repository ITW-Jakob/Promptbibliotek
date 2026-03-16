import { usePromptStore } from '../../store/usePromptStore'
import { KursCardGrid } from './KursCardGrid'
import { KursDetailPage } from './KursDetailPage'

export function KurserView() {
  const selectedKursId = usePromptStore(s => s.selectedKursId)

  if (selectedKursId) {
    return <KursDetailPage />
  }

  return <KursCardGrid />
}
