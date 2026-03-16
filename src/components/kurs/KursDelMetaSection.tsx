import { useState } from 'react'
import { Plus, StickyNote } from 'lucide-react'
import { usePromptStore } from '../../store/usePromptStore'
import { useClipboard } from '../../hooks/useClipboard'
import { PromptCard } from '../prompt/PromptCard'
import { PromptModal } from '../prompt/PromptModal'
import type { KursPrompt } from '../../types'

interface KursDelMetaSectionProps {
  kursId: string
  delId: string
}

export function KursDelMetaSection({ kursId, delId }: KursDelMetaSectionProps) {
  const editMode = usePromptStore(s => s.editMode)
  const kurs = usePromptStore(s => s.data.kurser.find(k => k.id === kursId))
  const setKursNotat = usePromptStore(s => s.setKursNotat)
  const addKursPrompt = usePromptStore(s => s.addKursPrompt)
  const updateKursPrompt = usePromptStore(s => s.updateKursPrompt)
  const deleteKursPrompt = usePromptStore(s => s.deleteKursPrompt)

  const { copiedId, copy } = useClipboard()

  const [addPromptOpen, setAddPromptOpen] = useState(false)
  const [editingPrompt, setEditingPrompt] = useState<KursPrompt | null>(null)

  const meta = kurs?.kursNotater?.[delId]
  const notat = meta?.notat ?? ''
  const kursPrompts = meta?.prompts ?? []
  const sortedPrompts = [...kursPrompts].sort((a, b) => a.order - b.order)

  // Don't render anything if there's nothing to show and we're not in edit mode
  const hasContent = notat || kursPrompts.length > 0
  if (!hasContent && !editMode) return null

  return (
    <div className="mt-3 border border-dashed border-blue-300 rounded-lg bg-blue-50/30 p-3 space-y-3">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-600 uppercase tracking-wider">
        <StickyNote size={12} />
        Kurs-spesifikt
      </div>

      {/* Notat */}
      {editMode ? (
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Notat</label>
          <textarea
            value={notat}
            onChange={e => setKursNotat(kursId, delId, e.target.value)}
            placeholder="Legg til et notat for denne delen i dette kurset..."
            rows={2}
            className="w-full p-2 text-sm border border-gray-300 rounded-lg resize-y focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          />
        </div>
      ) : notat ? (
        <div>
          <p className="text-xs font-medium text-gray-500 mb-1">Notat</p>
          <p className="text-sm text-gray-700 whitespace-pre-wrap">{notat}</p>
        </div>
      ) : null}

      {/* Kurs-spesifikke prompts */}
      {(sortedPrompts.length > 0 || editMode) && (
        <div>
          {sortedPrompts.length > 0 && (
            <>
              <p className="text-xs font-medium text-gray-500 mb-1.5">Kurs-prompts</p>
              <div className="space-y-2">
                {sortedPrompts.map(prompt => (
                  <PromptCard
                    key={prompt.id}
                    prompt={prompt}
                    delId={delId}
                    copiedId={copiedId}
                    onCopy={copy}
                    onEdit={() => setEditingPrompt(prompt)}
                    onDelete={() => deleteKursPrompt(kursId, delId, prompt.id)}
                  />
                ))}
              </div>
            </>
          )}

          {editMode && (
            <button
              onClick={() => setAddPromptOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 text-sm text-blue-600 hover:bg-blue-100 rounded-lg transition-colors w-full mt-2"
            >
              <Plus size={14} />
              Legg til kurs-prompt
            </button>
          )}
        </div>
      )}

      <PromptModal
        isOpen={addPromptOpen}
        onClose={() => setAddPromptOpen(false)}
        onSave={(text) => addKursPrompt(kursId, delId, text)}
        title="Ny kurs-prompt"
      />

      {editingPrompt && (
        <PromptModal
          isOpen={!!editingPrompt}
          onClose={() => setEditingPrompt(null)}
          onSave={(text) => {
            updateKursPrompt(kursId, delId, editingPrompt.id, text)
            setEditingPrompt(null)
          }}
          initialText={editingPrompt.text}
          title="Rediger kurs-prompt"
        />
      )}
    </div>
  )
}
