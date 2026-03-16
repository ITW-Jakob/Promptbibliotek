import { Clock, User, Calendar, Layers } from 'lucide-react'
import { usePromptStore } from '../../store/usePromptStore'
import { TagChip } from '../tags/TagChip'
import type { Kurs } from '../../types'

interface KursGridCardProps {
  kurs: Kurs
}

function formatDate(dato: string): string {
  const d = new Date(dato + 'T00:00:00')
  return isNaN(d.getTime())
    ? dato
    : d.toLocaleDateString('nb-NO', { day: 'numeric', month: 'long', year: 'numeric' })
}

export function KursGridCard({ kurs }: KursGridCardProps) {
  const selectKurs = usePromptStore(s => s.selectKurs)
  const tags = usePromptStore(s => s.data.tags)
  const kursTags = tags.filter(t => kurs.tags.includes(t.id))

  return (
    <button
      onClick={() => selectKurs(kurs.id)}
      className="text-left w-full p-4 rounded-xl border border-gray-200 bg-white hover:border-blue-300 hover:shadow-md transition-all duration-200 flex flex-col gap-2"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-gray-900 leading-tight">{kurs.name}</h3>
        {kurs.isKundekurs && (
          <span className="shrink-0 px-2 py-0.5 text-xs font-medium bg-amber-100 text-amber-800 rounded-full">
            Kundekurs
          </span>
        )}
      </div>

      {kurs.description && (
        <p className="text-sm text-gray-500 line-clamp-2">{kurs.description}</p>
      )}

      {kursTags.length > 0 && (
        <div className="flex gap-1 flex-wrap">
          {kursTags.map(tag => (
            <TagChip key={tag.id} name={tag.name} color={tag.color} />
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-3 text-xs text-gray-400 mt-auto pt-1">
        {kurs.delIds.length > 0 && (
          <span className="flex items-center gap-1">
            <Layers size={12} />
            {kurs.delIds.length} {kurs.delIds.length === 1 ? 'del' : 'deler'}
          </span>
        )}
        {kurs.varighet && (
          <span className="flex items-center gap-1">
            <Clock size={12} /> {kurs.varighet}
          </span>
        )}
        {kurs.isKundekurs && kurs.kundenavn && (
          <span className="flex items-center gap-1">
            <User size={12} /> {kurs.kundenavn}
          </span>
        )}
        {kurs.isKundekurs && kurs.dato && (
          <span className="flex items-center gap-1">
            <Calendar size={12} /> {formatDate(kurs.dato)}
          </span>
        )}
      </div>
    </button>
  )
}
