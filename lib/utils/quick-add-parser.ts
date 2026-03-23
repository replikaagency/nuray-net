import { addDays, setHours, setMinutes, parseISO, startOfToday } from 'date-fns'
import type { ParsedQuickAdd, QuickAddType } from '@/lib/types'

// ─── Type prefix patterns ────────────────────────────────────────────

const TYPE_PATTERNS: Array<{ patterns: string[]; type: QuickAddType }> = [
  { patterns: ['idea:', 'idea '], type: 'idea' },
  { patterns: ['tarea:', 'task:', 'tarea ', 'task '], type: 'task' },
  { patterns: ['proyecto:', 'project:', 'proyecto ', 'project '], type: 'project' },
  { patterns: ['nota:', 'note:', 'nota ', 'note '], type: 'note' },
]

// ─── Time parsing ────────────────────────────────────────────────────

function parseRelativeDate(input: string): Date | undefined {
  const lower = input.toLowerCase()
  const today = startOfToday()

  let baseDate: Date | undefined = undefined

  if (lower.startsWith('hoy') || lower.startsWith('today')) baseDate = today
  else if (lower.startsWith('mañana') || lower.startsWith('tomorrow')) baseDate = addDays(today, 1)
  else if (lower.startsWith('lunes')) baseDate = nextWeekday(today, 1)
  else if (lower.startsWith('martes')) baseDate = nextWeekday(today, 2)
  else if (lower.startsWith('miércoles') || lower.startsWith('miercoles')) baseDate = nextWeekday(today, 3)
  else if (lower.startsWith('jueves')) baseDate = nextWeekday(today, 4)
  else if (lower.startsWith('viernes')) baseDate = nextWeekday(today, 5)

  if (!baseDate) return undefined

  // Try to extract time like "18h", "18:30", "a las 18"
  const timeMatch = lower.match(/(\d{1,2})(?::(\d{2}))?h?(?:\s|$)/)
  if (timeMatch) {
    const hours = parseInt(timeMatch[1], 10)
    const minutes = timeMatch[2] ? parseInt(timeMatch[2], 10) : 0
    return setMinutes(setHours(baseDate, hours), minutes)
  }

  return baseDate
}

function nextWeekday(from: Date, weekday: number): Date {
  const current = from.getDay() || 7 // Convert Sunday from 0 to 7
  const diff = weekday >= current ? weekday - current : 7 - current + weekday
  return addDays(from, diff === 0 ? 7 : diff)
}

// ─── Main parser ─────────────────────────────────────────────────────

export function parseQuickAdd(raw: string): ParsedQuickAdd {
  const trimmed = raw.trim()
  const lower = trimmed.toLowerCase()

  // 1. Check for explicit type prefix
  for (const { patterns, type } of TYPE_PATTERNS) {
    for (const pattern of patterns) {
      if (lower.startsWith(pattern)) {
        const content = trimmed.slice(pattern.length).trim()
        return { type, content, raw }
      }
    }
  }

  // 2. Check for date/time prefix → calendar event
  const dateKeywords = ['hoy', 'mañana', 'today', 'tomorrow', 'lunes', 'martes', 'miércoles', 'miercoles', 'jueves', 'viernes']
  for (const keyword of dateKeywords) {
    if (lower.startsWith(keyword)) {
      const datetime = parseRelativeDate(trimmed)
      // Extract content after time
      const colonIdx = trimmed.indexOf(':')
      const content = colonIdx > -1 ? trimmed.slice(colonIdx + 1).trim() : trimmed
      return { type: 'event', content, datetime: datetime ?? undefined, raw }
    }
  }

  // 3. Default → task
  return { type: 'task', content: trimmed, raw }
}

export function quickAddTypeLabel(type: QuickAddType): string {
  const labels: Record<QuickAddType, string> = {
    task: 'Tarea',
    idea: 'Idea',
    project: 'Proyecto',
    note: 'Nota',
    event: 'Evento',
  }
  return labels[type]
}

export function quickAddTypePlaceholders(): string[] {
  return [
    'idea: chatbot para dentistas con IA',
    'tarea: terminar landing page',
    'proyecto: SaaS automatización WhatsApp',
    'mañana 18h: grabar video',
    'nota: revisar precios competidores',
  ]
}
