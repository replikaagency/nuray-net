'use client'

import { useState } from 'react'
import { useAppStore } from '@/store/app-store'
import type { CalendarEvent } from '@/lib/types'
import {
  format,
  startOfWeek,
  addDays,
  isSameDay,
  getHours,
  getMinutes,
  parseISO,
  addWeeks,
  subWeeks,
  differenceInMinutes,
} from 'date-fns'
import { es } from 'date-fns/locale'
import { ChevronLeft, ChevronRight, Plus, Clock } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils/cn'
import { Modal } from '@/components/ui/Modal'

// Larger values = more readable calendar
const HOUR_START = 7
const HOUR_END = 22
const HOURS = Array.from({ length: HOUR_END - HOUR_START }, (_, i) => HOUR_START + i)
const HOUR_HEIGHT = 88 // increased from 64 for better readability

export function WeeklyCalendar() {
  const { calendarEvents, projects, addCalendarEvent, deleteCalendarEvent, currentUserId } = useAppStore()
  const [currentWeek, setCurrentWeek] = useState(new Date())
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [newEventModal, setNewEventModal] = useState(false)
  const [newEventData, setNewEventData] = useState({
    title: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    start: '09:00',
    end: '10:00',
    projectId: '',
    description: '',
  })

  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 })
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
  const today = new Date()

  function getEventsForDay(day: Date) {
    return calendarEvents.filter((e) => isSameDay(parseISO(e.startTime), day))
  }

  function getEventStyle(event: CalendarEvent): { top: number; height: number } {
    const start = parseISO(event.startTime)
    const end = parseISO(event.endTime)
    const startMinutes = (getHours(start) - HOUR_START) * 60 + getMinutes(start)
    const durationMinutes = Math.max(differenceInMinutes(end, start), 30)
    return {
      top: (startMinutes / 60) * HOUR_HEIGHT,
      height: Math.max((durationMinutes / 60) * HOUR_HEIGHT, 36),
    }
  }

  function handleCreateEvent() {
    if (!newEventData.title || !newEventData.date) return
    const startTime = new Date(`${newEventData.date}T${newEventData.start}`).toISOString()
    const endTime = new Date(`${newEventData.date}T${newEventData.end}`).toISOString()
    addCalendarEvent({
      title: newEventData.title,
      startTime,
      endTime,
      projectId: newEventData.projectId || undefined,
      description: newEventData.description || undefined,
      color: projects.find((p) => p.id === newEventData.projectId)?.color,
      ownerId: currentUserId,
    })
    setNewEventModal(false)
    setNewEventData({ title: '', date: format(new Date(), 'yyyy-MM-dd'), start: '09:00', end: '10:00', projectId: '', description: '' })
  }

  const activeProjects = projects.filter((p) => p.status === 'active')

  return (
    <div className="flex flex-col h-full">
      {/* ── Navigation bar ── */}
      <div className="flex items-center justify-between mb-5 flex-shrink-0">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => setCurrentWeek(subWeeks(currentWeek, 1))}>
            <ChevronLeft size={16} />
          </Button>
          <h2 className="text-base font-semibold text-white capitalize min-w-[280px] text-center">
            {format(weekStart, "d 'de' MMMM", { locale: es })} —{' '}
            {format(addDays(weekStart, 6), "d 'de' MMMM yyyy", { locale: es })}
          </h2>
          <Button variant="ghost" size="icon" onClick={() => setCurrentWeek(addWeeks(currentWeek, 1))}>
            <ChevronRight size={16} />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentWeek(new Date())}
            className="ml-1"
          >
            Hoy
          </Button>
        </div>
        <Button variant="primary" size="sm" onClick={() => setNewEventModal(true)}>
          <Plus size={14} /> Nuevo Bloque
        </Button>
      </div>

      {/* ── Calendar grid ── */}
      <div className="flex-1 overflow-auto rounded-xl border border-surface-border bg-surface-card">
        {/* Day headers — sticky */}
        <div className="flex border-b border-surface-border sticky top-0 bg-surface-card z-20">
          {/* Time column spacer */}
          <div className="w-20 flex-shrink-0 border-r border-surface-border" />
          {days.map((day) => {
            const isToday = isSameDay(day, today)
            const dayEvents = getEventsForDay(day).length
            return (
              <div
                key={day.toISOString()}
                className={cn(
                  'flex-1 flex flex-col items-center py-3 border-r border-surface-border last:border-r-0',
                  isToday && 'bg-brand-purple/[0.06]'
                )}
              >
                <p className={cn(
                  'text-xs font-medium uppercase tracking-widest',
                  isToday ? 'text-brand-purple' : 'text-gray-600'
                )}>
                  {format(day, 'EEE', { locale: es })}
                </p>
                <div className={cn(
                  'w-9 h-9 flex items-center justify-center rounded-full mt-1 text-lg font-bold',
                  isToday ? 'bg-brand-purple text-white' : 'text-gray-300'
                )}>
                  {format(day, 'd')}
                </div>
                {dayEvents > 0 && (
                  <div className="flex gap-0.5 mt-1">
                    {Array.from({ length: Math.min(dayEvents, 4) }).map((_, i) => (
                      <div key={i} className="w-1 h-1 rounded-full bg-brand-purple/60" />
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Time grid */}
        <div className="flex">
          {/* Hour labels */}
          <div className="w-20 flex-shrink-0 border-r border-surface-border">
            {HOURS.map((hour) => (
              <div
                key={hour}
                className="flex items-start justify-end pr-3 pt-2 border-b border-surface-border/40"
                style={{ height: HOUR_HEIGHT }}
              >
                <span className={cn(
                  'text-xs font-mono tabular-nums leading-none',
                  hour === new Date().getHours() && isSameDay(new Date(), new Date())
                    ? 'text-red-400 font-bold'
                    : 'text-gray-600'
                )}>
                  {String(hour).padStart(2, '0')}:00
                </span>
              </div>
            ))}
          </div>

          {/* Day columns */}
          {days.map((day) => {
            const dayEvents = getEventsForDay(day)
            const isToday = isSameDay(day, today)

            return (
              <div
                key={day.toISOString()}
                className={cn(
                  'flex-1 relative border-r border-surface-border last:border-r-0',
                  isToday && 'bg-brand-purple/[0.02]'
                )}
                style={{ height: HOURS.length * HOUR_HEIGHT }}
              >
                {/* Hour lines */}
                {HOURS.map((hour) => (
                  <div
                    key={hour}
                    className="absolute left-0 right-0 border-b border-surface-border/30"
                    style={{ top: (hour - HOUR_START) * HOUR_HEIGHT, height: HOUR_HEIGHT }}
                  />
                ))}

                {/* Half-hour lines (lighter) */}
                {HOURS.map((hour) => (
                  <div
                    key={`half-${hour}`}
                    className="absolute left-0 right-0 border-b border-surface-border/15"
                    style={{ top: (hour - HOUR_START) * HOUR_HEIGHT + HOUR_HEIGHT / 2 }}
                  />
                ))}

                {/* Events */}
                {dayEvents.map((event) => {
                  const { top, height } = getEventStyle(event)
                  const project = projects.find((p) => p.id === event.projectId)
                  const color = event.color ?? project?.color ?? '#8B5CF6'
                  const startStr = format(parseISO(event.startTime), 'HH:mm')
                  const endStr = format(parseISO(event.endTime), 'HH:mm')

                  return (
                    <button
                      key={event.id}
                      className="absolute left-1.5 right-1.5 rounded-lg px-2.5 py-2 text-left overflow-hidden hover:brightness-110 transition-all z-10 group"
                      style={{
                        top,
                        height,
                        backgroundColor: `${color}22`,
                        borderLeft: `3px solid ${color}`,
                        borderTop: `1px solid ${color}30`,
                      }}
                      onClick={() => setSelectedEvent(event)}
                    >
                      {/* Event title */}
                      <p className="text-sm font-semibold leading-tight truncate" style={{ color }}>
                        {event.title}
                      </p>
                      {/* Time — always visible if enough height */}
                      {height >= 44 && (
                        <div className="flex items-center gap-1 mt-1" style={{ color: `${color}99` }}>
                          <Clock size={10} />
                          <span className="text-[11px] font-mono">{startStr} – {endStr}</span>
                        </div>
                      )}
                      {/* Project name */}
                      {height >= 60 && project && (
                        <p className="text-[11px] mt-1 opacity-60 truncate" style={{ color }}>
                          {project.name}
                        </p>
                      )}
                    </button>
                  )
                })}

                {/* Current time indicator */}
                {isToday && (() => {
                  const now = new Date()
                  const topPx = ((getHours(now) - HOUR_START) * 60 + getMinutes(now)) / 60 * HOUR_HEIGHT
                  if (topPx < 0 || topPx > HOURS.length * HOUR_HEIGHT) return null
                  return (
                    <div
                      className="absolute left-0 right-0 flex items-center z-20 pointer-events-none"
                      style={{ top: topPx }}
                    >
                      <div className="w-2.5 h-2.5 rounded-full bg-red-500 -ml-1.5 shadow-lg shadow-red-500/50" />
                      <div className="flex-1 h-px bg-red-500/70" />
                    </div>
                  )
                })()}
              </div>
            )
          })}
        </div>
      </div>

      {/* ── Event detail modal ── */}
      {selectedEvent && (
        <Modal open={!!selectedEvent} onClose={() => setSelectedEvent(null)} title={selectedEvent.title} size="sm">
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-xs text-gray-500 uppercase block mb-1">Inicio</span>
                <p className="text-sm text-white font-mono">
                  {format(parseISO(selectedEvent.startTime), 'HH:mm')}
                </p>
              </div>
              <div>
                <span className="text-xs text-gray-500 uppercase block mb-1">Fin</span>
                <p className="text-sm text-white font-mono">
                  {format(parseISO(selectedEvent.endTime), 'HH:mm')}
                </p>
              </div>
            </div>
            <div>
              <span className="text-xs text-gray-500 uppercase block mb-1">Fecha</span>
              <p className="text-sm text-white capitalize">
                {format(parseISO(selectedEvent.startTime), 'EEEE d MMMM yyyy', { locale: es })}
              </p>
            </div>
            {selectedEvent.description && (
              <div>
                <span className="text-xs text-gray-500 uppercase block mb-1">Descripción</span>
                <p className="text-sm text-gray-300">{selectedEvent.description}</p>
              </div>
            )}
            {selectedEvent.projectId && (
              <div>
                <span className="text-xs text-gray-500 uppercase block mb-1">Proyecto</span>
                <div className="flex items-center gap-2">
                  <div
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: projects.find((p) => p.id === selectedEvent.projectId)?.color }}
                  />
                  <p className="text-sm text-white">
                    {projects.find((p) => p.id === selectedEvent.projectId)?.name}
                  </p>
                </div>
              </div>
            )}
            <div className="flex justify-end pt-2">
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  deleteCalendarEvent(selectedEvent.id)
                  setSelectedEvent(null)
                }}
              >
                Eliminar evento
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* ── New event modal ── */}
      <Modal open={newEventModal} onClose={() => setNewEventModal(false)} title="Nuevo Bloque de Tiempo" size="sm">
        <div className="space-y-4">
          <FormField label="Título del bloque">
            <input
              autoFocus
              value={newEventData.title}
              onChange={(e) => setNewEventData((d) => ({ ...d, title: e.target.value }))}
              onKeyDown={(e) => { if (e.key === 'Enter') handleCreateEvent() }}
              className={inputCls}
              placeholder="Deep work: landing page, Call con cliente..."
            />
          </FormField>
          <FormField label="Fecha">
            <input
              type="date"
              value={newEventData.date}
              onChange={(e) => setNewEventData((d) => ({ ...d, date: e.target.value }))}
              className={inputCls}
            />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Inicio">
              <input type="time" value={newEventData.start} onChange={(e) => setNewEventData((d) => ({ ...d, start: e.target.value }))} className={inputCls} />
            </FormField>
            <FormField label="Fin">
              <input type="time" value={newEventData.end} onChange={(e) => setNewEventData((d) => ({ ...d, end: e.target.value }))} className={inputCls} />
            </FormField>
          </div>
          <FormField label="Proyecto (opcional)">
            <select
              value={newEventData.projectId}
              onChange={(e) => setNewEventData((d) => ({ ...d, projectId: e.target.value }))}
              className={inputCls}
            >
              <option value="">Sin proyecto</option>
              {activeProjects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </FormField>
          <FormField label="Notas (opcional)">
            <input
              value={newEventData.description}
              onChange={(e) => setNewEventData((d) => ({ ...d, description: e.target.value }))}
              className={inputCls}
              placeholder="¿Qué vas a conseguir en este bloque?"
            />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setNewEventModal(false)}>Cancelar</Button>
            <Button variant="primary" size="sm" onClick={handleCreateEvent} disabled={!newEventData.title}>
              Crear bloque
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

const inputCls = 'w-full bg-surface-muted border border-surface-border rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-brand-purple transition-colors'

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs text-gray-500 uppercase tracking-wider block mb-1.5">{label}</label>
      {children}
    </div>
  )
}
