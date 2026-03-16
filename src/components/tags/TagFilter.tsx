import { usePromptStore } from '../../store/usePromptStore'
import { TagChip } from './TagChip'

export function TagFilter() {
  const tags = usePromptStore(s => s.data.tags)
  const selectedTagIds = usePromptStore(s => s.selectedTagIds)
  const toggleTagFilter = usePromptStore(s => s.toggleTagFilter)
  const clearFilters = usePromptStore(s => s.clearFilters)
  const filterKundekurs = usePromptStore(s => s.filterKundekurs)
  const setFilterKundekurs = usePromptStore(s => s.setFilterKundekurs)

  const hasActiveFilters = selectedTagIds.length > 0 || filterKundekurs

  return (
    <div className="space-y-4">
      {tags.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wider">Tagger</h3>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="text-xs text-blue-600 hover:text-blue-800"
              >
                Nullstill
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {tags.map(tag => (
              <TagChip
                key={tag.id}
                name={tag.name}
                color={tag.color}
                selected={selectedTagIds.includes(tag.id)}
                onClick={() => toggleTagFilter(tag.id)}
                size="md"
              />
            ))}
          </div>
        </div>
      )}

      <div className="pt-3 border-t border-gray-200">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={filterKundekurs}
            onChange={e => setFilterKundekurs(e.target.checked)}
            className="w-4 h-4 rounded border-gray-300 text-amber-600 focus:ring-amber-500"
          />
          <span className="text-sm text-gray-700">Vis kun kundekurs</span>
        </label>
      </div>
    </div>
  )
}
