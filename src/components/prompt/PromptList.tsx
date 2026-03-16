import { useState } from 'react'
import { Plus } from 'lucide-react'
import { usePromptStore } from '../../store/usePromptStore'
import { useClipboard } from '../../hooks/useClipboard'
import { PromptCard } from './PromptCard'
import { PromptModal } from './PromptModal'
import type { Prompt } from '../../types'

interface PromptListProps {
  prompts: Prompt[]
  delId: string
  readOnly?: boolean
}

export function PromptList({ prompts, delId, readOnly }: PromptListProps) {
  const editMode = usePromptStore(s => s.editMode)
  const addPrompt = usePromptStore(s => s.addPrompt)
  const updatePrompt = usePromptStore(s => s.updatePrompt)
  const { copiedId, copy } = useClipboard()

  const [addOpen, setAddOpen] = useState(false)
  const [editingPrompt, setEditingPrompt] = useState<Prompt | null>(null)

  return (
    <div className="space-y-2">
      {[...prompts]
        .sort((a, b) => a.order - b.order)
        .map(prompt => (
          <PromptCard
            key={prompt.id}
            prompt={prompt}
            delId={delId}
            copiedId={copiedId}
            onCopy={copy}
            onEdit={setEditingPrompt}
            readOnly={readOnly}
          />
        ))}

      {editMode && !readOnly && (
        <button
          onClick={() => setAddOpen(true)}
          className="flex items-center gap-1.5 px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors w-full"
        >
          <Plus size={16} />
          Legg til prompt
        </button>
      )}

      <PromptModal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        onSave={(text) => addPrompt(delId, text)}
        title="Ny prompt"
      />

      {editingPrompt && !readOnly && (
        <PromptModal
          isOpen={!!editingPrompt}
          onClose={() => setEditingPrompt(null)}
          onSave={(text) => {
            updatePrompt(delId, editingPrompt.id, text)
            setEditingPrompt(null)
          }}
          initialText={editingPrompt.text}
          title="Rediger prompt"
        />
      )}
    </div>
  )
}
