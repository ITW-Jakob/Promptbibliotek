interface TagChipProps {
  name: string
  color?: string
  onClick?: () => void
  selected?: boolean
  size?: 'sm' | 'md'
}

export function TagChip({ name, color = '#6B7280', onClick, selected, size = 'sm' }: TagChipProps) {
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm'

  return (
    <span
      onClick={onClick}
      className={`inline-flex items-center rounded-full font-medium transition-all ${sizeClasses} ${
        onClick ? 'cursor-pointer hover:opacity-80' : ''
      } ${selected ? 'ring-2 ring-offset-1' : ''}`}
      style={{
        backgroundColor: `${color}18`,
        color: color,
        borderColor: color,
        ...(selected ? { ringColor: color } : {}),
      }}
    >
      {name}
    </span>
  )
}
