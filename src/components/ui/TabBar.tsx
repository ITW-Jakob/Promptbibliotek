interface TabBarProps {
  active: 'deler' | 'kurser'
  onChange: (tab: 'deler' | 'kurser') => void
}

const tabs = [
  { id: 'deler' as const, label: 'Deler' },
  { id: 'kurser' as const, label: 'Kurs' },
]

export function TabBar({ active, onChange }: TabBarProps) {
  return (
    <div className="flex gap-1 mb-4 bg-gray-100 rounded-lg p-1">
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`flex-1 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
            active === tab.id
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
