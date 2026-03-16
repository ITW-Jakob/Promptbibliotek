import { useState } from 'react'
import { Plus, Pencil, Trash2, FileText } from 'lucide-react'
import { usePromptStore } from '../../store/usePromptStore'
import { Modal } from '../ui/Modal'
import type { Resource } from '../../types'

interface ResourceListProps {
  resources: Resource[]
  delId: string
  readOnly?: boolean
}

export function ResourceList({ resources, delId, readOnly }: ResourceListProps) {
  const editMode = usePromptStore(s => s.editMode)
  const canEdit = editMode && !readOnly
  const addResource = usePromptStore(s => s.addResource)
  const updateResource = usePromptStore(s => s.updateResource)
  const deleteResource = usePromptStore(s => s.deleteResource)

  const [addOpen, setAddOpen] = useState(false)
  const [editingResource, setEditingResource] = useState<Resource | null>(null)

  if (resources.length === 0 && !canEdit) return null

  return (
    <div className="mb-3">
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1.5">Ressurser</p>
      <div className="space-y-1">
        {resources.map(r => (
          <div key={r.id} className="flex items-start gap-2 text-sm text-gray-700 group">
            <FileText size={14} className="shrink-0 mt-0.5 text-gray-400" />
            <div className="flex-1 min-w-0">
              <span className="font-medium">{r.name}</span>
              {r.description && <span className="text-gray-500"> — {r.description}</span>}
            </div>
            {canEdit && (
              <div className="flex gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => setEditingResource(r)}
                  className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-blue-600 transition-colors"
                >
                  <Pencil size={12} />
                </button>
                <button
                  onClick={() => deleteResource(delId, r.id)}
                  className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-red-600 transition-colors"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            )}
          </div>
        ))}

        {canEdit && (
          <button
            onClick={() => setAddOpen(true)}
            className="flex items-center gap-1 px-2 py-1 text-xs text-blue-600 hover:bg-blue-50 rounded transition-colors"
          >
            <Plus size={12} />
            Legg til ressurs
          </button>
        )}
      </div>

      {addOpen && (
        <ResourceFormModal
          onSave={(name, description) => { addResource(delId, name, description); setAddOpen(false) }}
          onClose={() => setAddOpen(false)}
        />
      )}

      {editingResource && (
        <ResourceFormModal
          resource={editingResource}
          onSave={(name, description) => {
            updateResource(delId, editingResource.id, { name, description: description || undefined })
            setEditingResource(null)
          }}
          onClose={() => setEditingResource(null)}
        />
      )}
    </div>
  )
}

function ResourceFormModal({
  resource,
  onSave,
  onClose,
}: {
  resource?: Resource
  onSave: (name: string, description?: string) => void
  onClose: () => void
}) {
  const [name, setName] = useState(resource?.name ?? '')
  const [description, setDescription] = useState(resource?.description ?? '')

  return (
    <Modal title={resource ? 'Rediger ressurs' : 'Ny ressurs'} isOpen={true} onClose={onClose}>
      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Navn</label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            className="w-full p-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="F.eks. Excel-ark, Word-mal..."
            autoFocus
            onKeyDown={e => { if (e.key === 'Enter' && name.trim()) onSave(name.trim(), description.trim() || undefined) }}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Beskrivelse (valgfri)</label>
          <input
            type="text"
            value={description}
            onChange={e => setDescription(e.target.value)}
            className="w-full p-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Kort beskrivelse..."
          />
        </div>
      </div>
      <div className="flex justify-end gap-3 mt-4">
        <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
          Avbryt
        </button>
        <button
          onClick={() => onSave(name.trim(), description.trim() || undefined)}
          disabled={!name.trim()}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Lagre
        </button>
      </div>
    </Modal>
  )
}
