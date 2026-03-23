import { cn } from '@/lib/utils/cn'

interface ProgressBarProps {
  value: number // 0–100
  color?: string
  className?: string
  showLabel?: boolean
  size?: 'sm' | 'md'
}

export function ProgressBar({ value, color, className, showLabel = false, size = 'sm' }: ProgressBarProps) {
  const clampedValue = Math.max(0, Math.min(100, value))

  const getColor = () => {
    if (color) return color
    if (clampedValue >= 80) return '#10B981'
    if (clampedValue >= 50) return '#3B82F6'
    if (clampedValue >= 25) return '#F59E0B'
    return '#EF4444'
  }

  return (
    <div className={cn('w-full', className)}>
      <div
        className={cn(
          'w-full rounded-full bg-surface-border overflow-hidden',
          size === 'sm' ? 'h-1.5' : 'h-2.5'
        )}
      >
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${clampedValue}%`, backgroundColor: getColor() }}
        />
      </div>
      {showLabel && (
        <span className="text-xs text-gray-500 mt-1">{clampedValue}%</span>
      )}
    </div>
  )
}
