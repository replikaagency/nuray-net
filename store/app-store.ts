'use client'

import { create } from 'zustand'
import type { AppState, Project, Task, Idea, Note, CalendarEvent, WeeklyFocus, DailyFocus, TaskStatus } from '@/lib/types'
import {
  seedProjects,
  seedTasks,
  seedIdeas,
  seedNotes,
  seedCalendarEvents,
  seedWeeklyFocus,
  seedDailyFocus,
} from '@/lib/seed-data'
import {
  isSupabaseConfigured,
  fetchAllData,
  upsertProject, deleteProjectDB,
  upsertTask, deleteTaskDB,
  upsertIdea, deleteIdeaDB,
  upsertNote, deleteNoteDB,
  upsertCalendarEvent, deleteCalendarEventDB,
  upsertWeeklyFocus,
} from '@/lib/dal'

const now = () => new Date().toISOString()

function genId(): string {
  return crypto.randomUUID()
}

// ─── Extended state (adds Supabase loading state) ─────────────────────

interface ExtendedAppState extends AppState {
  supabaseLoaded: boolean
  currentUserId: string
  setCurrentUserId: (id: string) => void
  initFromSupabase: () => Promise<void>
}

export const useAppStore = create<ExtendedAppState>((set, get) => ({
  // ─── Initial State (Seed Data — used until Supabase loads) ──────────
  projects: seedProjects,
  tasks: seedTasks,
  ideas: seedIdeas,
  notes: seedNotes,
  calendarEvents: seedCalendarEvents,
  weeklyFocus: seedWeeklyFocus,
  dailyFocus: seedDailyFocus,
  supabaseLoaded: false,
  currentUserId: '',

  setCurrentUserId: (id) => set({ currentUserId: id }),

  // ─── Load from Supabase ────────────────────────────────────────────
  initFromSupabase: async () => {
    if (!isSupabaseConfigured()) return
    const { currentUserId } = get()
    if (!currentUserId) return
    try {
      const data = await fetchAllData(currentUserId)
      // When Supabase is configured, always use DB data — even if empty.
      // A real user must never see seed data from another account.
      set({
        projects: data.projects,
        tasks: data.tasks,
        ideas: data.ideas,
        notes: data.notes,
        calendarEvents: data.calendarEvents,
        weeklyFocus: data.weeklyFocus,
        supabaseLoaded: true,
      })
    } catch (err) {
      console.error('[Store] initFromSupabase failed:', err)
      set({ supabaseLoaded: true })
    }
  },

  // ─── Projects ──────────────────────────────────────────────────────
  addProject: (p) => {
    const project = { ...p, ownerId: get().currentUserId, id: genId(), createdAt: now(), updatedAt: now() }
    set((s) => ({ projects: [...s.projects, project] }))
    if (isSupabaseConfigured()) upsertProject(project).catch((err) => console.error('[Store] addProject sync failed:', err))
  },

  updateProject: (id, updates) => {
    set((s) => ({
      projects: s.projects.map((p) =>
        p.id === id ? { ...p, ...updates, updatedAt: now() } : p
      ),
    }))
    const updated = get().projects.find((p) => p.id === id)
    if (updated && isSupabaseConfigured()) upsertProject(updated).catch((err) => console.error('[Store] updateProject sync failed:', err))
  },

  deleteProject: (id) => {
    set((s) => ({ projects: s.projects.filter((p) => p.id !== id) }))
    if (isSupabaseConfigured()) deleteProjectDB(id).catch((err) => console.error('[Store] deleteProject sync failed:', err))
  },

  // ─── Tasks ─────────────────────────────────────────────────────────
  addTask: (t) => {
    const task = { ...t, ownerId: get().currentUserId, id: genId(), createdAt: now(), updatedAt: now() }
    set((s) => ({ tasks: [...s.tasks, task] }))
    if (isSupabaseConfigured()) upsertTask(task).catch((err) => console.error('[Store] addTask sync failed:', err))
  },

  updateTask: (id, updates) => {
    set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === id ? { ...t, ...updates, updatedAt: now() } : t
      ),
    }))
    const updated = get().tasks.find((t) => t.id === id)
    if (updated && isSupabaseConfigured()) upsertTask(updated).catch((err) => console.error('[Store] updateTask sync failed:', err))
  },

  deleteTask: (id) => {
    set((s) => ({
      tasks: s.tasks.filter((t) => t.id !== id),
      dailyFocus: {
        ...s.dailyFocus,
        criticalTaskIds: s.dailyFocus.criticalTaskIds.filter((tid) => tid !== id),
        secondaryTaskIds: s.dailyFocus.secondaryTaskIds.filter((tid) => tid !== id),
      },
    }))
    if (isSupabaseConfigured()) deleteTaskDB(id).catch((err) => console.error('[Store] deleteTask sync failed:', err))
  },

  moveTask: (taskId, newStatus) => {
    set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === taskId ? { ...t, status: newStatus, updatedAt: now() } : t
      ),
    }))
    const updated = get().tasks.find((t) => t.id === taskId)
    if (updated && isSupabaseConfigured()) upsertTask(updated).catch((err) => console.error('[Store] moveTask sync failed:', err))
  },

  // ─── Ideas ─────────────────────────────────────────────────────────
  addIdea: (i) => {
    const idea = { ...i, ownerId: get().currentUserId, id: genId(), createdAt: now(), updatedAt: now() }
    set((s) => ({ ideas: [...s.ideas, idea] }))
    if (isSupabaseConfigured()) upsertIdea(idea).catch((err) => console.error('[Store] addIdea sync failed:', err))
  },

  updateIdea: (id, updates) => {
    set((s) => ({
      ideas: s.ideas.map((i) =>
        i.id === id ? { ...i, ...updates, updatedAt: now() } : i
      ),
    }))
    const updated = get().ideas.find((i) => i.id === id)
    if (updated && isSupabaseConfigured()) upsertIdea(updated).catch((err) => console.error('[Store] updateIdea sync failed:', err))
  },

  deleteIdea: (id) => {
    set((s) => ({ ideas: s.ideas.filter((i) => i.id !== id) }))
    if (isSupabaseConfigured()) deleteIdeaDB(id).catch((err) => console.error('[Store] deleteIdea sync failed:', err))
  },

  convertIdeaToProject: (ideaId) => {
    const idea = get().ideas.find((i) => i.id === ideaId)
    if (!idea) return
    const project: Project = {
      id: genId(),
      name: idea.title,
      description: idea.description ?? '',
      status: 'active',
      priority: idea.urgency === 'high' ? 'high' : 'medium',
      progress: 0,
      color: '#8B5CF6',
      nextAction: 'Definir MVP y primeros pasos',
      ownerId: idea.ownerId,
      createdAt: now(),
      updatedAt: now(),
    }
    set((s) => ({
      ideas: s.ideas.map((i) =>
        i.id === ideaId ? { ...i, status: 'converted' as const, updatedAt: now() } : i
      ),
      projects: [...s.projects, project],
    }))
    if (isSupabaseConfigured()) {
      const convertedIdea = get().ideas.find((i) => i.id === ideaId)
      if (convertedIdea) upsertIdea(convertedIdea)
      upsertProject(project)
    }
  },

  // ─── Notes ─────────────────────────────────────────────────────────
  addNote: (n) => {
    const note = { ...n, ownerId: get().currentUserId, id: genId(), createdAt: now(), updatedAt: now() }
    set((s) => ({ notes: [...s.notes, note] }))
    if (isSupabaseConfigured()) upsertNote(note).catch((err) => console.error('[Store] addNote sync failed:', err))
  },

  updateNote: (id, updates) => {
    set((s) => ({
      notes: s.notes.map((n) =>
        n.id === id ? { ...n, ...updates, updatedAt: now() } : n
      ),
    }))
    const updated = get().notes.find((n) => n.id === id)
    if (updated && isSupabaseConfigured()) upsertNote(updated).catch((err) => console.error('[Store] updateNote sync failed:', err))
  },

  deleteNote: (id) => {
    set((s) => ({ notes: s.notes.filter((n) => n.id !== id) }))
    if (isSupabaseConfigured()) deleteNoteDB(id).catch((err) => console.error('[Store] deleteNote sync failed:', err))
  },

  // ─── Calendar ──────────────────────────────────────────────────────
  addCalendarEvent: (e) => {
    const event = { ...e, ownerId: get().currentUserId, id: genId(), createdAt: now(), updatedAt: now() }
    set((s) => ({ calendarEvents: [...s.calendarEvents, event] }))
    if (isSupabaseConfigured()) upsertCalendarEvent(event).catch((err) => console.error('[Store] addCalendarEvent sync failed:', err))
  },

  updateCalendarEvent: (id, updates) => {
    set((s) => ({
      calendarEvents: s.calendarEvents.map((e) =>
        e.id === id ? { ...e, ...updates, updatedAt: now() } : e
      ),
    }))
    const updated = get().calendarEvents.find((e) => e.id === id)
    if (updated && isSupabaseConfigured()) upsertCalendarEvent(updated).catch((err) => console.error('[Store] updateCalendarEvent sync failed:', err))
  },

  deleteCalendarEvent: (id) => {
    set((s) => ({ calendarEvents: s.calendarEvents.filter((e) => e.id !== id) }))
    if (isSupabaseConfigured()) deleteCalendarEventDB(id).catch((err) => console.error('[Store] deleteCalendarEvent sync failed:', err))
  },

  // ─── Weekly Focus ──────────────────────────────────────────────────
  setWeeklyFocus: (wf) => {
    const existing = get().weeklyFocus.find((w) => w.weekStart === wf.weekStart)
    if (existing) {
      const updated = { ...existing, ...wf, ownerId: get().currentUserId, updatedAt: now() }
      set((s) => ({
        weeklyFocus: s.weeklyFocus.map((w) =>
          w.weekStart === wf.weekStart ? updated : w
        ),
      }))
      if (isSupabaseConfigured()) upsertWeeklyFocus(updated).catch((err) => console.error('[Store] setWeeklyFocus update sync failed:', err))
    } else {
      const created = { ...wf, ownerId: get().currentUserId, id: genId(), createdAt: now(), updatedAt: now() }
      set((s) => ({ weeklyFocus: [...s.weeklyFocus, created] }))
      if (isSupabaseConfigured()) upsertWeeklyFocus(created).catch((err) => console.error('[Store] setWeeklyFocus create sync failed:', err))
    }
  },

  updateWeeklyFocus: (id, updates) => {
    set((s) => ({
      weeklyFocus: s.weeklyFocus.map((w) =>
        w.id === id ? { ...w, ...updates, updatedAt: now() } : w
      ),
    }))
    const updated = get().weeklyFocus.find((w) => w.id === id)
    if (updated && isSupabaseConfigured()) upsertWeeklyFocus(updated).catch((err) => console.error('[Store] updateWeeklyFocus sync failed:', err))
  },

  // ─── Daily Focus ───────────────────────────────────────────────────
  setDailyFocus: (df) => set({ dailyFocus: df }),

  addCriticalTask: (taskId) => {
    const { dailyFocus } = get()
    if (dailyFocus.criticalTaskIds.includes(taskId)) return
    if (dailyFocus.criticalTaskIds.length >= 3) return // enforced max 3
    set((s) => ({
      dailyFocus: {
        ...s.dailyFocus,
        criticalTaskIds: [...s.dailyFocus.criticalTaskIds, taskId],
      },
    }))
  },

  removeCriticalTask: (taskId) =>
    set((s) => ({
      dailyFocus: {
        ...s.dailyFocus,
        criticalTaskIds: s.dailyFocus.criticalTaskIds.filter((id) => id !== taskId),
      },
    })),
}))
