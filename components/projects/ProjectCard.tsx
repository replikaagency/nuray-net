'use client'

import type { Project } from '@/lib/types'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { PriorityBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ChevronRight, Calendar, MoreHorizontal, Pencil, Trash2, ListTodo, Clock } from 'lucide-react'
import { format, parseISO, differenceInCalendarDays } from 'date-fns'
import { es } from 'date-fns/locale'
import { cn } from '@/lib/utils/cn'
import { useState } from 'react'
import { useAppStore } from '@/store/app-store'
import { ProjectTasksModal } from './ProjectTasksModal'

interface ProjectCardProps {
  project: Project
  onEdit?: (project: Project) => void
}

const statusConfig: Record<string, { color: string; label: string; bg: string }> = {
  active: { color: '#10B981', label: 'Activo', bg: 'bg-emerald-950/30' },
  paused: { color: '#F59E0B', label: 'Pausado', bg: 'bg-amber-950/30' },
  completed: { color: '#3B82F6', label: 'Completado', bg: 'bg-blue-950/30' },
  archived: { color: '#6B7280', label: 'Archivado', bg: 'bg-gray-800/30' },
}

function DeadlineChip({ deadline }: { deadline: string }) {
  const today = new Date()
  const deadlineDate = parseISO(deadline)
  const diff = differenceInCalendarDays(deadlineDate, today)

  if (diff < 0) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-950/40 text-red-400 border border-red-900/40">
        VENCIDO
      </span>
    )
  }
  if (diff === 0) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-950/40 text-red-400 border border-red-900/40">
        Hoy
      </span>
    )
  }
  const color = diff <= 7 ? 'bg-red-950/30 text-red-400 border-red-900/30' : diff <= 14 ? 'bg-amber-950/30 text-amber-400 border-amber-900/30' : 'bg-emerald-950/20 text-emerald-400 border-emerald-900/20'
  return (
    <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border', color)}>
      <Clock size={9} />
      {diff}d restantes
    </span>
  )
}

export function ProjectCard({ project, onEdit }: ProjectCardProps) {
  const { deleteProject, tasks } = useAppStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const [tasksOpen, setTasksOpen] = useState(false)
  const sc = statusConfig[project.status] ?? statusConfig.active
  const projectTasks = tasks.filter((t) => t.projectId === project.id)
  const completedCount = projectTasks.filter((t) => t.status === 'completed').length

  // Auto-calculate progress from tasks if there are any; otherwise use manual slider
  const autoProgress = projectTasks.length > 0
    ? Math.round((completedCount / projectTasks.length) * 100)
    : project.progress

  // Inactivity: if updatedAt is older than 7 days
  const isInactive = project.status === 'active' &&
    differenceInCalendarDays(new Date(), parseISO(project.updatedAt)) >= 7

  return (
    <div
      className={cn(
        'relative rounded-xl border overflow-hidden group transition-all hover:shadow-lg',
        'bg-surface-card'
      )}
      style={{ borderColor: `${sc.color}35` }}
    >
      {/* Top status bar */}
      <div className="h-1 w-full" style={{ backgroundColor: sc.color }} />

      <div className="p-5">
        {/* ── Header ── */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-start gap-3">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
              style={{ backgroundColor: `${project.color}20` }}
            >
              <span className="text-lg font-bold" style={{ color: project.color }}>
                {project.name.charAt(0)}
              </span>
            </div>
            <div>
              <h3 className="text-base font-semibold text-white leading-snug">{project.name}</h3>
              <p className="text-xs text-gray-600 mt-0.5 line-clamp-1">{project.description}</p>
            </div>
          </div>

          {/* Context menu */}
          <div className="relative">
            <Button
              variant="ghost"
              size="icon"
              className="opacity-0 group-hover:opacity-100 transition-opacity h-7 w-7"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <MoreHorizontal size={14} />
            </Button>
            {menuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 top-8 z-20 rounded-lg bg-surface-card border border-surface-border shadow-xl py-1 w-36">
                  <button
                    className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-400 hover:text-white hover:bg-surface-hover"
                    onClick={() => { setMenuOpen(false); onEdit?.(project) }}
                  >
                    <Pencil size={13} /> Editar
                  </button>
                  <button
                    className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-surface-hover"
                    onClick={() => { setMenuOpen(false); deleteProject(project.id) }}
                  >
                    <Trash2 size={13} /> Eliminar
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* ── Status + priority + deadline badges ── */}
        <div className="flex items-center gap-2 flex-wrap mb-4">
          <span
            className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium"
            style={{
              backgroundColor: `${sc.color}18`,
              color: sc.color,
              border: `1px solid ${sc.color}35`,
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: sc.color }} />
            {sc.label}
          </span>
          <PriorityBadge priority={project.priority} />
          {isInactive && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-gray-800/60 text-gray-500 border border-gray-700/40">
              Inactivo
            </span>
          )}
          {project.deadline && (
            <DeadlineChip deadline={project.deadline} />
          )}
        </div>

        {/* ── Deadline date ── */}
        {project.deadline && (
          <div className="flex items-center gap-1 text-gray-600 mb-3 -mt-2">
            <Calendar size={11} />
            <span className="text-xs">{format(parseISO(project.deadline), "d MMM yyyy", { locale: es })}</span>
          </div>
        )}

        {/* ── Progress ── */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-gray-600">Progreso {projectTasks.length > 0 && <span className="text-gray-700">({completedCount}/{projectTasks.length} tareas)</span>}</span>
            <span className="text-xs font-mono" style={{ color: sc.color }}>{autoProgress}%</span>
          </div>
          <ProgressBar value={autoProgress} color={sc.color} size="md" />
        </div>

        {/* ── NEXT ACTION ── */}
        {project.nextAction && (
          <div
            className="rounded-lg p-3.5 flex items-start gap-2.5"
            style={{
              backgroundColor: `${project.color}0D`,
              border: `1px solid ${project.color}25`,
            }}
          >
            <ChevronRight size={15} className="mt-0.5 flex-shrink-0" style={{ color: project.color }} />
            <div>
              <p className="text-[10px] uppercase tracking-wider font-semibold mb-1" style={{ color: `${project.color}70` }}>
                Próxima Acción
              </p>
              <p className="text-sm font-semibold leading-snug" style={{ color: project.color }}>
                {project.nextAction}
              </p>
            </div>
          </div>
        )}

        {/* ── Tasks button ── */}
        <button
          onClick={() => setTasksOpen(true)}
          className="mt-3 w-full flex items-center justify-between px-3 py-2 rounded-lg bg-surface-muted hover:bg-surface-hover transition-colors text-sm text-gray-400 hover:text-gray-200"
        >
          <span className="flex items-center gap-2">
            <ListTodo size={14} />
            Tareas del proyecto
          </span>
          <span className="text-xs font-mono">
            {completedCount}/{projectTasks.length}
          </span>
        </button>
      </div>

      <ProjectTasksModal
        project={project}
        open={tasksOpen}
        onClose={() => setTasksOpen(false)}
      />
    </div>
  )
}
