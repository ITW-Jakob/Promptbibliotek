import { useState } from 'react'
import { X, Plus } from 'lucide-react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable'
import { usePromptStore } from '../../store/usePromptStore'
import { Accordion } from '../ui/Accordion'
import { PromptList } from '../prompt/PromptList'
import { ResourceList } from '../del/ResourceList'
import { TagChip } from '../tags/TagChip'
import { SortableItem } from '../dnd/SortableItem'
import { AvailableDelerPanel } from './AvailableDelerPanel'
import { KursDelMetaSection } from './KursDelMetaSection'

interface KursDelListProps {
  kursId: string
  delIds: string[]
}

export function KursDelList({ kursId, delIds }: KursDelListProps) {
  const editMode = usePromptStore(s => s.editMode)
  const deler = usePromptStore(s => s.data.deler)
  const tags = usePromptStore(s => s.data.tags)
  const expandedIds = usePromptStore(s => s.expandedIds)
  const toggleExpanded = usePromptStore(s => s.toggleExpanded)
  const removeDelFromKurs = usePromptStore(s => s.removeDelFromKurs)
  const reorderDelerInKurs = usePromptStore(s => s.reorderDelerInKurs)

  const [showAddPanel, setShowAddPanel] = useState(false)

  const orderedDeler = delIds
    .map(id => deler.find(d => d.id === id))
    .filter(Boolean) as typeof deler

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor)
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const oldIndex = delIds.indexOf(active.id as string)
    const newIndex = delIds.indexOf(over.id as string)
    if (oldIndex === -1 || newIndex === -1) return

    const newIds = arrayMove(delIds, oldIndex, newIndex)
    reorderDelerInKurs(kursId, newIds)
  }

  const renderDelAccordion = (del: typeof orderedDeler[number]) => {
    const isOpen = expandedIds.includes(`kurs-${kursId}-del-${del.id}`)
    const delTags = tags.filter(t => del.tags.includes(t.id))

    return (
      <Accordion
        title={del.name}
        isOpen={isOpen}
        onToggle={() => toggleExpanded(`kurs-${kursId}-del-${del.id}`)}
        level={2}
        badge={
          delTags.length > 0 ? (
            <div className="flex gap-1 flex-wrap">
              {delTags.map(tag => (
                <TagChip key={tag.id} name={tag.name} color={tag.color} />
              ))}
            </div>
          ) : undefined
        }
        actions={editMode ? (
          <button
            onClick={() => removeDelFromKurs(kursId, del.id)}
            className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-red-600 transition-colors"
            title="Fjern fra kurs"
          >
            <X size={14} />
          </button>
        ) : undefined}
      >
        <ResourceList resources={del.resources} delId={del.id} readOnly />
        <PromptList prompts={del.prompts} delId={del.id} readOnly />
        <KursDelMetaSection kursId={kursId} delId={del.id} />
      </Accordion>
    )
  }

  if (orderedDeler.length === 0 && !editMode) {
    return (
      <p className="text-sm text-gray-400 italic py-2">Ingen deler lagt til ennå.</p>
    )
  }

  return (
    <div className="space-y-2">
      {editMode ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={delIds} strategy={verticalListSortingStrategy}>
            {orderedDeler.map(del => (
              <SortableItem key={del.id} id={del.id}>
                {renderDelAccordion(del)}
              </SortableItem>
            ))}
          </SortableContext>
        </DndContext>
      ) : (
        orderedDeler.map(del => (
          <div key={del.id}>{renderDelAccordion(del)}</div>
        ))
      )}

      {editMode && !showAddPanel && (
        <button
          onClick={() => setShowAddPanel(true)}
          className="flex items-center gap-1.5 px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors w-full"
        >
          <Plus size={16} />
          Legg til del
        </button>
      )}

      {editMode && showAddPanel && (
        <AvailableDelerPanel
          kursId={kursId}
          excludeDelIds={delIds}
          onClose={() => setShowAddPanel(false)}
        />
      )}

      {orderedDeler.length === 0 && editMode && !showAddPanel && (
        <p className="text-sm text-gray-400 italic py-2">Ingen deler lagt til ennå. Klikk "Legg til del" for å starte.</p>
      )}
    </div>
  )
}
