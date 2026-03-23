'use client'

import type { Idea } from '@/lib/types'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { ArrowRight, Trash2, Zap, TrendingUp, Clock, AlertTriangle, ChevronDown, ChevronUp, Lightbulb, MapPin } from 'lucide-react'
import { useAppStore } from '@/store/app-store'
import { cn } from '@/lib/utils/cn'
import { useState } from 'react'

interface IdeaCardProps {
  idea: Idea
}

const recommendationConfig = {
  execute_now: {
    label: 'Ejecutar ahora',
    sublabel: 'Prioridad alta — ventana de oportunidad abierta',
    color: '#10B981',
    bg: 'bg-emerald-950/30',
    border: 'border-emerald-800/50',
    icon: Zap,
  },
  validate_first: {
    label: 'Validar primero',
    sublabel: 'Buen potencial — necesita comprobación de mercado',
    color: '#F59E0B',
    bg: 'bg-amber-950/30',
    border: 'border-amber-800/50',
    icon: TrendingUp,
  },
  low_priority: {
    label: 'Baja prioridad',
    sublabel: 'Guardar para más adelante — el momento no es el óptimo',
    color: '#6B7280',
    bg: 'bg-gray-900/50',
    border: 'border-gray-700/40',
    icon: Clock,
  },
}

const levelBadge = {
  low: { variant: 'green' as const, label: 'Bajo' },
  medium: { variant: 'yellow' as const, label: 'Medio' },
  high: { variant: 'red' as const, label: 'Alto' },
}

function getScoreColor(score: number): string {
  if (score >= 70) return '#10B981'
  if (score >= 45) return '#F59E0B'
  return '#EF4444'
}

function formatHours(hours: number): string {
  if (hours < 40) return `${hours}h`
  const weeks = Math.round(hours / 40)
  return `~${weeks} sem`
}

export function IdeaCard({ idea }: IdeaCardProps) {
  const { deleteIdea, convertIdeaToProject } = useAppStore()
  const [expanded, setExpanded] = useState(false)
  const rec = recommendationConfig[idea.recommendation]
  const RecIcon = rec.icon
  const scoreColor = getScoreColor(idea.viabilityScore)

  return (
    <div className={cn('rounded-xl border bg-surface-card overflow-hidden transition-all', rec.border)}>
      {/* Score gradient top bar */}
      <div className="h-1 w-full" style={{ backgroundColor: scoreColor }} />

      <div className="p-5">
        {/* ── Header: title + score ── */}
        <div className="flex items-start justify-between mb-3 gap-3">
          <h3 className="text-base font-semibold text-white leading-snug">{idea.title}</h3>
          <div className="flex-shrink-0 text-center">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center border-2 font-bold text-lg"
              style={{ borderColor: scoreColor, color: scoreColor }}
            >
              {idea.viabilityScore}
            </div>
            <span className="text-[9px] text-gray-600 uppercase tracking-wide">éxito</span>
          </div>
        </div>

        {idea.description && (
          <p className="text-sm text-gray-500 mb-4 line-clamp-2">{idea.description}</p>
        )}

        {/* ── Recommendation banner ── */}
        <div className={cn('flex items-start gap-2.5 rounded-lg px-3 py-2.5 mb-4', rec.bg)}>
          <RecIcon size={15} style={{ color: rec.color }} className="flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold" style={{ color: rec.color }}>{rec.label}</p>
            <p className="text-xs opacity-70 mt-0.5" style={{ color: rec.color }}>{rec.sublabel}</p>
          </div>
        </div>

        {/* ── Key metrics grid ── */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <MetricItem label="Dificultad" value={<Badge variant={levelBadge[idea.difficulty].variant} size="sm">{levelBadge[idea.difficulty].label}</Badge>} />
          <MetricItem label="Tiempo" value={<span className="text-xs text-white font-mono">{idea.buildTime}d / {formatHours(idea.effortHours ?? idea.buildTime * 5)}</span>} />
          <MetricItem label="Potencial" value={<Badge variant={levelBadge[idea.revenuePotential].variant} size="sm">{levelBadge[idea.revenuePotential].label}</Badge>} />
          <MetricItem label="Urgencia" value={<Badge variant={levelBadge[idea.urgency].variant} size="sm">{levelBadge[idea.urgency].label}</Badge>} />
        </div>

        {/* Viability bar */}
        <div className="mb-4">
          <div className="flex justify-between mb-1.5">
            <span className="text-xs text-gray-600">Probabilidad de éxito</span>
            <span className="text-xs font-mono" style={{ color: scoreColor }}>{idea.viabilityScore}%</span>
          </div>
          <ProgressBar value={idea.viabilityScore} color={scoreColor} size="md" />
        </div>

        {/* ── First step (always visible) ── */}
        {idea.firstStep && (
          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-surface-muted border border-surface-border mb-4">
            <Lightbulb size={13} className="text-brand-purple flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-[10px] text-gray-600 uppercase tracking-wide mb-0.5">Primer paso</p>
              <p className="text-xs text-gray-300 leading-relaxed">{idea.firstStep}</p>
            </div>
          </div>
        )}

        {/* ── Expandable detail section ── */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-300 transition-colors mb-3 w-full"
        >
          {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          {expanded ? 'Ver menos' : 'Ver análisis completo'}
        </button>

        {expanded && (
          <div className="space-y-4 mb-4 animate-fade-in border-t border-surface-border pt-4">
            {/* How to apply */}
            {idea.practicalApplication && (
              <div>
                <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <ArrowRight size={10} /> Cómo aplicarla en la práctica
                </p>
                <p className="text-xs text-gray-300 leading-relaxed bg-surface-muted rounded-lg p-3">
                  {idea.practicalApplication}
                </p>
              </div>
            )}

            {/* Local relevance */}
            {idea.localRelevanceNote && (
              <div>
                <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <MapPin size={10} /> Relevancia en tu mercado
                </p>
                <p className="text-xs text-gray-300 leading-relaxed bg-surface-muted rounded-lg p-3">
                  {idea.localRelevanceNote}
                </p>
              </div>
            )}

            {/* Key risks */}
            {idea.keyRisks && idea.keyRisks.length > 0 && (
              <div>
                <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <AlertTriangle size={10} /> Riesgos principales
                </p>
                <div className="space-y-1.5">
                  {idea.keyRisks.map((risk, i) => (
                    <div key={i} className="flex items-start gap-2 bg-red-950/20 rounded-lg p-2.5">
                      <span className="text-red-500/60 text-xs mt-0.5">▲</span>
                      <p className="text-xs text-red-400/80 leading-relaxed">{risk}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Tags ── */}
        {idea.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {idea.tags.map((tag) => (
              <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded bg-surface-muted text-gray-500">
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* ── Actions ── */}
        {idea.status !== 'converted' ? (
          <div className="flex gap-2">
            <Button
              variant="primary"
              size="sm"
              className="flex-1 gap-1.5"
              onClick={() => convertIdeaToProject(idea.id)}
            >
              <ArrowRight size={13} /> Convertir en Proyecto
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-gray-600 hover:text-red-400"
              onClick={() => deleteIdea(idea.id)}
            >
              <Trash2 size={13} />
            </Button>
          </div>
        ) : (
          <Badge variant="blue" size="md">✓ Convertida en proyecto</Badge>
        )}
      </div>
    </div>
  )
}

function MetricItem({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between bg-surface-muted rounded-lg px-2.5 py-2">
      <span className="text-[10px] text-gray-600 uppercase tracking-wide">{label}</span>
      {value}
    </div>
  )
}
