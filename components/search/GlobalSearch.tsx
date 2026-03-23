'use client'

import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Search, FolderOpen, CheckSquare, Lightbulb, FileText, X } from 'lucide-react'
import { useAppStore } from '@/store/app-store'
import { cn } from '@/lib/utils/cn'

interface SearchResult {
  id: string
  type: 'project' | 'task' | 'idea' | 'note'
  title: string
  subtitle?: string
  href: string
  color?: string
}

const typeConfig = {
  project: { label: 'Proyecto', icon: FolderOpen, color: '#8B5CF6', href: '/projects' },
  task: { label: 'Tarea', icon: CheckSquare, color: '#3B82F6', href: '/kanban' },
  idea: { label: 'Idea', icon: Lightbulb, color: '#F59E0B', href: '/ideas' },
  note: { label: 'Nota', icon: FileText, color: '#10B981', href: '/notes' },
}

interface GlobalSearchProps {
  open: boolean
  onClose: () => void
}

export function GlobalSearch({ open, onClose }: GlobalSearchProps) {
  const { projects, tasks, ideas, notes } = useAppStore()
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  useEffect(() => {
    if (open) {
      setQuery('')
      setSelectedIndex(0)
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [open])

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [open])

  // ⌘K shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        if (open) onClose()
      }
      if (e.key === 'Escape' && open) onClose()
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [open, onClose])

  const results = useMemo<SearchResult[]>(() => {
    const q = query.toLowerCase().trim()
    if (!q) return []
    const out: SearchResult[] = []

    projects.forEach((p) => {
      if (p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)) {
        out.push({ id: p.id, type: 'project', title: p.name, subtitle: p.description, href: '/projects', color: p.color })
      }
    })

    tasks.forEach((t) => {
      const matchTags = t.tags.some((tag) => tag.toLowerCase().includes(q))
      if (t.title.toLowerCase().includes(q) || (t.description ?? '').toLowerCase().includes(q) || matchTags) {
        out.push({ id: t.id, type: 'task', title: t.title, subtitle: t.status.replace('_', ' '), href: '/kanban' })
      }
    })

    ideas.forEach((i) => {
      if (i.title.toLowerCase().includes(q) || (i.description ?? '').toLowerCase().includes(q)) {
        out.push({ id: i.id, type: 'idea', title: i.title, subtitle: i.recommendation.replace('_', ' '), href: '/ideas' })
      }
    })

    notes.forEach((n) => {
      if (n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)) {
        out.push({ id: n.id, type: 'note', title: n.title, subtitle: n.content.slice(0, 60), href: '/notes' })
      }
    })

    return out.slice(0, 10)
  }, [query, projects, tasks, ideas, notes])

  // Reset selected index when results change
  useEffect(() => {
    setSelectedIndex(0)
  }, [results])

  function handleSelect(result: SearchResult) {
    router.push(result.href)
    onClose()
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex((i) => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      handleSelect(results[selectedIndex])
    } else if (e.key === 'Escape') {
      onClose()
    }
  }

  // Group by type
  const grouped = useMemo(() => {
    const map: Record<string, SearchResult[]> = {}
    results.forEach((r) => {
      if (!map[r.type]) map[r.type] = []
      map[r.type].push(r)
    })
    return map
  }, [results])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      {/* Panel */}
      <div className="relative w-full max-w-xl bg-surface-card border border-surface-border rounded-2xl shadow-2xl overflow-hidden animate-slide-up">
        {/* Input */}
        <div className="flex items-center gap-3 px-4 py-4 border-b border-surface-border">
          <Search size={18} className="text-gray-500 flex-shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Buscar proyectos, tareas, ideas, notas..."
            className="flex-1 bg-transparent text-white placeholder-gray-600 outline-none text-base"
          />
          {query && (
            <button onClick={() => setQuery('')} className="text-gray-600 hover:text-gray-300 transition-colors">
              <X size={16} />
            </button>
          )}
          <kbd className="text-[10px] bg-surface-border px-1.5 py-0.5 rounded text-gray-600 flex-shrink-0">ESC</kbd>
        </div>

        {/* Results */}
        {query && (
          <div className="max-h-[50vh] overflow-y-auto">
            {results.length === 0 ? (
              <div className="px-4 py-8 text-center text-gray-600 text-sm">
                Sin resultados para "{query}"
              </div>
            ) : (
              <div className="py-2">
                {(Object.keys(grouped) as SearchResult['type'][]).map((type) => {
                  const config = typeConfig[type]
                  const Icon = config.icon
                  const items = grouped[type]
                  return (
                    <div key={type}>
                      <div className="px-4 py-1.5">
                        <span className="text-[10px] text-gray-600 uppercase tracking-wider font-semibold flex items-center gap-1.5">
                          <Icon size={10} style={{ color: config.color }} />
                          {config.label}{items.length > 1 ? 's' : ''}
                        </span>
                      </div>
                      {items.map((result) => {
                        const globalIdx = results.indexOf(result)
                        return (
                          <button
                            key={result.id}
                            onClick={() => handleSelect(result)}
                            onMouseEnter={() => setSelectedIndex(globalIdx)}
                            className={cn(
                              'w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors',
                              selectedIndex === globalIdx ? 'bg-surface-hover' : 'hover:bg-surface-hover/50'
                            )}
                          >
                            <div
                              className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                              style={{ backgroundColor: `${config.color}20` }}
                            >
                              <Icon size={13} style={{ color: result.color ?? config.color }} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm text-white truncate">{result.title}</p>
                              {result.subtitle && (
                                <p className="text-xs text-gray-500 truncate">{result.subtitle}</p>
                              )}
                            </div>
                            {selectedIndex === globalIdx && (
                              <kbd className="text-[10px] bg-surface-border px-1.5 py-0.5 rounded text-gray-600 flex-shrink-0">↵</kbd>
                            )}
                          </button>
                        )
                      })}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* Empty state / hints */}
        {!query && (
          <div className="px-4 py-5">
            <p className="text-xs text-gray-600 uppercase tracking-wider mb-3">Navegar rápido</p>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(typeConfig).map(([type, config]) => {
                const Icon = config.icon
                return (
                  <button
                    key={type}
                    onClick={() => { router.push(config.href); onClose() }}
                    className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-surface-muted hover:bg-surface-hover transition-colors text-left"
                  >
                    <Icon size={14} style={{ color: config.color }} />
                    <span className="text-sm text-gray-300">{config.label}s</span>
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
