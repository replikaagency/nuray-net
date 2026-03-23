'use client'

import { useState, useMemo } from 'react'
import { useAppStore } from '@/store/app-store'
import { Button } from '@/components/ui/Button'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { Target, X, Save, CheckCircle2, ChevronLeft, ChevronRight, CheckSquare, Square } from 'lucide-react'
import { format, startOfWeek, addDays, subWeeks } from 'date-fns'
import { es } from 'date-fns/locale'
import { cn } from '@/lib/utils/cn'

const inputClass = 'flex-1 bg-surface-muted border border-surface-border rounded-lg px-3 py-2.5 min-h-[44px] text-sm text-white outline-none focus:border-brand-purple w-full transition-colors'
const textareaClass = 'w-full bg-surface-muted border border-surface-border rounded-lg px-3 py-2.5 text-sm text-white outline-none focus:border-brand-purple resize-none transition-colors'

export default function WeeklyFocusPage() {
  const { weeklyFocus, projects, tasks, setWeeklyFocus, updateWeeklyFocus } = useAppStore()
  const today = new Date()
  const weekStart = startOfWeek(today, { weekStartsOn: 1 })
  const weekStartStr = format(weekStart, 'yyyy-MM-dd')
  const prevWeekStart = format(subWeeks(weekStart, 1), 'yyyy-MM-dd')

  const current = weeklyFocus.find((w) => w.weekStart === weekStartStr) ?? weeklyFocus[0]
  const previousWeek = weeklyFocus.find((w) => w.weekStart === prevWeekStart)

  const [editing, setEditing] = useState(!current)
  const [form, setForm] = useState({
    mainObjective: current?.mainObjective ?? '',
    top3Priorities: current?.top3Priorities?.length === 3
      ? current.top3Priorities
      : [...(current?.top3Priorities ?? []), '', '', ''].slice(0, 3),
    mainProjectId: current?.mainProjectId ?? '',
    antiTasks: current?.antiTasks?.length === 3
      ? current.antiTasks
      : [...(current?.antiTasks ?? []), '', '', ''].slice(0, 3),
    notes: current?.notes ?? '',
  })
  const [saved, setSaved] = useState(false)

  // Priority completion state (local, tracks checkbox per priority)
  const [priorityDone, setPriorityDone] = useState<boolean[]>(() => [false, false, false])

  function handleSave() {
    setWeeklyFocus({
      weekStart: weekStartStr,
      mainObjective: form.mainObjective,
      top3Priorities: form.top3Priorities.filter(Boolean),
      mainProjectId: form.mainProjectId || undefined,
      antiTasks: form.antiTasks.filter(Boolean),
      notes: form.notes || undefined,
      ownerId: 'seed-user-1',
    })
    setEditing(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const activeProjects = projects.filter((p) => p.status === 'active')
  const mainProject = activeProjects.find((p) => p.id === (editing ? form.mainProjectId : current?.mainProjectId))

  const weekRange = `${format(weekStart, 'd MMM', { locale: es })} — ${format(addDays(weekStart, 6), "d MMM yyyy", { locale: es })}`
  const prevWeekRange = `${format(subWeeks(weekStart, 1), 'd MMM', { locale: es })} — ${format(addDays(subWeeks(weekStart, 1), 6), "d MMM yyyy", { locale: es })}`

  // Progress this week: ratio of completed priorities
  const activePriorities = (current?.top3Priorities ?? []).filter(Boolean)
  const completedPriorities = priorityDone.filter((v, i) => v && i < activePriorities.length).length
  const weekProgress = activePriorities.length > 0 ? Math.round((completedPriorities / activePriorities.length) * 100) : 0

  // Tasks for this week's main project
  const projectTasks = useMemo(() => {
    if (!current?.mainProjectId) return []
    return tasks.filter((t) => t.projectId === current.mainProjectId && t.status !== 'archived')
  }, [tasks, current?.mainProjectId])

  const completedProjectTasks = projectTasks.filter((t) => t.status === 'completed').length

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Weekly Focus</h1>
          <p className="text-sm text-gray-500 mt-1 capitalize">{weekRange}</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {saved && (
            <span className="flex items-center gap-1.5 text-emerald-400 text-sm">
              <CheckCircle2 size={14} /> Guardado
            </span>
          )}
          {editing ? (
            <>
              <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>Cancelar</Button>
              <Button variant="primary" size="sm" onClick={handleSave} className="gap-1.5 min-h-[44px]">
                <Save size={14} /> Guardar semana
              </Button>
            </>
          ) : (
            <Button variant="outline" size="sm" onClick={() => setEditing(true)} className="min-h-[44px]">
              Editar semana
            </Button>
          )}
        </div>
      </div>

      <div className="space-y-6">
        {/* ── PROGRESO SEMANAL ── */}
        {!editing && activePriorities.length > 0 && (
          <section className="rounded-xl bg-surface-card border border-surface-border p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest">📊 Progreso de la semana</h2>
              <span className="text-sm font-bold text-white">{completedPriorities}/{activePriorities.length}</span>
            </div>
            <ProgressBar value={weekProgress} size="md" showLabel />
          </section>
        )}

        {/* ── OBJETIVO PRINCIPAL ── */}
        <Section label="🎯 Objetivo Principal de la Semana">
          {editing ? (
            <textarea
              value={form.mainObjective}
              onChange={(e) => setForm((f) => ({ ...f, mainObjective: e.target.value }))}
              className={`${textareaClass} h-20`}
              placeholder="¿Cuál es el resultado concreto que defines como éxito esta semana?"
            />
          ) : (
            <div className="rounded-xl bg-brand-purple/10 border border-brand-purple/20 p-5">
              <div className="flex items-start gap-2">
                <Target size={18} className="text-brand-purple mt-0.5 flex-shrink-0" />
                <p className="text-white font-semibold text-lg leading-snug">
                  {current?.mainObjective || <span className="text-gray-600">Sin objetivo definido — haz click en Editar semana</span>}
                </p>
              </div>
            </div>
          )}
        </Section>

        {/* ── TOP 3 PRIORIDADES ── */}
        <Section label="⚡ Top 3 Prioridades">
          {editing ? (
            <div className="space-y-2">
              {form.top3Priorities.map((p, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-brand-purple font-mono text-sm w-5">{i + 1}.</span>
                  <input
                    value={p}
                    onChange={(e) => {
                      const updated = [...form.top3Priorities]
                      updated[i] = e.target.value
                      setForm((f) => ({ ...f, top3Priorities: updated }))
                    }}
                    className={inputClass}
                    placeholder={`Prioridad ${i + 1}`}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {activePriorities.length > 0 ? (
                activePriorities.map((p, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      const updated = [...priorityDone]
                      updated[i] = !updated[i]
                      setPriorityDone(updated)
                    }}
                    className={cn(
                      'w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all text-left min-h-[44px]',
                      priorityDone[i]
                        ? 'bg-emerald-950/20 border-emerald-900/30'
                        : 'bg-surface-card border-surface-border hover:border-brand-purple/30'
                    )}
                  >
                    {priorityDone[i]
                      ? <CheckSquare size={16} className="text-emerald-400 flex-shrink-0" />
                      : <Square size={16} className="text-gray-600 flex-shrink-0" />
                    }
                    <span className={cn('text-sm flex-1', priorityDone[i] ? 'line-through text-gray-500' : 'text-white')}>
                      {p}
                    </span>
                    <span className="text-xs text-brand-purple font-mono">{i + 1}</span>
                  </button>
                ))
              ) : (
                <EmptyState label="No hay prioridades definidas" />
              )}
            </div>
          )}
        </Section>

        {/* ── PROYECTO PRINCIPAL ── */}
        <Section label="📂 Proyecto Principal de la Semana">
          {editing ? (
            <select
              value={form.mainProjectId}
              onChange={(e) => setForm((f) => ({ ...f, mainProjectId: e.target.value }))}
              className={inputClass}
            >
              <option value="">Sin proyecto principal</option>
              {activeProjects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          ) : mainProject ? (
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl border bg-surface-card" style={{ borderColor: `${mainProject.color}30` }}>
              <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: mainProject.color }} />
              <span className="text-white font-medium flex-1">{mainProject.name}</span>
              {projectTasks.length > 0 && (
                <span className="text-xs text-gray-500 font-mono">
                  {completedProjectTasks}/{projectTasks.length} tareas
                </span>
              )}
            </div>
          ) : (
            <EmptyState label="Sin proyecto asignado" />
          )}
        </Section>

        {/* ── ANTI-TAREAS ── */}
        <Section label="🚫 Anti-tareas (lo que NO harás esta semana)">
          {editing ? (
            <div className="space-y-2">
              {form.antiTasks.map((t, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="text-red-500 text-sm">✗</span>
                  <input
                    value={t}
                    onChange={(e) => {
                      const updated = [...form.antiTasks]
                      updated[i] = e.target.value
                      setForm((f) => ({ ...f, antiTasks: updated }))
                    }}
                    className={inputClass}
                    placeholder={`Anti-tarea ${i + 1}`}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl bg-red-950/20 border border-red-900/30 p-4 space-y-2">
              {current?.antiTasks?.filter(Boolean).length ? (
                current.antiTasks.filter(Boolean).map((t, i) => (
                  <div key={i} className="flex items-center gap-2.5 text-red-400/80">
                    <X size={14} className="flex-shrink-0" />
                    <span className="text-sm">{t}</span>
                  </div>
                ))
              ) : (
                <span className="text-gray-600 text-sm">Sin anti-tareas definidas</span>
              )}
            </div>
          )}
        </Section>

        {/* ── NOTAS ── */}
        <Section label="📝 Notas de contexto">
          {editing ? (
            <textarea
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              className={`${textareaClass} h-28`}
              placeholder="Contexto adicional, decisiones importantes, por qué esta semana importa..."
            />
          ) : current?.notes ? (
            <div className="rounded-xl bg-surface-card border border-surface-border p-4">
              <p className="text-sm text-gray-400 leading-relaxed whitespace-pre-wrap">{current.notes}</p>
            </div>
          ) : (
            <EmptyState label="Sin notas adicionales" />
          )}
        </Section>

        {/* ── SEMANA ANTERIOR ── */}
        {previousWeek && (
          <section className="rounded-xl bg-surface-muted border border-surface-border/50 p-5 mt-8">
            <h2 className="text-xs font-semibold text-gray-600 uppercase tracking-widest mb-3">
              📆 Semana anterior — {prevWeekRange}
            </h2>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-gray-600 mb-1">Objetivo</p>
                <p className="text-sm text-gray-400 font-medium">
                  {previousWeek.mainObjective || <span className="italic text-gray-700">Sin objetivo registrado</span>}
                </p>
              </div>
              {previousWeek.top3Priorities?.length > 0 && (
                <div>
                  <p className="text-xs text-gray-600 mb-1">Prioridades</p>
                  <div className="space-y-1">
                    {previousWeek.top3Priorities.map((p, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-gray-500">
                        <span className="text-gray-700 font-mono">{i + 1}.</span>
                        {p}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">{label}</h2>
      {children}
    </div>
  )
}

function EmptyState({ label }: { label: string }) {
  return (
    <div className="rounded-xl border border-dashed border-surface-border p-4 text-center text-sm text-gray-600">
      {label}
    </div>
  )
}
