'use client'

import { useAppStore } from '@/store/app-store'
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Target,
  Clock,
  Folders,
  XCircle,
  TrendingUp,
  ChevronDown,
  AlertCircle,
  Calendar,
} from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { Badge } from '@/components/ui/Badge'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { format, parseISO, differenceInCalendarDays, endOfWeek } from 'date-fns'
import { es } from 'date-fns/locale'
import { useState } from 'react'
import Link from 'next/link'

export function CommandCenter() {
  const { projects, tasks, dailyFocus, weeklyFocus, updateTask } = useAppStore()
  const [rightColumnOpen, setRightColumnOpen] = useState(false)

  const today = new Date().toISOString().split('T')[0]
  const currentWeekFocus = weeklyFocus.find((w) => {
    const weekStart = parseISO(w.weekStart)
    const weekEnd = new Date(weekStart)
    weekEnd.setDate(weekEnd.getDate() + 6)
    return new Date() >= weekStart && new Date() <= weekEnd
  }) ?? weeklyFocus[0]

  const mainProject = projects.find((p) => p.id === dailyFocus.mainProjectId)
  const criticalTasks = dailyFocus.criticalTaskIds
    .map((id) => tasks.find((t) => t.id === id))
    .filter(Boolean) as NonNullable<ReturnType<typeof tasks.find>>[]
  const secondaryTasks = dailyFocus.secondaryTaskIds
    .map((id) => tasks.find((t) => t.id === id))
    .filter(Boolean) as NonNullable<ReturnType<typeof tasks.find>>[]

  const upcomingDeadlines = projects
    .filter((p) => p.deadline && p.status === 'active')
    .sort((a, b) => new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime())
    .slice(0, 3)

  const activeProjects = projects.filter((p) => p.status === 'active')
  const tooManyTasks = criticalTasks.length > 3

  // Overdue tasks
  const overdueTasks = tasks.filter(
    (t) => t.dueDate && t.dueDate < today && t.status !== 'completed' && t.status !== 'archived'
  )

  // Critical tasks progress
  const completedCritical = criticalTasks.filter((t) => t?.status === 'completed').length
  const criticalProgress = criticalTasks.length > 0 ? (completedCritical / criticalTasks.length) * 100 : 0

  // Tasks remaining this week
  const weekEnd = endOfWeek(new Date(), { weekStartsOn: 1 })
  const tasksThisWeek = tasks.filter(
    (t) =>
      t.dueDate &&
      t.dueDate >= today &&
      t.dueDate <= weekEnd.toISOString().split('T')[0] &&
      t.status !== 'completed' &&
      t.status !== 'archived'
  ).length

  return (
    <div>
      {/* ── OVERDUE BANNER ── */}
      {overdueTasks.length > 0 && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-red-950/30 border border-red-900/40 mb-5">
          <AlertCircle size={16} className="text-red-400 flex-shrink-0" />
          <p className="text-sm text-red-300 flex-1">
            Tienes <strong>{overdueTasks.length}</strong> tarea{overdueTasks.length > 1 ? 's' : ''} vencida{overdueTasks.length > 1 ? 's' : ''} —{' '}
            <Link href="/kanban" className="underline underline-offset-2 hover:text-red-200 transition-colors">
              ver en Kanban
            </Link>
          </p>
        </div>
      )}

      <div className="grid grid-cols-12 gap-5">
        {/* ─── LEFT COLUMN ──────────────────────────────────────────── */}
        <div className="col-span-12 lg:col-span-8 space-y-5">

          {/* ❶ PROGRESO DEL DÍA */}
          {criticalTasks.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-2">
                <SectionLabel>📊 Progreso del día</SectionLabel>
                <span className="text-xs text-gray-500">
                  {completedCritical} de {criticalTasks.length} tareas críticas
                </span>
              </div>
              <div className="rounded-xl bg-surface-card border border-surface-border px-4 py-3">
                <ProgressBar value={criticalProgress} size="md" showLabel />
              </div>
            </section>
          )}

          {/* ❷ FOCO PRINCIPAL */}
          <section>
            <SectionLabel>🎯 Foco Principal — Hoy</SectionLabel>
            {mainProject ? (
              <MainProjectCard project={mainProject} />
            ) : (
              <div className="rounded-xl border border-dashed border-brand-purple/30 p-5 text-center bg-brand-purple/5">
                <p className="text-sm text-gray-400 mb-3">Sin proyecto principal configurado para hoy</p>
                <Link
                  href="/weekly-focus"
                  className="inline-flex items-center gap-1.5 text-sm text-brand-purple hover:text-purple-400 font-medium transition-colors"
                >
                  Configura tu foco de hoy <ChevronRight size={14} />
                </Link>
              </div>
            )}
          </section>

          {/* ❸ TAREAS CRÍTICAS */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <SectionLabel>⚡ Tareas Críticas (Máx. 3)</SectionLabel>
              <div className="flex items-center gap-2">
                {tooManyTasks && (
                  <div className="flex items-center gap-1.5 text-red-400 text-xs">
                    <AlertTriangle size={12} />
                    Límite excedido
                  </div>
                )}
                <span className={cn('text-xs font-mono', criticalTasks.length >= 3 ? 'text-red-400' : 'text-gray-600')}>
                  {criticalTasks.length}/3
                </span>
              </div>
            </div>
            <div className="space-y-2">
              {criticalTasks.length > 0
                ? criticalTasks.map((task) => task && <CriticalTaskCard key={task.id} task={task} projects={projects} />)
                : <EmptySlot label="No hay tareas críticas para hoy — añade hasta 3" />
              }
            </div>
          </section>

          {/* ❹ SIGUE CON */}
          {secondaryTasks.length > 0 && (
            <section>
              <SectionLabel>→ Si terminas esto, sigue con</SectionLabel>
              <div className="space-y-2">
                {secondaryTasks.map((task) => task && (
                  <SecondaryTaskCard key={task.id} task={task} projects={projects} />
                ))}
              </div>
            </section>
          )}

          {/* ❺ NO HACER HOY */}
          {dailyFocus.antiTasks.length > 0 && (
            <section>
              <SectionLabel>🚫 No Hacer Hoy</SectionLabel>
              <div className="rounded-xl bg-red-950/20 border border-red-900/30 p-4 space-y-2">
                {dailyFocus.antiTasks.map((t, i) => (
                  <div key={i} className="flex items-center gap-2.5 text-red-400/80">
                    <XCircle size={14} className="flex-shrink-0" />
                    <span className="text-sm">{t}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ❻ ESTA SEMANA */}
          {tasksThisWeek > 0 && (
            <section>
              <SectionLabel>📅 Esta semana</SectionLabel>
              <div className="rounded-xl bg-surface-card border border-surface-border px-4 py-3 flex items-center gap-3">
                <Calendar size={15} className="text-brand-blue flex-shrink-0" />
                <span className="text-sm text-gray-300">
                  <strong className="text-white">{tasksThisWeek}</strong> tarea{tasksThisWeek > 1 ? 's' : ''} pendiente{tasksThisWeek > 1 ? 's' : ''} hasta el fin de semana
                </span>
              </div>
            </section>
          )}
        </div>

        {/* ─── RIGHT COLUMN ─────────────────────────────────────────── */}
        <div className="col-span-12 lg:col-span-4">
          {/* Mobile accordion toggle */}
          <button
            onClick={() => setRightColumnOpen(!rightColumnOpen)}
            className="lg:hidden w-full flex items-center justify-between px-4 py-3 rounded-xl bg-surface-card border border-surface-border mb-3 text-sm font-medium text-gray-300"
          >
            <span>Objetivo semanal y resumen</span>
            <ChevronDown
              size={16}
              className={cn('text-gray-500 transition-transform duration-200', rightColumnOpen && 'rotate-180')}
            />
          </button>

          <div className={cn(
            'space-y-5',
            // Mobile: collapsed by default
            'hidden lg:block',
            rightColumnOpen && 'block'
          )}>
            {/* ❼ OBJETIVO SEMANA */}
            {currentWeekFocus && (
              <section>
                <SectionLabel>📅 Objetivo de la Semana</SectionLabel>
                <WeeklyObjectiveCard focus={currentWeekFocus} />
              </section>
            )}

            {/* ❽ RESUMEN RÁPIDO */}
            <section>
              <SectionLabel>📊 Resumen Rápido</SectionLabel>
              {/* Mobile: horizontal scroll */}
              <div className="flex gap-3 overflow-x-auto pb-1 lg:flex-col lg:overflow-x-visible lg:space-y-3">
                <div className="flex-shrink-0 lg:flex-shrink">
                  <StatCard
                    icon={<Folders size={15} className="text-brand-purple" />}
                    label="Proyectos activos"
                    value={`${activeProjects.length}`}
                  />
                </div>

                {upcomingDeadlines.length > 0 && (
                  <div className="flex-shrink-0 lg:flex-shrink rounded-xl bg-surface-card border border-surface-border p-4 min-w-[220px] lg:min-w-0">
                    <p className="text-xs text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                      <Clock size={11} />
                      Próximos deadlines
                    </p>
                    <div className="space-y-2.5">
                      {upcomingDeadlines.map((project) => (
                        <div key={project.id} className="flex items-center justify-between">
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: project.color }} />
                            <span className="text-sm text-gray-300 truncate">{project.name}</span>
                          </div>
                          <span className="text-xs text-gray-600 flex-shrink-0 ml-2">
                            {format(parseISO(project.deadline!), 'd MMM', { locale: es })}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex-shrink-0 lg:flex-shrink rounded-xl bg-surface-card border border-surface-border p-4 min-w-[220px] lg:min-w-0">
                  <p className="text-xs text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <TrendingUp size={11} />
                    Progreso proyectos
                  </p>
                  <div className="space-y-3">
                    {activeProjects.slice(0, 4).map((project) => (
                      <div key={project.id}>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xs text-gray-400 truncate">{project.name}</span>
                          <span className="text-xs text-gray-600 ml-2">{project.progress}%</span>
                        </div>
                        <ProgressBar value={project.progress} color={project.color} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Sub-components ───────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">
      {children}
    </h2>
  )
}

function EmptySlot({ label }: { label: string }) {
  return (
    <div className="rounded-xl border border-dashed border-surface-border p-5 text-center text-sm text-gray-600">
      {label}
    </div>
  )
}

function MainProjectCard({ project }: { project: import('@/lib/types').Project }) {
  return (
    <div
      className="rounded-xl border p-5 bg-surface-card relative overflow-hidden"
      style={{
        borderColor: `${project.color}50`,
        boxShadow: `0 0 30px ${project.color}15`,
      }}
    >
      {/* Color glow */}
      <div
        className="absolute top-0 right-0 w-40 h-40 rounded-full opacity-15 blur-3xl"
        style={{ backgroundColor: project.color }}
      />

      <div className="relative">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: project.color }} />
            <span className="text-xs text-gray-500 uppercase tracking-wider">Proyecto Principal</span>
          </div>
          <Badge variant="green">Activo</Badge>
        </div>

        <h3 className="text-2xl font-bold text-white mb-1">{project.name}</h3>
        <p className="text-sm text-gray-500 mb-4">{project.description}</p>

        {project.nextAction && (
          <div
            className="flex items-center gap-2.5 px-4 py-3 rounded-lg border"
            style={{ backgroundColor: `${project.color}10`, borderColor: `${project.color}30` }}
          >
            <ChevronRight size={14} style={{ color: project.color }} />
            <div>
              <p className="text-[10px] uppercase tracking-wider text-gray-600 mb-0.5">Próxima Acción</p>
              <p className="text-sm font-semibold" style={{ color: project.color }}>
                {project.nextAction}
              </p>
            </div>
          </div>
        )}

        <div className="mt-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-gray-600">Progreso</span>
            <span className="text-xs text-gray-500">{project.progress}%</span>
          </div>
          <ProgressBar value={project.progress} color={project.color} size="md" />
        </div>
      </div>
    </div>
  )
}

function CriticalTaskCard({ task, projects }: { task: import('@/lib/types').Task; projects: import('@/lib/types').Project[] }) {
  const { moveTask } = useAppStore()
  const project = projects.find((p) => p.id === task.projectId)
  const isDone = task.status === 'completed'
  const today = new Date().toISOString().split('T')[0]
  const isOverdue = task.dueDate && task.dueDate < today && !isDone

  return (
    <div
      className={cn(
        'flex items-center gap-3 px-4 py-3 rounded-xl border transition-all',
        isDone
          ? 'bg-emerald-950/20 border-emerald-900/30 opacity-60'
          : 'bg-surface-card border-surface-border hover:border-brand-purple/30'
      )}
    >
      <button
        onClick={() => moveTask(task.id, isDone ? 'in_progress' : 'completed')}
        className={cn(
          'w-[44px] h-[44px] sm:w-5 sm:h-5 rounded-full border-2 flex items-center justify-center transition-all flex-shrink-0',
          isDone
            ? 'bg-emerald-500 border-emerald-500'
            : 'border-gray-600 hover:border-brand-purple'
        )}
        aria-label={isDone ? 'Marcar como pendiente' : 'Marcar como completada'}
      >
        {isDone && <CheckCircle2 size={12} className="text-white" />}
      </button>

      <div className="flex-1 min-w-0">
        <p className={cn('text-sm font-medium', isDone ? 'line-through text-gray-600' : 'text-white')}>
          {task.title}
        </p>
        {project && (
          <div className="flex items-center gap-1.5 mt-0.5">
            <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: project.color }} />
            <span className="text-xs text-gray-600">{project.name}</span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5 flex-shrink-0">
        {task.dueDate && (
          <span className={cn('text-xs', isOverdue ? 'text-red-400' : 'text-gray-600')}>
            {format(parseISO(task.dueDate), 'd MMM', { locale: es })}
          </span>
        )}
        <Badge variant={task.priority === 'critical' ? 'red' : 'yellow'} size="sm">
          {task.priority === 'critical' ? '🔴' : '🟡'}
        </Badge>
      </div>
    </div>
  )
}

function SecondaryTaskCard({ task, projects }: { task: import('@/lib/types').Task; projects: import('@/lib/types').Project[] }) {
  const project = projects.find((p) => p.id === task.projectId)
  return (
    <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl border border-surface-border bg-surface-muted/50">
      <div className="w-1 h-1 rounded-full bg-gray-600 flex-shrink-0" />
      <span className="text-sm text-gray-400 flex-1">{task.title}</span>
      {project && (
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: project.color }} />
          <span className="text-xs text-gray-600">{project.name}</span>
        </div>
      )}
    </div>
  )
}

function WeeklyObjectiveCard({ focus }: { focus: import('@/lib/types').WeeklyFocus }) {
  return (
    <div className="rounded-xl bg-surface-card border border-surface-border p-4">
      <div className="flex items-start gap-2 mb-3">
        <Target size={14} className="text-brand-purple mt-0.5 flex-shrink-0" />
        <p className="text-sm font-semibold text-white leading-snug">{focus.mainObjective}</p>
      </div>
      {focus.top3Priorities?.length > 0 && (
        <div className="space-y-1.5 mt-3 pt-3 border-t border-surface-border">
          {focus.top3Priorities.map((p, i) => (
            <div key={i} className="flex items-start gap-2">
              <span className="text-xs text-brand-purple font-mono mt-0.5">{i + 1}.</span>
              <span className="text-xs text-gray-400">{p}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-surface-card border border-surface-border px-4 py-3 min-w-[180px] lg:min-w-0">
      {icon}
      <span className="text-sm text-gray-400 flex-1">{label}</span>
      <span className="text-sm font-bold text-white">{value}</span>
    </div>
  )
}
