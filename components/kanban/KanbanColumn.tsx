'use client'

import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import type { Task, TaskStatus, Project } from '@/lib/types'
import { KanbanCard } from './KanbanCard'
import { cn } from '@/lib/utils/cn'
import { Plus, ChevronDown } from 'lucide-react'
import { useAppStore } from '@/store/app-store'
import { useState, type CSSProperties } from 'react'

interface KanbanColumnProps {
  column: {
    id: TaskStatus
    label: string
    color: string
    bg: string
    border: string
  }
  tasks: Task[]
  projects: Project[]
}

export function KanbanColumn({ column, tasks, projects }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id })
  const { addTask, currentUserId } = useAppStore()
  const [addingTask, setAddingTask] = useState(false)
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [collapsed, setCollapsed] = useState(false)

  function handleAddTask() {
    if (!newTaskTitle.trim()) return
    addTask({
      title: newTaskTitle.trim(),
      status: column.id,
      priority: 'medium',
      tags: [],
      ownerId: currentUserId,
    })
    setNewTaskTitle('')
    setAddingTask(false)
  }

  return (
    <div
      className={cn(
        'flex flex-col rounded-xl border transition-all',
        collapsed ? 'w-16' : 'w-72',
        'lg:w-[min(22rem,calc(100vw-12rem))] lg:rounded-2xl lg:shadow-[0_24px_48px_-12px_rgba(0,0,0,0.45)]',
        'lg:bg-gradient-to-b lg:from-white/[0.06] lg:via-transparent lg:to-black/10',
        'lg:backdrop-blur-sm lg:border-white/10',
        column.bg,
        column.border,
        isOver && !collapsed && 'ring-2 ring-offset-2 ring-offset-surface lg:ring-4 lg:ring-offset-0 lg:ring-white/10 lg:scale-[1.01]'
      )}
      style={
        isOver && !collapsed
          ? ({ boxShadow: `0 0 0 2px ${column.color}55, 0 20px 40px -12px ${column.color}33` } as CSSProperties)
          : undefined
      }
    >
      {/* Header */}
      <div
        className={cn(
          'flex items-center justify-between px-4 py-3 border-b border-white/5 cursor-pointer select-none',
          'lg:px-5 lg:py-4 lg:border-b-white/10 lg:relative lg:overflow-hidden',
          collapsed && 'flex-col gap-2 border-b-0 py-4'
        )}
        onClick={() => setCollapsed(!collapsed)}
        title={collapsed ? 'Expandir columna' : 'Colapsar columna'}
      >
        {!collapsed && (
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-1 lg:block hidden"
            style={{
              background: `linear-gradient(90deg, ${column.color} 0%, transparent 85%)`,
            }}
          />
        )}
        {collapsed ? (
          <>
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: column.color }} />
            <span
              className="text-xs font-mono px-1.5 py-0.5 rounded"
              style={{ backgroundColor: `${column.color}20`, color: column.color }}
            >
              {tasks.length}
            </span>
            <ChevronDown size={12} className="text-gray-600 -rotate-90" />
          </>
        ) : (
          <>
            <div className="relative z-[1] flex items-center gap-2 lg:gap-2.5 lg:pt-0.5">
              <div
                className="w-2.5 h-2.5 rounded-full lg:w-3 lg:h-3 ring-2 ring-white/10 shadow-[0_0_12px_currentColor]"
                style={{ backgroundColor: column.color, color: column.color }}
              />
              <h3 className="text-sm font-semibold text-white lg:text-base lg:tracking-tight">{column.label}</h3>
              <span
                className="text-xs font-mono px-1.5 py-0.5 rounded lg:px-2 lg:py-0.5 lg:text-[11px] lg:font-semibold"
                style={{ backgroundColor: `${column.color}25`, color: column.color }}
              >
                {tasks.length}
              </span>
            </div>
            <div className="relative z-[1] flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => setAddingTask(true)}
                className="w-6 h-6 rounded flex items-center justify-center text-gray-600 hover:text-gray-300 hover:bg-white/5 transition-colors lg:w-8 lg:h-8 lg:rounded-lg lg:hover:bg-white/10"
              >
                <Plus size={13} />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); setCollapsed(true) }}
                className="w-6 h-6 rounded flex items-center justify-center text-gray-700 hover:text-gray-400 hover:bg-white/5 transition-colors"
                title="Colapsar"
              >
                <ChevronDown size={13} />
              </button>
            </div>
          </>
        )}
      </div>

      {/* Cards — hidden when collapsed */}
      {!collapsed && (
        <div
          ref={setNodeRef}
          className="flex-1 overflow-y-auto p-3 space-y-2 min-h-[200px] max-h-[calc(100vh-220px)] lg:p-4 lg:space-y-3 lg:min-h-[min(420px,calc(100vh-240px))] lg:max-h-[calc(100vh-200px)]"
        >
          <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
            {tasks.map((task) => (
              <KanbanCard
                key={task.id}
                task={task}
                project={projects.find((p) => p.id === task.projectId)}
              />
            ))}
          </SortableContext>

          {tasks.length === 0 && !addingTask && (
            <div className="flex flex-col items-center justify-center gap-2 h-16 rounded-lg border border-dashed border-white/10 lg:h-28 lg:rounded-xl lg:border-white/15 lg:bg-white/[0.02]">
              <span className="text-xs text-gray-700 lg:text-sm lg:text-gray-500">Arrastra aquí</span>
              <span className="hidden lg:inline text-[10px] text-gray-600 uppercase tracking-wider">o usa + arriba</span>
            </div>
          )}

          {/* Inline add */}
          {addingTask && (
            <div className="rounded-lg bg-surface-card border border-surface-border p-2">
              <input
                autoFocus
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddTask()
                  if (e.key === 'Escape') {
                    setAddingTask(false)
                    setNewTaskTitle('')
                  }
                }}
                placeholder="Título de la tarea..."
                className="w-full bg-transparent text-sm text-white placeholder-gray-600 outline-none"
              />
              <div className="flex gap-2 mt-2">
                <button
                  onClick={handleAddTask}
                  className="text-xs px-2.5 py-1 rounded bg-brand-purple text-white hover:bg-purple-600"
                >
                  Añadir
                </button>
                <button
                  onClick={() => { setAddingTask(false); setNewTaskTitle('') }}
                  className="text-xs px-2.5 py-1 rounded text-gray-500 hover:text-gray-300"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
