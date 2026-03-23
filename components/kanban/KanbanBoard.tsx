'use client'

import { useState, useMemo } from 'react'
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { useAppStore } from '@/store/app-store'
import type { Task, TaskStatus, Project } from '@/lib/types'
import { KanbanCard } from './KanbanCard'
import { KanbanColumn } from './KanbanColumn'
import { Button } from '@/components/ui/Button'
import { Filter, Plus, Calendar, Tag } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { cn } from '@/lib/utils/cn'
import { Badge } from '@/components/ui/Badge'

export const COLUMNS: Array<{ id: TaskStatus; label: string; color: string; bg: string; border: string }> = [
  { id: 'ideas', label: 'Ideas', color: '#F59E0B', bg: 'bg-amber-950/20', border: 'border-amber-900/30' },
  { id: 'pending', label: 'Pendiente', color: '#EF4444', bg: 'bg-red-950/20', border: 'border-red-900/30' },
  { id: 'in_progress', label: 'En Progreso', color: '#3B82F6', bg: 'bg-blue-950/20', border: 'border-blue-900/30' },
  { id: 'completed', label: 'Completado', color: '#10B981', bg: 'bg-emerald-950/20', border: 'border-emerald-900/30' },
  { id: 'archived', label: 'Archivado', color: '#8B5CF6', bg: 'bg-purple-950/20', border: 'border-purple-900/30' },
]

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

export function KanbanBoard() {
  const { tasks, projects, moveTask, addTask, currentUserId } = useAppStore()
  const [activeTask, setActiveTask] = useState<Task | null>(null)
  const [filterProjectId, setFilterProjectId] = useState<string | null>(null)
  const [mobileTab, setMobileTab] = useState<TaskStatus>('in_progress')
  const [showMobileAdd, setShowMobileAdd] = useState(false)
  const [mobileAddTitle, setMobileAddTitle] = useState('')

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const filteredTasks = useMemo(() => {
    if (!filterProjectId) return tasks
    return tasks.filter((t) => t.projectId === filterProjectId)
  }, [tasks, filterProjectId])

  const tasksByColumn = useMemo(() => {
    const map: Record<TaskStatus, Task[]> = {
      ideas: [],
      pending: [],
      in_progress: [],
      completed: [],
      archived: [],
    }
    filteredTasks.forEach((task) => {
      if (map[task.status]) map[task.status].push(task)
    })
    return map
  }, [filteredTasks])

  const today = new Date().toISOString().split('T')[0]

  function handleDragStart({ active }: DragStartEvent) {
    const task = tasks.find((t) => t.id === active.id)
    if (task) setActiveTask(task)
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    setActiveTask(null)
    if (!over) return

    const taskId = active.id as string
    const overId = over.id as string

    const column = COLUMNS.find((c) => c.id === overId)
    if (column) {
      moveTask(taskId, column.id)
      return
    }

    const overTask = tasks.find((t) => t.id === overId)
    if (overTask && overTask.status !== activeTask?.status) {
      moveTask(taskId, overTask.status)
    }
  }

  function handleMobileAdd() {
    if (!mobileAddTitle.trim()) return
    addTask({
      title: mobileAddTitle.trim(),
      status: mobileTab,
      priority: 'medium',
      tags: [],
      ownerId: currentUserId,
    })
    setMobileAddTitle('')
    setShowMobileAdd(false)
  }

  const activeProjects = projects.filter((p) => p.status === 'active')
  const mobileColumnTasks = tasksByColumn[mobileTab]
  const mobileColumn = COLUMNS.find((c) => c.id === mobileTab)!

  return (
    <div className="h-full flex flex-col">
      {/* Filters */}
      <div className="flex items-center gap-3 mb-5 flex-shrink-0 flex-wrap lg:mb-6 lg:gap-4">
        <Filter size={14} className="text-gray-500 flex-shrink-0" />
        <span className="text-sm text-gray-500 hidden sm:inline">Filtrar por proyecto:</span>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setFilterProjectId(null)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
              !filterProjectId
                ? 'bg-brand-purple text-white'
                : 'bg-surface-muted text-gray-400 hover:text-gray-200'
            }`}
          >
            Todos
          </button>
          {activeProjects.map((project) => {
            const count = tasks.filter((t) => t.projectId === project.id).length
            return (
              <button
                key={project.id}
                onClick={() => setFilterProjectId(project.id)}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  filterProjectId === project.id
                    ? 'text-white'
                    : 'bg-surface-muted text-gray-400 hover:text-gray-200'
                }`}
                style={filterProjectId === project.id ? { backgroundColor: project.color } : {}}
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: project.color }} />
                {project.name}
                <span className="opacity-70">({count})</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* ── MOBILE VIEW (< md) ── */}
      <div className="md:hidden flex flex-col flex-1 min-h-0">
        {/* Column tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4 flex-shrink-0 scrollbar-none">
          {COLUMNS.map((col) => {
            const count = tasksByColumn[col.id].length
            const isActive = mobileTab === col.id
            return (
              <button
                key={col.id}
                onClick={() => setMobileTab(col.id)}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all flex-shrink-0',
                  isActive ? 'text-white' : 'bg-surface-muted text-gray-400'
                )}
                style={isActive ? { backgroundColor: col.color } : {}}
              >
                <span
                  className={cn('w-2 h-2 rounded-full', !isActive && 'opacity-50')}
                  style={{ backgroundColor: col.color }}
                />
                {col.label}
                <span className={cn('font-mono', isActive ? 'opacity-80' : 'opacity-50')}>
                  ({count})
                </span>
              </button>
            )
          })}
        </div>

        {/* Task list */}
        <div className="flex-1 overflow-y-auto space-y-2">
          {mobileColumnTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-12 h-12 rounded-full bg-surface-muted flex items-center justify-center mb-3">
                <Filter size={20} className="text-gray-600" />
              </div>
              <p className="text-gray-500 text-sm font-medium">No hay tareas en "{mobileColumn.label}"</p>
              <p className="text-gray-700 text-xs mt-1">Usa el botón + para añadir una</p>
            </div>
          ) : (
            mobileColumnTasks.map((task) => {
              const project = projects.find((p) => p.id === task.projectId)
              const isOverdue = task.dueDate && task.dueDate < today && task.status !== 'completed'
              return (
                <div
                  key={task.id}
                  className="rounded-xl bg-surface-card border border-surface-border p-4"
                  style={{ borderLeftColor: priorityBorderColor[task.priority], borderLeftWidth: 3 }}
                >
                  <p className="text-sm text-white font-medium mb-2 leading-snug">{task.title}</p>
                  {project && (
                    <div className="flex items-center gap-1.5 mb-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: project.color }} />
                      <span className="text-xs text-gray-500">{project.name}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {task.tags.map((tag) => (
                        <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded bg-surface-muted text-gray-500">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      {task.dueDate && (
                        <div className={cn('flex items-center gap-1', isOverdue ? 'text-red-400' : 'text-gray-600')}>
                          <Calendar size={11} />
                          <span className="text-[11px]">
                            {format(parseISO(task.dueDate), 'd MMM', { locale: es })}
                          </span>
                        </div>
                      )}
                      <span
                        className="text-[10px] px-1.5 py-0.5 rounded font-medium"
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
              )
            })
          )}
        </div>

        {/* Mobile FAB */}
        <button
          onClick={() => setShowMobileAdd(true)}
          className="fixed bottom-6 right-6 z-30 w-14 h-14 rounded-full bg-brand-purple shadow-lg shadow-purple-500/30 flex items-center justify-center text-white hover:bg-purple-600 transition-colors"
          aria-label="Añadir tarea"
        >
          <Plus size={24} />
        </button>

        {/* Mobile add sheet */}
        {showMobileAdd && (
          <div className="fixed inset-0 z-50 flex items-end">
            <div className="absolute inset-0 bg-black/60" onClick={() => setShowMobileAdd(false)} />
            <div className="relative w-full bg-surface-card border-t border-surface-border rounded-t-2xl p-6 pb-safe">
              <p className="text-sm font-semibold text-white mb-1">
                Nueva tarea en "{mobileColumn.label}"
              </p>
              <p className="text-xs text-gray-500 mb-4">Se añadirá a la columna activa</p>
              <input
                autoFocus
                value={mobileAddTitle}
                onChange={(e) => setMobileAddTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleMobileAdd()
                  if (e.key === 'Escape') setShowMobileAdd(false)
                }}
                placeholder="Título de la tarea..."
                className="w-full bg-surface-muted border border-surface-border rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 outline-none focus:border-brand-purple mb-4 min-h-[44px]"
              />
              <div className="flex gap-3">
                <button
                  onClick={() => setShowMobileAdd(false)}
                  className="flex-1 py-3 rounded-xl border border-surface-border text-gray-400 text-sm font-medium min-h-[44px]"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleMobileAdd}
                  className="flex-1 py-3 rounded-xl bg-brand-purple text-white text-sm font-medium min-h-[44px]"
                >
                  Añadir
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── DESKTOP VIEW (>= md) — móvil sin cambios arriba ── */}
      <div className="hidden md:flex flex-1 min-h-0 lg:rounded-2xl lg:border lg:border-white/[0.06] lg:bg-[radial-gradient(ellipse_120%_80%_at_50%_-20%,rgba(139,92,246,0.12),transparent)] lg:p-2 lg:-mx-1">
        <div className="flex-1 overflow-x-auto lg:px-1">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <div className="flex gap-4 h-full min-w-max pb-4 lg:gap-5 xl:gap-6 lg:pb-5">
              {COLUMNS.map((column) => (
                <KanbanColumn
                  key={column.id}
                  column={column}
                  tasks={tasksByColumn[column.id]}
                  projects={projects}
                />
              ))}
            </div>

            <DragOverlay>
              {activeTask && (
                <KanbanCard
                  task={activeTask}
                  project={projects.find((p) => p.id === activeTask.projectId)}
                  isDragging
                />
              )}
            </DragOverlay>
          </DndContext>
        </div>
      </div>
    </div>
  )
}
