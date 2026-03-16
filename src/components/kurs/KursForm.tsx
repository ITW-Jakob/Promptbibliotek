import { useState } from 'react'
import { Modal } from '../ui/Modal'
import { usePromptStore } from '../../store/usePromptStore'
import type { Kurs } from '../../types'

interface KursFormProps {
  kurs?: Kurs
  onClose: () => void
}

export function KursForm({ kurs, onClose }: KursFormProps) {
  const tags = usePromptStore(s => s.data.tags)
  const addKurs = usePromptStore(s => s.addKurs)
  const updateKurs = usePromptStore(s => s.updateKurs)

  const [name, setName] = useState(kurs?.name ?? '')
  const [description, setDescription] = useState(kurs?.description ?? '')
  const [selectedTags, setSelectedTags] = useState<string[]>(kurs?.tags ?? [])
  const [varighet, setVarighet] = useState(kurs?.varighet ?? '')
  const [isKundekurs, setIsKundekurs] = useState(kurs?.isKundekurs ?? false)
  const [kundenavn, setKundenavn] = useState(kurs?.kundenavn ?? '')
  const [dato, setDato] = useState(kurs?.dato ?? '')

  const handleSave = () => {
    if (!name.trim()) return
    if (kurs) {
      updateKurs(kurs.id, {
        name: name.trim(),
        description: description.trim() || undefined,
        tags: selectedTags,
        varighet: varighet.trim() || undefined,
        isKundekurs,
        kundenavn: isKundekurs ? kundenavn.trim() || undefined : undefined,
        dato: isKundekurs ? dato.trim() || undefined : undefined,
      })
    } else {
      addKurs(name.trim(), {
        description: description.trim() || undefined,
        tags: selectedTags,
        varighet: varighet.trim() || undefined,
        isKundekurs,
        kundenavn: isKundekurs ? kundenavn.trim() || undefined : undefined,
        dato: isKundekurs ? dato.trim() || undefined : undefined,
      })
    }
    onClose()
  }

  const toggleTag = (tagId: string) => {
    setSelectedTags(prev =>
      prev.includes(tagId) ? prev.filter(t => t !== tagId) : [...prev, tagId]
    )
  }

  return (
    <Modal title={kurs ? 'Rediger kurs' : 'Nytt kurs'} isOpen={true} onClose={onClose}>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Kursnavn</label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            className="w-full p-3 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            autoFocus
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Beskrivelse (valgfri)</label>
          <input
            type="text"
            value={description}
            onChange={e => setDescription(e.target.value)}
            className="w-full p-3 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Varighet (valgfri)</label>
          <input
            type="text"
            value={varighet}
            onChange={e => setVarighet(e.target.value)}
            placeholder="F.eks. 2 timer, Hel dag..."
            className="w-full p-3 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Kundekurs */}
        <div className="space-y-3">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isKundekurs}
              onChange={e => setIsKundekurs(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">Kundekurs</span>
          </label>

          {isKundekurs && (
            <div className="space-y-3 pl-6 border-l-2 border-blue-100">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kundenavn</label>
                <input
                  type="text"
                  value={kundenavn}
                  onChange={e => setKundenavn(e.target.value)}
                  placeholder="Firmanavn..."
                  className="w-full p-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Dato</label>
                <input
                  type="date"
                  value={dato}
                  onChange={e => setDato(e.target.value)}
                  className="w-full p-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          )}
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
