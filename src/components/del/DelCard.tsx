import { useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { usePromptStore } from '../../store/usePromptStore'
import { Accordion } from '../ui/Accordion'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { TagChip } from '../tags/TagChip'
import { PromptList } from '../prompt/PromptList'
import { ResourceList } from './ResourceList'
import { DelForm } from './DelForm'
import type { Del } from '../../types'

interface DelCardProps {
  del: Del
}

export function DelCard({ del }: DelCardProps) {
  const editMode = usePromptStore(s => s.editMode)
  const expandedIds = usePromptStore(s => s.expandedIds)
  const toggleExpanded = usePromptStore(s => s.toggleExpanded)
  const deleteDel = usePromptStore(s => s.deleteDel)
  const tags = usePromptStore(s => s.data.tags)

  const [confirmDelete, setConfirmDelete] = useState(false)
  const [editing, setEditing] = useState(false)

  const isOpen = expandedIds.includes(del.id)
  const delTags = tags.filter(t => del.tags.includes(t.id))

  return (
    <>
      <Accordion
        title={del.name}
        isOpen={isOpen}
        onToggle={() => toggleExpanded(del.id)}
        level={1}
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
          <>
            <button
              onClick={() => setEditing(true)}
              className="p-1.5 rounded hover:bg-gray-100 text-gray-500 hover:text-blue-600 transition-colors"
              title="Rediger"
            >
              <Pencil size={14} />
            </button>
            <button
              onClick={() => setConfirmDelete(true)}
              className="p-1.5 rounded hover:bg-gray-100 text-gray-500 hover:text-red-600 transition-colors"
              title="Slett"
            >
              <Trash2 size={14} />
            </button>
          </>
        ) : undefined}
      >
        <ResourceList resources={del.resources} delId={del.id} />
        <PromptList prompts={del.prompts} delId={del.id} />
      </Accordion>

      {editing && (
        <DelForm del={del} onClose={() => setEditing(false)} />
      )}

      <ConfirmDialog
        isOpen={confirmDelete}
        title="Slett del"
        message={`Er du sikker på at du vil slette "${del.name}" og alle prompts i den? Den fjernes også fra alle kurs.`}
        onConfirm={() => { deleteDel(del.id); setConfirmDelete(false) }}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  )
}
