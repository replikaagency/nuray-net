// ─── Core Entity Types ──────────────────────────────────────────────

export type ProjectStatus = 'active' | 'paused' | 'completed' | 'archived'
export type Priority = 'low' | 'medium' | 'high' | 'critical'
export type TaskStatus = 'ideas' | 'pending' | 'in_progress' | 'completed' | 'archived'
export type Difficulty = 'low' | 'medium' | 'high'
export type RevenuePotential = 'low' | 'medium' | 'high'
export type Urgency = 'low' | 'medium' | 'high'
export type MarketRelevance = 'spain' | 'global' | 'both'
export type IdeaRecommendation = 'execute_now' | 'validate_first' | 'low_priority'
export type IdeaStatus = 'new' | 'analyzing' | 'analyzed' | 'converted'

export interface Project {
  id: string
  name: string
  description: string
  status: ProjectStatus
  priority: Priority
  progress: number // 0–100
  deadline?: string
  color: string // hex
  nextAction?: string
  ownerId: string
  createdAt: string
  updatedAt: string
}

export interface Task {
  id: string
  title: string
  projectId?: string
  status: TaskStatus
  priority: Priority
  tags: string[]
  dueDate?: string
  description?: string
  isToday?: boolean
  isCritical?: boolean
  isSecondary?: boolean
  isAntiTask?: boolean
  ownerId: string
  createdAt: string
  updatedAt: string
}

export interface Idea {
  id: string
  title: string
  description?: string
  // Analysis results
  viabilityScore: number
  difficulty: Difficulty
  buildTime: number
  revenuePotential: RevenuePotential
  urgency: Urgency
  marketRelevance: MarketRelevance
  recommendation: IdeaRecommendation
  tags: string[]
  // V2: campos accionables
  practicalApplication?: string
  firstStep?: string
  keyRisks?: string[]
  effortHours?: number
  localRelevanceNote?: string
  status: IdeaStatus
  ownerId: string
  createdAt: string
  updatedAt: string
}

export interface Note {
  id: string
  title: string
  content: string
  tags: string[]
  ownerId: string
  createdAt: string
  updatedAt: string
}

export interface CalendarEvent {
  id: string
  title: string
  projectId?: string
  taskId?: string
  startTime: string // ISO datetime
  endTime: string // ISO datetime
  color?: string
  description?: string
  ownerId: string
  createdAt: string
  updatedAt: string
}

export interface WeeklyFocus {
  id: string
  weekStart: string // YYYY-MM-DD
  mainObjective: string
  top3Priorities: string[]
  mainProjectId?: string
  antiTasks: string[]
  notes?: string
  ownerId: string
  createdAt: string
  updatedAt: string
}

export interface DailyFocus {
  date: string // YYYY-MM-DD
  mainProjectId?: string
  criticalTaskIds: string[] // max 3 — enforced
  secondaryTaskIds: string[]
  antiTasks: string[]
}

// ─── Quick Add Parser Types ──────────────────────────────────────────

export type QuickAddType = 'task' | 'idea' | 'project' | 'note' | 'event'

export interface ParsedQuickAdd {
  type: QuickAddType
  content: string
  datetime?: Date
  projectHint?: string
  raw: string
}

// ─── Idea Analysis Types ─────────────────────────────────────────────

export interface IdeaAnalysis {
  viabilityScore: number        // 0–100 probabilidad de éxito
  difficulty: Difficulty
  buildTime: number             // días de desarrollo estimados
  revenuePotential: RevenuePotential
  urgency: Urgency
  marketRelevance: MarketRelevance
  recommendation: IdeaRecommendation
  tags: string[]
  // V2: campos accionables
  practicalApplication: string  // Cómo aplicarla concretamente
  firstStep: string             // Primera acción concreta
  keyRisks: string[]            // 2–3 riesgos principales
  effortHours: number           // horas totales estimadas
  localRelevanceNote: string    // Relevancia específica en el mercado
}

// ─── UI State Types ──────────────────────────────────────────────────

export interface AppState {
  projects: Project[]
  tasks: Task[]
  ideas: Idea[]
  notes: Note[]
  calendarEvents: CalendarEvent[]
  weeklyFocus: WeeklyFocus[]
  dailyFocus: DailyFocus

  // Actions – Projects
  addProject: (p: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateProject: (id: string, updates: Partial<Project>) => void
  deleteProject: (id: string) => void

  // Actions – Tasks
  addTask: (t: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateTask: (id: string, updates: Partial<Task>) => void
  deleteTask: (id: string) => void
  moveTask: (taskId: string, newStatus: TaskStatus) => void

  // Actions – Ideas
  addIdea: (i: Omit<Idea, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateIdea: (id: string, updates: Partial<Idea>) => void
  deleteIdea: (id: string) => void
  convertIdeaToProject: (ideaId: string) => void

  // Actions – Notes
  addNote: (n: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateNote: (id: string, updates: Partial<Note>) => void
  deleteNote: (id: string) => void

  // Actions – Calendar
  addCalendarEvent: (e: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateCalendarEvent: (id: string, updates: Partial<CalendarEvent>) => void
  deleteCalendarEvent: (id: string) => void

  // Actions – Weekly Focus
  setWeeklyFocus: (wf: Omit<WeeklyFocus, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateWeeklyFocus: (id: string, updates: Partial<WeeklyFocus>) => void

  // Actions – Daily Focus
  setDailyFocus: (df: DailyFocus) => void
  addCriticalTask: (taskId: string) => void // enforces max 3
  removeCriticalTask: (taskId: string) => void
}
