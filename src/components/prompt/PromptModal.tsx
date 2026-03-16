import { useState, useEffect } from 'react'
import { Modal } from '../ui/Modal'

interface PromptModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (text: string) => void
  initialText?: string
  title?: string
}

export function PromptModal({ isOpen, onClose, onSave, initialText = '', title = 'Ny prompt' }: PromptModalProps) {
  const [text, setText] = useState(initialText)

  useEffect(() => {
    setText(initialText)
  }, [initialText, isOpen])

  const handleSave = () => {
    const trimmed = text.trim()
    if (!trimmed) return
    onSave(trimmed)
    onClose()
  }

  return (
    <Modal title={title} isOpen={isOpen} onClose={onClose}>
      <textarea
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="Skriv prompten her..."
        rows={6}
        className="w-full p-3 text-sm border border-gray-300 rounded-lg resize-y focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        autoFocus
      />
      <div className="flex justify-end gap-3 mt-4">
        <button
          onClick={onClose}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
        >
          Avbryt
        </button>
        <button
          onClick={handleSave}
          disabled={!text.trim()}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Lagre
        </button>
      </div>
    </Modal>
  )
}
