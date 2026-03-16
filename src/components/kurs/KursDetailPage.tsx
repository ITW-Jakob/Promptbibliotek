import { useState } from 'react'
import { ArrowLeft, Pencil, Trash2, Clock, User, Calendar } from 'lucide-react'
import { usePromptStore } from '../../store/usePromptStore'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { TagChip } from '../tags/TagChip'
import { KursDelList } from './KursDelList'
import { KursForm } from './KursForm'

function formatDate(dato: string): string {
  const d = new Date(dato + 'T00:00:00')
  return isNaN(d.getTime())
    ? dato
    : d.toLocaleDateString('nb-NO', { day: 'numeric', month: 'long', year: 'numeric' })
}

export function KursDetailPage() {
  const selectedKursId = usePromptStore(s => s.selectedKursId)
  const selectKurs = usePromptStore(s => s.selectKurs)
  const editMode = usePromptStore(s => s.editMode)
  const deleteKurs = usePromptStore(s => s.deleteKurs)
  const tags = usePromptStore(s => s.data.tags)
  const kurs = usePromptStore(s => s.data.kurser.find(k => k.id === selectedKursId))

  const [confirmDelete, setConfirmDelete] = useState(false)
  const [editing, setEditing] = useState(false)

  // Guard: if kurs was deleted or doesn't exist
  if (!kurs) {
    selectKurs(null)
    return null
  }

  const kursTags = tags.filter(t => kurs.tags.includes(t.id))

  return (
    <>
      <div className="space-y-4">
        {/* Back button + header */}
        <div className="flex items-start gap-3">
          <button
            onClick={() => selectKurs(null)}
            className="mt-1 p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors shrink-0"
            title="Tilbake til oversikt"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-xl font-bold text-gray-900">{kurs.name}</h2>
              {editMode && (
                <div className="flex gap-1 shrink-0">
                  <button
                    onClick={() => setEditing(true)}
                    className="p-1.5 rounded hover:bg-gray-100 text-gray-500 hover:text-blue-600 transition-colors"
                    title="Rediger"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    onClick={() => setConfirmDelete(true)}
                    className="p-1.5 rounded hover:bg-gray-100 text-gray-500 hover:text-red-600 transition-colors"
                    title="Slett"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              )}
            </div>

            {kurs.description && (
              <p className="text-sm text-gray-500 mt-1">{kurs.description}</p>
            )}

            <div className="flex flex-wrap items-center gap-2 mt-2">
              {kursTags.map(tag => (
                <TagChip key={tag.id} name={tag.name} color={tag.color} />
              ))}
              {kurs.isKundekurs && (
                <span className="px-2 py-0.5 text-xs font-medium bg-amber-100 text-amber-800 rounded-full">
                  Kundekurs
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-3 text-xs text-gray-500 mt-2">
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
          </div>
        </div>

        {/* Deler */}
        <div className="border-t border-gray-200 pt-4">
          <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wider mb-3">
            Deler ({kurs.delIds.length})
          </h3>
          <KursDelList kursId={kurs.id} delIds={kurs.delIds} />
        </div>
      </div>

      {editing && (
        <KursForm kurs={kurs} onClose={() => setEditing(false)} />
      )}

      <ConfirmDialog
        isOpen={confirmDelete}
        title="Slett kurs"
        message={`Er du sikker på at du vil slette "${kurs.name}"? Delene i kurset blir ikke slettet.`}
        onConfirm={() => { deleteKurs(kurs.id); setConfirmDelete(false) }}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  )
}
