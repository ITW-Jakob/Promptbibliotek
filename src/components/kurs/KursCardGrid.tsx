import { useState } from 'react'
import { Plus } from 'lucide-react'
import { usePromptStore } from '../../store/usePromptStore'
import { useFilteredKurser } from '../../hooks/useFilteredData'
import { KursGridCard } from './KursGridCard'
import { KursForm } from './KursForm'

export function KursCardGrid() {
  const editMode = usePromptStore(s => s.editMode)
  const kurser = useFilteredKurser()
  const [adding, setAdding] = useState(false)

  if (kurser.length === 0 && !editMode) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Ingen kurs funnet.</p>
      </div>
    )
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...kurser]
          .sort((a, b) => a.order - b.order)
          .map(kurs => (
            <KursGridCard key={kurs.id} kurs={kurs} />
          ))}

        {editMode && (
          <button
            onClick={() => setAdding(true)}
            className="flex items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed border-blue-200 text-blue-600 hover:bg-blue-50 hover:border-blue-300 transition-colors min-h-[100px]"
          >
            <Plus size={20} />
            <span className="text-sm font-medium">Nytt kurs</span>
          </button>
        )}
      </div>

      {adding && <KursForm onClose={() => setAdding(false)} />}
    </>
  )
}
