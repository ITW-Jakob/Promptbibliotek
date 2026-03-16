import { useState } from 'react'
import { Plus } from 'lucide-react'
import { usePromptStore } from '../../store/usePromptStore'
import { DelCard } from './DelCard'
import { DelForm } from './DelForm'
import type { Del } from '../../types'

interface DelListProps {
  deler: Del[]
}

export function DelList({ deler }: DelListProps) {
  const editMode = usePromptStore(s => s.editMode)
  const [adding, setAdding] = useState(false)

  return (
    <div className="space-y-3">
      {[...deler]
        .sort((a, b) => a.order - b.order)
        .map(del => (
          <DelCard key={del.id} del={del} />
        ))}

      {editMode && (
        <button
          onClick={() => setAdding(true)}
          className="flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-lg border-2 border-dashed border-blue-200 transition-colors w-full justify-center"
        >
          <Plus size={18} />
          Legg til del
        </button>
      )}

      {adding && <DelForm onClose={() => setAdding(false)} />}
    </div>
  )
}
