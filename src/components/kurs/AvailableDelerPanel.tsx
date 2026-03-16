import { useState } from 'react'
import { Plus, Search, X } from 'lucide-react'
import { usePromptStore } from '../../store/usePromptStore'
import { TagChip } from '../tags/TagChip'

interface AvailableDelerPanelProps {
  kursId: string
  excludeDelIds: string[]
  onClose: () => void
}

export function AvailableDelerPanel({ kursId, excludeDelIds, onClose }: AvailableDelerPanelProps) {
  const deler = usePromptStore(s => s.data.deler)
  const tags = usePromptStore(s => s.data.tags)
  const addDelToKurs = usePromptStore(s => s.addDelToKurs)

  const [search, setSearch] = useState('')
  const [filterTagIds, setFilterTagIds] = useState<string[]>([])

  const available = deler
    .filter(d => !excludeDelIds.includes(d.id))
    .filter(d => {
      if (search.trim()) {
        const q = search.toLowerCase()
        if (!d.name.toLowerCase().includes(q)) return false
      }
      if (filterTagIds.length > 0) {
        if (!d.tags.some(t => filterTagIds.includes(t))) return false
      }
      return true
    })
    .sort((a, b) => a.order - b.order)

  const toggleTag = (tagId: string) => {
    setFilterTagIds(prev =>
      prev.includes(tagId) ? prev.filter(t => t !== tagId) : [...prev, tagId]
    )
  }

  return (
    <div className="border border-blue-200 rounded-lg bg-blue-50/50 p-3 space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold text-gray-700">Legg til del</h4>
        <button
          onClick={onClose}
          className="p-1 rounded hover:bg-gray-200 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X size={16} />
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Filtrer deler..."
          className="w-full pl-8 pr-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          autoFocus
        />
      </div>

      {/* Tag filter */}
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {tags.map(tag => (
            <TagChip
              key={tag.id}
              name={tag.name}
              color={tag.color}
              selected={filterTagIds.includes(tag.id)}
              onClick={() => toggleTag(tag.id)}
              size="sm"
            />
          ))}
        </div>
      )}

      {/* Available deler */}
      {available.length === 0 ? (
        <p className="text-sm text-gray-400 italic py-2">
          {deler.length === excludeDelIds.length
            ? 'Alle deler er allerede lagt til.'
            : 'Ingen deler matcher filteret.'}
        </p>
      ) : (
        <div className="max-h-48 overflow-y-auto space-y-1">
          {available.map(del => {
            const delTags = tags.filter(t => del.tags.includes(t.id))
            return (
              <button
                key={del.id}
                onClick={() => addDelToKurs(kursId, del.id)}
                className="flex items-center gap-2 w-full px-2.5 py-2 text-sm text-left rounded-lg hover:bg-blue-100 transition-colors group"
              >
                <Plus size={14} className="shrink-0 text-blue-500 group-hover:text-blue-700" />
                <span className="flex-1 min-w-0 truncate">{del.name}</span>
                {delTags.length > 0 && (
                  <div className="flex gap-1 shrink-0">
                    {delTags.map(tag => (
                      <TagChip key={tag.id} name={tag.name} color={tag.color} />
                    ))}
                  </div>
                )}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
