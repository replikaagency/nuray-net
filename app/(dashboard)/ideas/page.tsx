'use client'

import { useState, useMemo } from 'react'
import { useAppStore } from '@/store/app-store'
import { IdeaCard } from '@/components/ideas/IdeaCard'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Badge } from '@/components/ui/Badge'
import { analyzeIdea } from '@/lib/utils/idea-analyzer'
import { Plus, Sparkles, Zap, TrendingUp, Clock, LayoutGrid, List, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

const FILTER_OPTIONS = [
  { value: 'all', label: 'Todas' },
  { value: 'execute_now', label: '🚀 Ejecutar ahora' },
  { value: 'validate_first', label: '🔍 Validar primero' },
  { value: 'low_priority', label: '📦 Baja prioridad' },
]

const SORT_OPTIONS = [
  { value: 'viability', label: 'Viabilidad' },
  { value: 'date', label: 'Fecha' },
  { value: 'revenue', label: 'Potencial ingresos' },
  { value: 'urgency', label: 'Urgencia' },
]

const levelOrder = { high: 3, medium: 2, low: 1 }

type ViewMode = 'cards' | 'table'

export default function IdeasPage() {
  const { ideas, addIdea, convertIdeaToProject, deleteIdea, currentUserId } = useAppStore()
  const [filter, setFilter] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({ title: '', description: '' })
  const [analyzing, setAnalyzing] = useState(false)
  const [minScore, setMinScore] = useState(0)
  const [sortBy, setSortBy] = useState('viability')
  const [viewMode, setViewMode] = useState<ViewMode>('cards')

  const filtered = useMemo(() => {
    let result = ideas.filter((i) => {
      const matchFilter = filter === 'all' || i.recommendation === filter
      const matchScore = i.viabilityScore >= minScore
      return matchFilter && matchScore
    })

    result = [...result].sort((a, b) => {
      switch (sortBy) {
        case 'viability':
          return b.viabilityScore - a.viabilityScore
        case 'date':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        case 'revenue':
          return levelOrder[b.revenuePotential] - levelOrder[a.revenuePotential]
        case 'urgency':
          return levelOrder[b.urgency] - levelOrder[a.urgency]
        default:
          return 0
      }
    })
    return result
  }, [ideas, filter, minScore, sortBy])

  const executeNowCount = ideas.filter((i) => i.recommendation === 'execute_now').length
  const validateCount = ideas.filter((i) => i.recommendation === 'validate_first').length
  const lowPrioCount = ideas.filter((i) => i.recommendation === 'low_priority').length

  function handleAnalyzeAndCreate() {
    if (!form.title.trim()) return
    setAnalyzing(true)
    setTimeout(() => {
      const analysis = analyzeIdea(form.title, form.description)
      addIdea({
        title: form.title.trim(),
        description: form.description.trim() || undefined,
        status: 'analyzed',
        ownerId: currentUserId,
        ...analysis,
      })
      setForm({ title: '', description: '' })
      setAnalyzing(false)
      setModalOpen(false)
    }, 800)
  }

  const scoreColor = (s: number) => s >= 70 ? 'text-emerald-400' : s >= 45 ? 'text-amber-400' : 'text-red-400'
  const levelLabel: Record<string, string> = { high: 'Alto', medium: 'Medio', low: 'Bajo' }
  const recLabel: Record<string, string> = { execute_now: '🚀 Ejecutar', validate_first: '🔍 Validar', low_priority: '📦 Baja' }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Ideas</h1>
          <p className="text-sm text-gray-500 mt-1">Motor de evaluación de ideas de negocio con análisis automático.</p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setModalOpen(true)} className="gap-1.5">
          <Plus size={14} /> Nueva Idea
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-6">
        <StatCard icon={<Zap size={16} className="text-emerald-400" />} label="Ejecutar ahora" value={executeNowCount} color="emerald" />
        <StatCard icon={<TrendingUp size={16} className="text-amber-400" />} label="Validar primero" value={validateCount} color="amber" />
        <StatCard icon={<Clock size={16} className="text-gray-500" />} label="Baja prioridad" value={lowPrioCount} color="gray" />
      </div>

      {/* Filters + sort + view toggle */}
      <div className="space-y-3 mb-6">
        {/* Row 1: filters + view toggle */}
        <div className="flex items-center gap-2 flex-wrap">
          {FILTER_OPTIONS.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                filter === value ? 'bg-brand-purple text-white' : 'bg-surface-muted text-gray-400 hover:text-gray-200'
              }`}
            >
              {label}
            </button>
          ))}

          <div className="ml-auto flex items-center gap-1 bg-surface-muted rounded-lg p-1">
            <button
              onClick={() => setViewMode('cards')}
              className={cn('p-1.5 rounded transition-colors', viewMode === 'cards' ? 'bg-surface-card text-white' : 'text-gray-500')}
              title="Vista cards"
            >
              <LayoutGrid size={14} />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={cn('p-1.5 rounded transition-colors', viewMode === 'table' ? 'bg-surface-card text-white' : 'text-gray-500')}
              title="Vista tabla"
            >
              <List size={14} />
            </button>
          </div>
        </div>

        {/* Row 2: score slider + sort */}
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-3 flex-1 min-w-[200px]">
            <span className="text-xs text-gray-500 whitespace-nowrap">Viabilidad mín:</span>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={minScore}
              onChange={(e) => setMinScore(parseInt(e.target.value))}
              className="flex-1 accent-brand-purple"
            />
            <span className="text-xs font-mono text-brand-purple w-8">{minScore}%</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">Ordenar:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-surface-muted border border-surface-border rounded-lg px-2.5 py-1.5 text-xs text-white outline-none focus:border-brand-purple"
            >
              {SORT_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-2xl bg-brand-purple/10 border border-brand-purple/20 flex items-center justify-center mb-4">
            <Sparkles size={28} className="text-brand-purple" />
          </div>
          <h3 className="text-white font-semibold mb-2">Tu lista de ideas está vacía</h3>
          <p className="text-gray-500 text-sm mb-6 max-w-xs">
            {minScore > 0 ? `No hay ideas con viabilidad ≥ ${minScore}%` : 'Añade tu primera idea y el sistema la analizará automáticamente'}
          </p>
          <Button variant="primary" size="sm" onClick={() => setModalOpen(true)} className="gap-1.5">
            <Plus size={14} /> Añadir primera idea
          </Button>
        </div>
      )}

      {/* Cards view */}
      {viewMode === 'cards' && filtered.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((idea) => (
            <IdeaCard key={idea.id} idea={idea} />
          ))}
        </div>
      )}

      {/* Table view */}
      {viewMode === 'table' && filtered.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-surface-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-border bg-surface-muted">
                <th className="text-left px-4 py-3 text-xs text-gray-500 uppercase tracking-wider font-semibold">Nombre</th>
                <th className="text-center px-3 py-3 text-xs text-gray-500 uppercase tracking-wider font-semibold">Viabilidad</th>
                <th className="text-center px-3 py-3 text-xs text-gray-500 uppercase tracking-wider font-semibold hidden sm:table-cell">Dificultad</th>
                <th className="text-center px-3 py-3 text-xs text-gray-500 uppercase tracking-wider font-semibold hidden md:table-cell">Tiempo</th>
                <th className="text-center px-3 py-3 text-xs text-gray-500 uppercase tracking-wider font-semibold hidden sm:table-cell">Potencial</th>
                <th className="text-center px-3 py-3 text-xs text-gray-500 uppercase tracking-wider font-semibold hidden lg:table-cell">Urgencia</th>
                <th className="text-center px-3 py-3 text-xs text-gray-500 uppercase tracking-wider font-semibold">Reco.</th>
                <th className="px-3 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((idea, i) => (
                <tr
                  key={idea.id}
                  className={cn(
                    'border-b border-surface-border/50 hover:bg-surface-hover/50 transition-colors',
                    i % 2 === 0 ? 'bg-surface-card' : 'bg-surface-muted/30'
                  )}
                >
                  <td className="px-4 py-3">
                    <p className="text-white font-medium leading-snug">{idea.title}</p>
                    {idea.description && (
                      <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{idea.description}</p>
                    )}
                  </td>
                  <td className="px-3 py-3 text-center">
                    <span className={cn('font-bold font-mono text-base', scoreColor(idea.viabilityScore))}>
                      {idea.viabilityScore}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-center hidden sm:table-cell">
                    <span className="text-xs text-gray-300">{levelLabel[idea.difficulty]}</span>
                  </td>
                  <td className="px-3 py-3 text-center hidden md:table-cell">
                    <span className="text-xs text-gray-300 font-mono">{idea.buildTime}d</span>
                  </td>
                  <td className="px-3 py-3 text-center hidden sm:table-cell">
                    <span className="text-xs text-gray-300">{levelLabel[idea.revenuePotential]}</span>
                  </td>
                  <td className="px-3 py-3 text-center hidden lg:table-cell">
                    <span className="text-xs text-gray-300">{levelLabel[idea.urgency]}</span>
                  </td>
                  <td className="px-3 py-3 text-center">
                    <span className="text-xs text-gray-300">{recLabel[idea.recommendation]}</span>
                  </td>
                  <td className="px-3 py-3 text-right">
                    {idea.status !== 'converted' && (
                      <button
                        onClick={() => convertIdeaToProject(idea.id)}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-purple/20 hover:bg-brand-purple/30 text-brand-purple text-xs font-medium transition-colors"
                        title="Convertir a proyecto"
                      >
                        <ArrowRight size={12} />
                        <span className="hidden sm:inline">Convertir</span>
                      </button>
                    )}
                    {idea.status === 'converted' && (
                      <Badge variant="blue" size="sm">✓</Badge>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* New Idea Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Nueva Idea" size="md">
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-brand-purple/10 border border-brand-purple/20">
            <Sparkles size={14} className="text-brand-purple mt-0.5 flex-shrink-0" />
            <p className="text-xs text-gray-400">
              Al crear la idea, el sistema la analizará automáticamente: viabilidad, dificultad, tiempo estimado, potencial de ingresos y una recomendación.
            </p>
          </div>

          <div>
            <label className="text-xs text-gray-500 uppercase tracking-wider block mb-1.5">Título de la idea</label>
            <input
              autoFocus
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) handleAnalyzeAndCreate() }}
              className="w-full bg-surface-muted border border-surface-border rounded-lg px-3 py-2.5 min-h-[44px] text-sm text-white outline-none focus:border-brand-purple"
              placeholder="Ej: Chatbot IA para clínicas dentales"
            />
          </div>

          <div>
            <label className="text-xs text-gray-500 uppercase tracking-wider block mb-1.5">Descripción (opcional pero mejora el análisis)</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="w-full bg-surface-muted border border-surface-border rounded-lg px-3 py-2.5 text-sm text-white outline-none focus:border-brand-purple h-24 resize-none"
              placeholder="¿Qué problema resuelve? ¿Para quién? ¿Cómo generaría ingresos?"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleAnalyzeAndCreate}
              disabled={analyzing || !form.title.trim()}
            >
              {analyzing ? (
                <><Sparkles size={14} className="animate-spin" /> Analizando...</>
              ) : (
                <><Sparkles size={14} /> Analizar y Crear</>
              )}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number; color: string }) {
  const bgMap: Record<string, string> = {
    emerald: 'border-emerald-900/30 bg-emerald-950/20',
    amber: 'border-amber-900/30 bg-amber-950/20',
    gray: 'border-gray-800 bg-surface-muted',
  }
  return (
    <div className={`rounded-xl border p-3 sm:p-4 ${bgMap[color]}`}>
      <div className="flex items-center gap-2 mb-2">{icon}<span className="text-xs text-gray-500 hidden sm:inline">{label}</span></div>
      <span className="text-2xl sm:text-3xl font-bold text-white">{value}</span>
      <p className="text-[10px] text-gray-600 mt-0.5 sm:hidden">{label}</p>
    </div>
  )
}
