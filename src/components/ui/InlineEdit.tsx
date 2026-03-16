import { useState, useEffect } from 'react'
import { Modal } from './Modal'

interface InlineEditProps {
  value: string
  onSave: (value: string) => void
  onCancel: () => void
  label: string
  multiline?: boolean
}

export function InlineEdit({ value, onSave, onCancel, label, multiline }: InlineEditProps) {
  const [text, setText] = useState(value)

  useEffect(() => {
    setText(value)
  }, [value])

  const handleSave = () => {
    const trimmed = text.trim()
    if (!trimmed) return
    onSave(trimmed)
  }

  return (
    <Modal title={`Rediger ${label.toLowerCase()}`} isOpen={true} onClose={onCancel}>
      {multiline ? (
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          rows={4}
          className="w-full p-3 text-sm border border-gray-300 rounded-lg resize-y focus:outline-none focus:ring-2 focus:ring-blue-500"
          autoFocus
        />
      ) : (
        <input
          type="text"
          value={text}
          onChange={e => setText(e.target.value)}
          className="w-full p-3 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          autoFocus
          onKeyDown={e => { if (e.key === 'Enter') handleSave() }}
        />
      )}
      <div className="flex justify-end gap-3 mt-4">
        <button
          onClick={onCancel}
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
