'use client'

import { useState, useEffect, useRef } from 'react'
import { Zap, ArrowRight, Tag } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { parseQuickAdd, quickAddTypePlaceholders } from '@/lib/utils/quick-add-parser'
import { analyzeIdea } from '@/lib/utils/idea-analyzer'
import { useAppStore } from '@/store/app-store'
import type { ParsedQuickAdd } from '@/lib/types'
import { format } from 'date-fns'
import { cn } from '@/lib/utils/cn'

interface QuickAddProps {
  open: boolean
  onClose: () => void
}

const typeColors: Record<string, string> = {
  task: 'blue',
  idea: 'yellow',
  project: 'purple',
  note: 'gray',
  event: 'green',
}

const typeLabels: Record<string, string> = {
  task: 'Tarea',
  idea: 'Idea',
  project: 'Proyecto',
  note: 'Nota',
  event: 'Evento',
}

export function QuickAdd({ open, onClose }: QuickAddProps) {
  const [input, setInput] = useState('')
  const [parsed, setParsed] = useState<ParsedQuickAdd | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const placeholders = quickAddTypePlaceholders()
  const [placeholderIdx, setPlaceholderIdx] = useState(0)

  const { addTask, addIdea, addProject, addNote, addCalendarEvent, currentUserId } = useAppStore()

  // Rotate placeholder
  useEffect(() => {
    if (!open) return
    const interval = setInterval(() => {
      setPlaceholderIdx((i) => (i + 1) % placeholders.length)
    }, 3000)
    return () => clearInterval(interval)
  }, [open])

  // Auto-focus
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50)
      setInput('')
      setParsed(null)
    }
  }, [open])

  // Parse on input
  useEffect(() => {
    if (input.trim().length > 2) {
      setParsed(parseQuickAdd(input))
    } else {
      setParsed(null)
    }
  }, [input])

  // Keyboard shortcut ⌘K
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        if (!open) onClose() // toggle handled by parent
      }
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [open, onClose])

  function handleSubmit() {
    if (!parsed || !input.trim()) return

    const ownerId = currentUserId
    const now = new Date().toISOString()

    switch (parsed.type) {
      case 'task':
        addTask({
          title: parsed.content,
          status: 'pending',
          priority: 'medium',
          tags: [],
          ownerId,
        })
        break

      case 'idea': {
        const analysis = analyzeIdea(parsed.content)
        addIdea({
          title: parsed.content,
          status: 'analyzed',
          ownerId,
          ...analysis,
        })
        break
      }

      case 'project':
        addProject({
          name: parsed.content,
          description: '',
          status: 'active',
          priority: 'medium',
          progress: 0,
          color: '#8B5CF6',
          ownerId,
        })
        break

      case 'note':
        addNote({
          title: parsed.content,
          content: '',
          tags: [],
          ownerId,
        })
        break

      case 'event':
        addCalendarEvent({
          title: parsed.content,
          startTime: parsed.datetime?.toISOString() ?? now,
          endTime: new Date((parsed.datetime?.getTime() ?? Date.now()) + 60 * 60 * 1000).toISOString(),
          ownerId,
        })
        break
    }

    setInput('')
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} size="lg" className="overflow-visible">
      <div className="-m-6">
        {/* Input */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-surface-border">
          <Zap size={18} className="text-brand-purple flex-shrink-0" />
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSubmit()
            }}
            placeholder={placeholders[placeholderIdx]}
            className="flex-1 bg-transparent text-white placeholder-gray-600 outline-none text-base"
          />
          {parsed && (
            <Badge variant={typeColors[parsed.type] as any} size="md">
              {typeLabels[parsed.type]}
            </Badge>
          )}
        </div>

        {/* Preview */}
        {parsed && (
          <div className="px-5 py-4 border-b border-surface-border animate-fade-in">
            <div className="flex items-start gap-3">
              <div className="flex-1">
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
                  Se creará como:
                </p>
                <p className="text-white font-medium">{parsed.content}</p>
                {parsed.datetime && (
                  <p className="text-xs text-brand-purple mt-1">
                    📅 {format(parsed.datetime, 'EEEE d MMM · HH:mm')}
                  </p>
                )}
                {parsed.type === 'idea' && (
                  <p className="text-xs text-amber-400 mt-1">
                    ✨ Se analizará automáticamente con IA
                  </p>
                )}
              </div>
              <Button variant="primary" size="sm" onClick={handleSubmit} className="gap-1.5">
                Crear <ArrowRight size={13} />
              </Button>
            </div>
          </div>
        )}

        {/* Examples */}
        {!input && (
          <div className="px-5 py-4">
            <p className="text-xs text-gray-600 uppercase tracking-wider mb-3">Ejemplos</p>
            <div className="space-y-1.5">
              {placeholders.map((example, i) => (
                <button
                  key={i}
                  onClick={() => setInput(example)}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm text-gray-400 hover:text-gray-200 hover:bg-surface-hover transition-colors"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  )
}
