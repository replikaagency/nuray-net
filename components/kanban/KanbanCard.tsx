'use client'

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Task, Project } from '@/lib/types'
import { cn } from '@/lib/utils/cn'
import { Calendar, Flag } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { useState, useRef } from 'react'
import { useAppStore } from '@/store/app-store'

interface KanbanCardProps {
  task: Task
  project?: Project
  isDragging?: boolean
}

const priorityBorderColor: Record<string, string> = {
  low: '#6B7280',
  medium: '#F59E0B',
  high: '#EF4444',
  critical: '#DC2626',
}

const priorityLabel: Record<string, string> = {
  low: 'Baja',
  medium: 'Media',
  high: 'Alta',
  critical: 'Crítica',
}

export function KanbanCard({ task, project, isDragging = false }: KanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging,
  } = useSortable({ id: task.id })

  const { updateTask } = useAppStore()
  const [editing, setEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(task.title)
  const inputRef = useRef<HTMLInputElement>(null)

  const today = new Date().toISOString().split('T')[0]
  const isOverdue = task.dueDate && task.dueDate < today && task.status !== 'completed'

  const priorityColor = priorityBorderColor[task.priority]

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    borderLeftColor: priorityColor,
  }

  function startEdit(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    setEditTitle(task.title)
    setEditing(true)
    setTimeout(() => inputRef.current?.focus(), 0)
  }

  function saveEdit() {
    const trimmed = editTitle.trim()
    if (trimmed && trimmed !== task.title) {
      updateTask(task.id, { title: trimmed })
    }
    setEditing(false)
  }

  function cancelEdit() {
    setEditTitle(task.title)
    setEditing(false)
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...(editing ? {} : listeners)}
      className={cn(
        'rounded-lg bg-surface-card border border-surface-border border-l-2 p-3 cursor-grab active:cursor-grabbing select-none transition-all',
        'lg:rounded-xl lg:border-l-[3px] lg:p-4 lg:shadow-lg lg:shadow-black/30',
        'lg:bg-gradient-to-br lg:from-surface-card lg:to-white/[0.03] lg:border-white/10',
        'lg:hover:border-white/25 lg:hover:shadow-xl lg:hover:shadow-black/40 lg:hover:-translate-y-0.5',
        (isDragging || isSortableDragging) && 'opacity-50 shadow-2xl shadow-black/50 scale-105 lg:scale-100 lg:rotate-1',
        'hover:border-white/20'
      )}
    >
      {/* Desktop: priority accent strip */}
      <div
        className="hidden lg:block h-1 -mx-3 -mt-3 mb-3 rounded-t-xl opacity-90 lg:-mx-4 lg:-mt-4"
        style={{
          background: `linear-gradient(90deg, ${priorityColor} 0%, ${priorityColor}55 40%, transparent 100%)`,
        }}
        aria-hidden
      />

      <div className="flex items-start gap-2 lg:gap-3">
        <div
          className="hidden lg:flex flex-shrink-0 mt-0.5 w-8 h-8 rounded-lg items-center justify-center"
          style={{
            backgroundColor: `${priorityColor}18`,
            color: priorityColor,
            boxShadow: `0 0 20px ${priorityColor}22`,
          }}
        >
          <Flag size={15} strokeWidth={2} />
        </div>
        <div className="min-w-0 flex-1">
      {/* Title — inline editable */}
      {editing ? (
        <input
          ref={inputRef}
          value={editTitle}
          onChange={(e) => setEditTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') saveEdit()
            if (e.key === 'Escape') cancelEdit()
          }}
          onBlur={saveEdit}
          className="w-full bg-surface-muted rounded px-2 py-1 text-sm text-white outline-none border border-brand-purple mb-2"
          onClick={(e) => e.stopPropagation()}
        />
      ) : (
        <p
          className="text-sm text-white font-medium leading-snug mb-2 cursor-text lg:text-[15px] lg:leading-snug lg:mb-2.5"
          onDoubleClick={startEdit}
          title="Doble click para editar"
        >
          {task.title}
        </p>
      )}

      {/* Project tag */}
      {project && (
        <div className="flex items-center gap-1.5 mb-2 lg:mb-3">
          <div className="w-2 h-2 rounded-full lg:w-2.5 lg:h-2.5 ring-1 ring-white/10" style={{ backgroundColor: project.color }} />
          <span className="text-xs text-gray-600 lg:text-[13px] lg:text-gray-400">{project.name}</span>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between gap-2 lg:pt-1 lg:border-t lg:border-white/5">
        <div className="flex items-center gap-1.5 flex-wrap">
          {task.tags.slice(0, 2).map((tag) => (
            <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded bg-surface-muted text-gray-500">
              {tag}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {task.dueDate && (
            <div className={cn('flex items-center gap-1', isOverdue ? 'text-red-400' : 'text-gray-600')}>
              <Calendar size={10} />
              <span className="text-[10px]">
                {format(parseISO(task.dueDate), 'd MMM', { locale: es })}
              </span>
            </div>
          )}
          <span
            className="text-[10px] px-1.5 py-0.5 rounded font-medium lg:text-[11px] lg:px-2 lg:py-1 lg:rounded-md"
            style={{
              backgroundColor: `${priorityBorderColor[task.priority]}20`,
              color: priorityBorderColor[task.priority],
            }}
          >
            {priorityLabel[task.priority]}
          </span>
        </div>
      </div>
        </div>
      </div>
    </div>
  )
}
