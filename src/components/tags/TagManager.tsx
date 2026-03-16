import { useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { Modal } from '../ui/Modal'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { usePromptStore } from '../../store/usePromptStore'
import type { Tag } from '../../types'

const PRESET_COLORS = [
  '#3B82F6', '#10B981', '#8B5CF6', '#F59E0B',
  '#EF4444', '#EC4899', '#06B6D4', '#6B7280',
]

export function TagManager({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const tags = usePromptStore(s => s.data.tags)
  const addTag = usePromptStore(s => s.addTag)
  const updateTag = usePromptStore(s => s.updateTag)
  const deleteTag = usePromptStore(s => s.deleteTag)

  const [editingTag, setEditingTag] = useState<Tag | null>(null)
  const [newName, setNewName] = useState('')
  const [newColor, setNewColor] = useState(PRESET_COLORS[0])
  const [deletingTag, setDeletingTag] = useState<Tag | null>(null)

  const handleAdd = () => {
    if (!newName.trim()) return
    addTag(newName.trim(), newColor)
    setNewName('')
    setNewColor(PRESET_COLORS[0])
  }

  const handleUpdate = () => {
    if (!editingTag || !newName.trim()) return
    updateTag(editingTag.id, { name: newName.trim(), color: newColor })
    setEditingTag(null)
    setNewName('')
  }

  const startEdit = (tag: Tag) => {
    setEditingTag(tag)
    setNewName(tag.name)
    setNewColor(tag.color ?? PRESET_COLORS[0])
  }

  const cancelEdit = () => {
    setEditingTag(null)
    setNewName('')
    setNewColor(PRESET_COLORS[0])
  }

  return (
    <>
      <Modal title="Administrer tagger" isOpen={isOpen} onClose={onClose}>
        <div className="space-y-4">
          {/* Add / Edit form */}
          <div className="space-y-3 p-3 bg-gray-50 rounded-lg">
            <input
              type="text"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              placeholder="Tagnavn..."
              className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              onKeyDown={e => { if (e.key === 'Enter') editingTag ? handleUpdate() : handleAdd() }}
            />
            <div className="flex gap-1.5">
              {PRESET_COLORS.map(color => (
                <button
                  key={color}
                  onClick={() => setNewColor(color)}
                  className={`w-7 h-7 rounded-full border-2 transition-all ${
                    newColor === color ? 'border-gray-800 scale-110' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
            <div className="flex gap-2">
              {editingTag ? (
                <>
                  <button
                    onClick={handleUpdate}
                    disabled={!newName.trim()}
                    className="px-3 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-40 transition-colors"
                  >
                    Oppdater
                  </button>
                  <button onClick={cancelEdit} className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800">
                    Avbryt
                  </button>
                </>
              ) : (
                <button
                  onClick={handleAdd}
                  disabled={!newName.trim()}
                  className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-40 transition-colors"
                >
                  <Plus size={14} />
                  Legg til
                </button>
              )}
            </div>
          </div>

          {/* Tag list */}
          {tags.length > 0 ? (
            <ul className="divide-y divide-gray-100">
              {tags.map(tag => (
                <li key={tag.id} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: tag.color ?? '#6B7280' }}
                    />
                    <span className="text-sm">{tag.name}</span>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => startEdit(tag)}
                      className="p-1.5 rounded hover:bg-gray-100 text-gray-400 hover:text-blue-600 transition-colors"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => setDeletingTag(tag)}
                      className="p-1.5 rounded hover:bg-gray-100 text-gray-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-500 text-center py-4">Ingen tagger opprettet ennå</p>
          )}
        </div>
      </Modal>

      {deletingTag && (
        <ConfirmDialog
          isOpen={true}
          title="Slett tag"
          message={`Er du sikker på at du vil slette taggen "${deletingTag.name}"? Den fjernes fra alle deler og kurs.`}
          onConfirm={() => { deleteTag(deletingTag.id); setDeletingTag(null) }}
          onCancel={() => setDeletingTag(null)}
        />
      )}
    </>
  )
}
