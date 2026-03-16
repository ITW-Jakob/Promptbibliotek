import { TagFilter } from '../tags/TagFilter'

export function Sidebar() {
  return (
    <aside className="hidden md:block w-60 shrink-0 border-r border-gray-200 bg-white p-4 overflow-y-auto">
      <TagFilter />
    </aside>
  )
}
