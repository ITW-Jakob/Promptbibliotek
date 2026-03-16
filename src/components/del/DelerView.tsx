import { useState } from 'react'
import { Plus } from 'lucide-react'
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable'
import type { DragEndEvent } from '@dnd-kit/core'
import { usePromptStore } from '../../store/usePromptStore'
import { useFilteredDeler } from '../../hooks/useFilteredData'
import { DelCard } from './DelCard'
import { DelForm } from './DelForm'
import { SortableItem } from '../dnd/SortableItem'

export function DelerView() {
  const editMode = usePromptStore(s => s.editMode)
  const reorderDeler = usePromptStore(s => s.reorderDeler)
  const deler = useFilteredDeler()
  const [adding, setAdding] = useState(false)

  const sorted = [...deler].sort((a, b) => a.order - b.order)
  const sortedIds = sorted.map(d => d.id)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor)
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = sortedIds.indexOf(active.id as string)
    const newIndex = sortedIds.indexOf(over.id as string)
    const newIds = arrayMove(sortedIds, oldIndex, newIndex)
    reorderDeler(newIds)
  }

  if (deler.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 mb-4">Ingen deler funnet.</p>
        {editMode && (
          <button
            onClick={() => setAdding(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus size={16} />
            Legg til del
          </button>
        )}
        {adding && <DelForm onClose={() => setAdding(false)} />}
      </div>
    )
  }

  if (editMode) {
    return (
      <div className="space-y-3">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={sortedIds} strategy={verticalListSortingStrategy}>
            {sorted.map(del => (
              <SortableItem key={del.id} id={del.id}>
                <DelCard del={del} />
              </SortableItem>
            ))}
          </SortableContext>
        </DndContext>

        <button
          onClick={() => setAdding(true)}
          className="flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-lg border-2 border-dashed border-blue-200 transition-colors w-full justify-center"
        >
          <Plus size={18} />
          Legg til del
        </button>

        {adding && <DelForm onClose={() => setAdding(false)} />}
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {sorted.map(del => (
        <DelCard key={del.id} del={del} />
      ))}
    </div>
  )
}
