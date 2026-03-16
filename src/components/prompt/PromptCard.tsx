import { useState } from 'react'
import { Pencil, Trash2, Copy, Check } from 'lucide-react'
import { usePromptStore } from '../../store/usePromptStore'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import type { Prompt } from '../../types'

interface PromptCardProps {
  prompt: Prompt
  delId: string
  copiedId: string | null
  onCopy: (text: string, id: string) => void
  onEdit: (prompt: Prompt) => void
  readOnly?: boolean
  onDelete?: () => void
}

export function PromptCard({ prompt, delId, copiedId, onCopy, onEdit, readOnly, onDelete }: PromptCardProps) {
  const editMode = usePromptStore(s => s.editMode)
  const deletePrompt = usePromptStore(s => s.deletePrompt)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const isCopied = copiedId === prompt.id
  const canEdit = editMode && !readOnly

  return (
    <>
      <div
        onClick={() => !canEdit && onCopy(prompt.text, prompt.id)}
        className={`group relative p-3 rounded-lg border transition-all duration-200 ${
          canEdit
            ? 'border-gray-200 bg-white'
            : 'border-gray-200 bg-white cursor-pointer hover:border-blue-300 hover:bg-blue-50 active:bg-blue-100'
        } ${isCopied ? 'border-green-400 bg-green-50' : ''}`}
      >
        <div className="flex items-start gap-2">
          <p className="text-sm text-gray-800 whitespace-pre-wrap flex-1 select-text">{prompt.text}</p>
          {!canEdit && (
            <span className={`shrink-0 mt-0.5 transition-opacity ${isCopied ? 'opacity-100' : 'opacity-0 group-hover:opacity-60'}`}>
              {isCopied ? <Check size={16} className="text-green-600" /> : <Copy size={16} className="text-gray-400" />}
            </span>
          )}
        </div>
        {canEdit && (
          <div className="flex gap-1 mt-2 pt-2 border-t border-gray-100">
            <button
              onClick={() => onEdit(prompt)}
              className="p-1.5 rounded hover:bg-gray-100 text-gray-500 hover:text-blue-600 transition-colors"
              title="Rediger"
            >
              <Pencil size={14} />
            </button>
            <button
              onClick={() => setConfirmDelete(true)}
              className="p-1.5 rounded hover:bg-gray-100 text-gray-500 hover:text-red-600 transition-colors"
              title="Slett"
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={confirmDelete}
        title="Slett prompt"
        message="Er du sikker på at du vil slette denne prompten?"
        onConfirm={() => {
          if (onDelete) {
            onDelete()
          } else {
            deletePrompt(delId, prompt.id)
          }
          setConfirmDelete(false)
        }}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  )
}
