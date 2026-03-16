import { useState } from 'react'
import { Modal } from '../ui/Modal'
import { usePromptStore } from '../../store/usePromptStore'
import type { Del } from '../../types'

interface DelFormProps {
  del?: Del
  onClose: () => void
}

export function DelForm({ del, onClose }: DelFormProps) {
  const tags = usePromptStore(s => s.data.tags)
  const addDel = usePromptStore(s => s.addDel)
  const updateDel = usePromptStore(s => s.updateDel)

  const [name, setName] = useState(del?.name ?? '')
  const [selectedTags, setSelectedTags] = useState<string[]>(del?.tags ?? [])

  const handleSave = () => {
    if (!name.trim()) return
    if (del) {
      updateDel(del.id, { name: name.trim(), tags: selectedTags })
    } else {
      addDel(name.trim(), selectedTags)
    }
    onClose()
  }

  const toggleTag = (tagId: string) => {
    setSelectedTags(prev =>
      prev.includes(tagId) ? prev.filter(t => t !== tagId) : [...prev, tagId]
    )
  }

  return (
    <Modal title={del ? 'Rediger del' : 'Ny del'} isOpen={true} onClose={onClose}>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Navn på del</label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            className="w-full p-3 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="F.eks. Introduksjon til Copilot..."
            autoFocus
          />
        </div>

        {tags.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tagger</label>
            <div className="flex flex-wrap gap-2">
              {tags.map(tag => (
                <button
                  key={tag.id}
                  onClick={() => toggleTag(tag.id)}
                  className={`px-3 py-1 text-sm rounded-full border transition-colors ${
                    selectedTags.includes(tag.id)
                      ? 'border-current font-medium'
                      : 'border-gray-300 text-gray-500 hover:border-gray-400'
                  }`}
                  style={selectedTags.includes(tag.id) ? { color: tag.color, borderColor: tag.color, backgroundColor: `${tag.color}18` } : {}}
                >
                  {tag.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-end gap-3 mt-6">
        <button
          onClick={onClose}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
        >
          Avbryt
        </button>
        <button
          onClick={handleSave}
          disabled={!name.trim()}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Lagre
        </button>
      </div>
    </Modal>
  )
}
