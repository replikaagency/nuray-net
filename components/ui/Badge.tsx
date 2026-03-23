import { cn } from '@/lib/utils/cn'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'purple' | 'blue' | 'green' | 'yellow' | 'red' | 'gray' | 'outline'
  size?: 'sm' | 'md'
  className?: string
}

const variantStyles: Record<string, string> = {
  default: 'bg-surface-muted text-gray-300 border border-surface-border',
  purple: 'bg-purple-500/20 text-purple-300 border border-purple-500/30',
  blue: 'bg-blue-500/20 text-blue-300 border border-blue-500/30',
  green: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30',
  yellow: 'bg-amber-500/20 text-amber-300 border border-amber-500/30',
  red: 'bg-red-500/20 text-red-300 border border-red-500/30',
  gray: 'bg-gray-700/50 text-gray-400 border border-gray-600/30',
  outline: 'border border-surface-border text-gray-400 bg-transparent',
}

export function Badge({ children, variant = 'default', size = 'sm', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full',
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm',
        variantStyles[variant],
        className
      )}
    >
      {children}
    </span>
  )
}

export function PriorityBadge({ priority }: { priority: string }) {
  const map: Record<string, { label: string; variant: BadgeProps['variant'] }> = {
    low: { label: 'Baja', variant: 'gray' },
    medium: { label: 'Media', variant: 'yellow' },
    high: { label: 'Alta', variant: 'red' },
    critical: { label: 'Crítica', variant: 'red' },
  }
  const config = map[priority] ?? map.medium
  return <Badge variant={config.variant}>{config.label}</Badge>
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; variant: BadgeProps['variant'] }> = {
    active: { label: 'Activo', variant: 'green' },
    paused: { label: 'Pausado', variant: 'yellow' },
    completed: { label: 'Completado', variant: 'blue' },
    archived: { label: 'Archivado', variant: 'gray' },
    ideas: { label: 'Idea', variant: 'yellow' },
    pending: { label: 'Pendiente', variant: 'red' },
    in_progress: { label: 'En Progreso', variant: 'blue' },
  }
  const config = map[status] ?? { label: status, variant: 'default' as const }
  return <Badge variant={config.variant}>{config.label}</Badge>
}
