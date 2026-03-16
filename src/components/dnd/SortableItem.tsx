import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical } from 'lucide-react'
import type { ReactNode } from 'react'

interface SortableItemProps {
  id: string
  children: ReactNode
  showHandle?: boolean
}

export function SortableItem({ id, children, showHandle = true }: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div ref={setNodeRef} style={style} className="flex items-stretch gap-0">
      {showHandle && (
        <button
          {...attributes}
          {...listeners}
          className="flex items-center px-1 text-gray-300 hover:text-gray-500 cursor-grab active:cursor-grabbing shrink-0 touch-none"
          tabIndex={-1}
        >
          <GripVertical size={16} />
        </button>
      )}
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  )
}
