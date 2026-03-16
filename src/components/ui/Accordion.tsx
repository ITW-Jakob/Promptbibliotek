import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'

interface AccordionProps {
  title: string
  isOpen: boolean
  onToggle: () => void
  badge?: ReactNode
  actions?: ReactNode
  level?: 1 | 2 | 3
  children: ReactNode
}

const levelStyles = {
  1: 'text-lg font-semibold',
  2: 'text-base font-medium',
  3: 'text-sm font-medium text-gray-700',
}

export function Accordion({ title, isOpen, onToggle, badge, actions, level = 1, children }: AccordionProps) {
  return (
    <div className="border border-gray-200 rounded-lg bg-white">
      <div
        role="button"
        tabIndex={0}
        onClick={onToggle}
        onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onToggle() } }}
        className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors text-left cursor-pointer select-none"
      >
        <div className="flex items-start gap-2 min-w-0 flex-1">
          <ChevronRight
            size={18}
            className={`shrink-0 text-gray-400 transition-transform duration-200 mt-0.5 ${isOpen ? 'rotate-90' : ''}`}
          />
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
            <span className={`${levelStyles[level]}`}>{title}</span>
            {badge}
          </div>
        </div>
        {actions && (
          <div className="flex items-center gap-1 ml-2 shrink-0" onClick={e => e.stopPropagation()}>
            {actions}
          </div>
        )}
      </div>
      {isOpen && (
        <div className="px-3 pb-3 pt-1">
          {children}
        </div>
      )}
    </div>
  )
}
