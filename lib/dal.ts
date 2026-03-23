/**
 * Data Access Layer — Nuray Net
 *
 * Handles DB ↔ TypeScript type mapping (snake_case ↔ camelCase).
 * All functions are no-ops if Supabase is not configured.
 * Use from browser context only (client component / client-side hooks).
 */

import { createClient } from '@/lib/supabase/client'
import { isSupabaseConfigured as checkSupabaseEnv } from '@/lib/supabase/is-configured'
import type {
  Project, Task, Idea, Note, CalendarEvent, WeeklyFocus,
  ProjectStatus, Priority, TaskStatus, Difficulty, RevenuePotential,
  Urgency, MarketRelevance, IdeaRecommendation, IdeaStatus,
} from '@/lib/types'

// ─── Guard ───────────────────────────────────────────────────────────

export function isSupabaseConfigured(): boolean {
  return checkSupabaseEnv()
}

function db() {
  return createClient()
}

// ─── Row mappers: DB → TS ─────────────────────────────────────────────

function rowToProject(r: Record<string, unknown>): Project {
  return {
    id: r.id as string,
    name: r.name as string,
    description: (r.description as string) ?? '',
    status: r.status as ProjectStatus,
    priority: r.priority as Priority,
    progress: r.progress as number,
    deadline: r.deadline as string | undefined,
    color: r.color as string,
    nextAction: r.next_action as string | undefined,
    ownerId: r.owner_id as string,
    createdAt: r.created_at as string,
    updatedAt: r.updated_at as string,
  }
}

function rowToTask(r: Record<string, unknown>): Task {
  return {
    id: r.id as string,
    title: r.title as string,
    projectId: r.project_id as string | undefined,
    status: r.status as TaskStatus,
    priority: r.priority as Priority,
    tags: (r.tags as string[]) ?? [],
    dueDate: r.due_date as string | undefined,
    description: r.description as string | undefined,
    isToday: (r.is_today as boolean) ?? false,
    isCritical: (r.is_critical as boolean) ?? false,
    isSecondary: (r.is_secondary as boolean) ?? false,
    isAntiTask: (r.is_anti_task as boolean) ?? false,
    ownerId: r.owner_id as string,
    createdAt: r.created_at as string,
    updatedAt: r.updated_at as string,
  }
}

function rowToIdea(r: Record<string, unknown>): Idea {
  return {
    id: r.id as string,
    title: r.title as string,
    description: r.description as string | undefined,
    viabilityScore: (r.viability_score as number) ?? 0,
    difficulty: r.difficulty as Difficulty,
    buildTime: (r.build_time as number) ?? 14,
    revenuePotential: r.revenue_potential as RevenuePotential,
    urgency: r.urgency as Urgency,
    marketRelevance: r.market_relevance as MarketRelevance,
    recommendation: r.recommendation as IdeaRecommendation,
    tags: (r.tags as string[]) ?? [],
    practicalApplication: r.practical_application as string | undefined,
    firstStep: r.first_step as string | undefined,
    keyRisks: r.key_risks as string[] | undefined,
    effortHours: r.effort_hours as number | undefined,
    localRelevanceNote: r.local_relevance_note as string | undefined,
    status: r.status as IdeaStatus,
    ownerId: r.owner_id as string,
    createdAt: r.created_at as string,
    updatedAt: r.updated_at as string,
  }
}

function rowToNote(r: Record<string, unknown>): Note {
  return {
    id: r.id as string,
    title: r.title as string,
    content: (r.content as string) ?? '',
    tags: (r.tags as string[]) ?? [],
    ownerId: r.owner_id as string,
    createdAt: r.created_at as string,
    updatedAt: r.updated_at as string,
  }
}

function rowToCalendarEvent(r: Record<string, unknown>): CalendarEvent {
  return {
    id: r.id as string,
    title: r.title as string,
    projectId: r.project_id as string | undefined,
    taskId: r.task_id as string | undefined,
    startTime: r.start_time as string,
    endTime: r.end_time as string,
    color: r.color as string | undefined,
    description: r.description as string | undefined,
    ownerId: r.owner_id as string,
    createdAt: r.created_at as string,
    updatedAt: r.updated_at as string,
  }
}

function rowToWeeklyFocus(r: Record<string, unknown>): WeeklyFocus {
  return {
    id: r.id as string,
    weekStart: r.week_start as string,
    mainObjective: (r.main_objective as string) ?? '',
    top3Priorities: (r.top3_priorities as string[]) ?? [],
    mainProjectId: r.main_project_id as string | undefined,
    antiTasks: (r.anti_tasks as string[]) ?? [],
    notes: r.notes as string | undefined,
    ownerId: r.owner_id as string,
    createdAt: r.created_at as string,
    updatedAt: r.updated_at as string,
  }
}

// ─── Fetch all ────────────────────────────────────────────────────────

export async function fetchAllData(ownerId: string) {
  const client = db()
  const [projects, tasks, ideas, notes, calendarEvents, weeklyFocus] = await Promise.all([
    client.from('projects').select('*').eq('owner_id', ownerId).order('created_at'),
    client.from('tasks').select('*').eq('owner_id', ownerId).order('created_at'),
    client.from('ideas').select('*').eq('owner_id', ownerId).order('created_at'),
    client.from('notes').select('*').eq('owner_id', ownerId).order('created_at'),
    client.from('calendar_events').select('*').eq('owner_id', ownerId).order('start_time'),
    client.from('weekly_focus').select('*').eq('owner_id', ownerId).order('week_start', { ascending: false }),
  ])

  return {
    projects: (projects.data ?? []).map(rowToProject),
    tasks: (tasks.data ?? []).map(rowToTask),
    ideas: (ideas.data ?? []).map(rowToIdea),
    notes: (notes.data ?? []).map(rowToNote),
    calendarEvents: (calendarEvents.data ?? []).map(rowToCalendarEvent),
    weeklyFocus: (weeklyFocus.data ?? []).map(rowToWeeklyFocus),
  }
}

// ─── Projects ─────────────────────────────────────────────────────────

export async function upsertProject(p: Project): Promise<void> {
  const { error } = await db().from('projects').upsert({
    id: p.id,
    owner_id: p.ownerId,
    name: p.name,
    description: p.description,
    status: p.status,
    priority: p.priority,
    progress: p.progress,
    deadline: p.deadline ?? null,
    color: p.color,
    next_action: p.nextAction ?? null,
  })
  if (error) {
    console.error('[DAL] upsertProject:', error.message)
    throw new Error(error.message)
  }
}

export async function deleteProjectDB(id: string): Promise<void> {
  const { error } = await db().from('projects').delete().eq('id', id)
  if (error) {
    console.error('[DAL] deleteProject:', error.message)
    throw new Error(error.message)
  }
}

// ─── Tasks ────────────────────────────────────────────────────────────

export async function upsertTask(t: Task): Promise<void> {
  const { error } = await db().from('tasks').upsert({
    id: t.id,
    owner_id: t.ownerId,
    project_id: t.projectId ?? null,
    title: t.title,
    description: t.description ?? null,
    status: t.status,
    priority: t.priority,
    tags: t.tags,
    due_date: t.dueDate ?? null,
    is_today: t.isToday ?? false,
    is_critical: t.isCritical ?? false,
    is_secondary: t.isSecondary ?? false,
    is_anti_task: t.isAntiTask ?? false,
  })
  if (error) {
    console.error('[DAL] upsertTask:', error.message)
    throw new Error(error.message)
  }
}

export async function deleteTaskDB(id: string): Promise<void> {
  const { error } = await db().from('tasks').delete().eq('id', id)
  if (error) {
    console.error('[DAL] deleteTask:', error.message)
    throw new Error(error.message)
  }
}

// ─── Ideas ────────────────────────────────────────────────────────────

export async function upsertIdea(i: Idea): Promise<void> {
  const { error } = await db().from('ideas').upsert({
    id: i.id,
    owner_id: i.ownerId,
    title: i.title,
    description: i.description ?? null,
    viability_score: i.viabilityScore,
    difficulty: i.difficulty,
    build_time: i.buildTime,
    revenue_potential: i.revenuePotential,
    urgency: i.urgency,
    market_relevance: i.marketRelevance,
    recommendation: i.recommendation,
    tags: i.tags,
    status: i.status,
    // V2 fields — stored as JSONB/text in a migration (see schema note)
    practical_application: i.practicalApplication ?? null,
    first_step: i.firstStep ?? null,
    key_risks: i.keyRisks ?? null,
    effort_hours: i.effortHours ?? null,
    local_relevance_note: i.localRelevanceNote ?? null,
  })
  if (error) {
    console.error('[DAL] upsertIdea:', error.message)
    throw new Error(error.message)
  }
}

export async function deleteIdeaDB(id: string): Promise<void> {
  const { error } = await db().from('ideas').delete().eq('id', id)
  if (error) {
    console.error('[DAL] deleteIdea:', error.message)
    throw new Error(error.message)
  }
}

// ─── Notes ────────────────────────────────────────────────────────────

export async function upsertNote(n: Note): Promise<void> {
  const { error } = await db().from('notes').upsert({
    id: n.id,
    owner_id: n.ownerId,
    title: n.title,
    content: n.content,
    tags: n.tags,
  })
  if (error) {
    console.error('[DAL] upsertNote:', error.message)
    throw new Error(error.message)
  }
}

export async function deleteNoteDB(id: string): Promise<void> {
  const { error } = await db().from('notes').delete().eq('id', id)
  if (error) {
    console.error('[DAL] deleteNote:', error.message)
    throw new Error(error.message)
  }
}

// ─── Calendar Events ──────────────────────────────────────────────────

export async function upsertCalendarEvent(e: CalendarEvent): Promise<void> {
  const { error } = await db().from('calendar_events').upsert({
    id: e.id,
    owner_id: e.ownerId,
    project_id: e.projectId ?? null,
    task_id: e.taskId ?? null,
    title: e.title,
    description: e.description ?? null,
    start_time: e.startTime,
    end_time: e.endTime,
    color: e.color ?? null,
  })
  if (error) {
    console.error('[DAL] upsertCalendarEvent:', error.message)
    throw new Error(error.message)
  }
}

export async function deleteCalendarEventDB(id: string): Promise<void> {
  const { error } = await db().from('calendar_events').delete().eq('id', id)
  if (error) {
    console.error('[DAL] deleteCalendarEvent:', error.message)
    throw new Error(error.message)
  }
}

// ─── Weekly Focus ─────────────────────────────────────────────────────

export async function upsertWeeklyFocus(wf: WeeklyFocus): Promise<void> {
  const { error } = await db().from('weekly_focus').upsert({
    id: wf.id,
    owner_id: wf.ownerId,
    week_start: wf.weekStart,
    main_objective: wf.mainObjective,
    top3_priorities: wf.top3Priorities,
    main_project_id: wf.mainProjectId ?? null,
    anti_tasks: wf.antiTasks,
    notes: wf.notes ?? null,
  }, { onConflict: 'owner_id,week_start' })
  if (error) {
    console.error('[DAL] upsertWeeklyFocus:', error.message)
    throw new Error(error.message)
  }
}
