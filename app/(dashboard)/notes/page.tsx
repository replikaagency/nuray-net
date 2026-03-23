'use client'

import { useState, useMemo } from 'react'
import { useAppStore } from '@/store/app-store'
import type { Note } from '@/lib/types'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { MarkdownRenderer } from '@/components/ui/MarkdownRenderer'
import { Plus, FileText, Trash2, Pencil, Search, Tag, Eye, Edit3 } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { cn } from '@/lib/utils/cn'

const inputClass = 'w-full bg-surface-muted border border-surface-border rounded-lg px-3 py-2.5 min-h-[44px] text-sm text-white outline-none focus:border-brand-purple transition-colors'

export default function NotesPage() {
  const { notes, addNote, updateNote, deleteNote, currentUserId } = useAppStore()
  const [search, setSearch] = useState('')
  const [tagFilter, setTagFilter] = useState<string | null>(null)
  const [selectedNote, setSelectedNote] = useState<Note | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingNote, setEditingNote] = useState<Note | null>(null)
  const [form, setForm] = useState({ title: '', content: '', tags: '' })
  const [previewMode, setPreviewMode] = useState<'edit' | 'preview'>('edit')

  // All unique tags
  const allTags = useMemo(() => {
    const set = new Set<string>()
    notes.forEach((n) => n.tags.forEach((t) => set.add(t)))
    return Array.from(set).sort()
  }, [notes])

  const filtered = useMemo(() => notes.filter((n) => {
    const matchSearch = !search ||
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.content.toLowerCase().includes(search.toLowerCase()) ||
      n.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()))
    const matchTag = !tagFilter || n.tags.includes(tagFilter)
    return matchSearch && matchTag
  }), [notes, search, tagFilter])

  function openNew() {
    setEditingNote(null)
    setForm({ title: '', content: '', tags: '' })
    setPreviewMode('edit')
    setModalOpen(true)
  }

  function openEdit(note: Note) {
    setEditingNote(note)
    setForm({ title: note.title, content: note.content, tags: note.tags.join(', ') })
    setPreviewMode('edit')
    setModalOpen(true)
  }

  function handleSave() {
    if (!form.title.trim()) return
    const tags = form.tags.split(',').map((t) => t.trim()).filter(Boolean)
    if (editingNote) {
      updateNote(editingNote.id, { title: form.title, content: form.content, tags })
      if (selectedNote?.id === editingNote.id) {
        setSelectedNote({ ...editingNote, title: form.title, content: form.content, tags })
      }
    } else {
      addNote({ title: form.title, content: form.content, tags, ownerId: currentUserId })
    }
    setModalOpen(false)
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-5 flex-shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-white">Notas</h1>
          <p className="text-sm text-gray-500 mt-1">Prompts, links, decisiones. Markdown soportado.</p>
        </div>
        <Button variant="primary" size="sm" onClick={openNew} className="gap-1.5 min-h-[44px]">
          <Plus size={14} /> Nueva Nota
        </Button>
      </div>

      {/* Search */}
      <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-surface-card border border-surface-border mb-3 flex-shrink-0">
        <Search size={14} className="text-gray-500" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 bg-transparent text-sm text-white placeholder-gray-600 outline-none"
          placeholder="Buscar notas..."
        />
      </div>

      {/* Tag filters */}
      {allTags.length > 0 && (
        <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-1 flex-shrink-0">
          <Tag size={12} className="text-gray-600 flex-shrink-0" />
          <button
            onClick={() => setTagFilter(null)}
            className={cn('px-2.5 py-1 rounded-full text-xs font-medium flex-shrink-0 transition-colors',
              !tagFilter ? 'bg-brand-purple text-white' : 'bg-surface-muted text-gray-400 hover:text-gray-200')}
          >
            Todas
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setTagFilter(tagFilter === tag ? null : tag)}
              className={cn('px-2.5 py-1 rounded-full text-xs font-medium flex-shrink-0 transition-colors',
                tagFilter === tag ? 'bg-brand-purple text-white' : 'bg-surface-muted text-gray-400 hover:text-gray-200')}
            >
              {tag}
            </button>
          ))}
        </div>
      )}

      {/* Two-panel layout */}
      <div className="flex flex-1 gap-5 min-h-0">
        {/* Note list */}
        <div className="w-full md:w-72 flex-shrink-0 overflow-y-auto space-y-2 md:max-w-none" style={{ maxHeight: selectedNote ? undefined : undefined }}>
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-12 h-12 rounded-full bg-surface-muted flex items-center justify-center mb-3">
                <FileText size={20} className="text-gray-600" />
              </div>
              <p className="text-gray-500 text-sm font-medium">
                {search || tagFilter ? 'Sin resultados' : 'Tu lista de notas está vacía'}
              </p>
              {!search && !tagFilter && (
                <Button variant="primary" size="sm" onClick={openNew} className="mt-4 gap-1.5">
                  <Plus size={14} /> Añadir primera nota
                </Button>
              )}
            </div>
          ) : (
            filtered.map((note) => (
              <button
                key={note.id}
                onClick={() => setSelectedNote(note)}
                className={cn(
                  'w-full text-left rounded-xl border p-4 transition-all',
                  selectedNote?.id === note.id
                    ? 'bg-brand-purple/10 border-brand-purple/30'
                    : 'bg-surface-card border-surface-border hover:border-white/20'
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-white line-clamp-1">{note.title}</p>
                  <FileText size={12} className="text-gray-600 flex-shrink-0 mt-0.5" />
                </div>
                <p className="text-xs text-gray-600 mt-1.5 line-clamp-2">{note.content || 'Sin contenido'}</p>
                {note.tags.length > 0 && (
                  <div className="flex items-center gap-1 mt-2 flex-wrap">
                    {note.tags.slice(0, 3).map((tag) => (
                      <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded bg-surface-muted text-gray-500">{tag}</span>
                    ))}
                  </div>
                )}
                <p className="text-[10px] text-gray-700 mt-2">
                  {format(new Date(note.updatedAt), "d MMM", { locale: es })}
                </p>
              </button>
            ))
          )}
        </div>

        {/* Note detail — hidden on mobile when no note selected */}
        <div className={cn('flex-1 min-w-0', !selectedNote && 'hidden md:flex')}>
          {selectedNote ? (
            <div className="rounded-xl bg-surface-card border border-surface-border p-6 h-full flex flex-col">
              <div className="flex items-start justify-between mb-4 flex-shrink-0 gap-3">
                <h2 className="text-xl font-semibold text-white flex-1 min-w-0">{selectedNote.title}</h2>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Button variant="ghost" size="sm" onClick={() => openEdit(selectedNote)}>
                    <Pencil size={13} /> Editar
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => {
                      deleteNote(selectedNote.id)
                      setSelectedNote(null)
                    }}
                  >
                    <Trash2 size={13} />
                  </Button>
                </div>
              </div>

              {selectedNote.tags.length > 0 && (
                <div className="flex items-center gap-1.5 mb-4 flex-shrink-0 flex-wrap">
                  <Tag size={11} className="text-gray-600" />
                  {selectedNote.tags.map((tag) => (
                    <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-surface-muted text-gray-400">{tag}</span>
                  ))}
                </div>
              )}

              <div className="flex-1 overflow-y-auto">
                <MarkdownRenderer content={selectedNote.content} />
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full rounded-xl border border-dashed border-surface-border text-gray-600 p-8 text-center">
              <FileText size={32} className="mb-3 opacity-30" />
              <p className="text-sm">Selecciona una nota para verla</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingNote ? 'Editar Nota' : 'Nueva Nota'}
        size="lg"
      >
        <div className="space-y-4">
          <div>
            <label className="text-xs text-gray-500 uppercase tracking-wider block mb-1.5">Título</label>
            <input
              autoFocus
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className={inputClass}
              placeholder="Título de la nota"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs text-gray-500 uppercase tracking-wider">Contenido</label>
              {/* Edit / Preview toggle */}
              <div className="flex items-center gap-1 bg-surface-muted rounded-lg p-0.5">
                <button
                  onClick={() => setPreviewMode('edit')}
                  className={cn('flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors',
                    previewMode === 'edit' ? 'bg-surface-card text-white' : 'text-gray-500')}
                >
                  <Edit3 size={11} /> Editar
                </button>
                <button
                  onClick={() => setPreviewMode('preview')}
                  className={cn('flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors',
                    previewMode === 'preview' ? 'bg-surface-card text-white' : 'text-gray-500')}
                >
                  <Eye size={11} /> Preview
                </button>
              </div>
            </div>

            {previewMode === 'edit' ? (
              <textarea
                value={form.content}
                onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                className="w-full bg-surface-muted border border-surface-border rounded-lg px-3 py-2.5 text-sm text-white outline-none focus:border-brand-purple h-48 resize-none font-mono text-xs"
                placeholder="Markdown soportado: **negrita**, _cursiva_, `código`, - listas, # títulos..."
              />
            ) : (
              <div className="w-full bg-surface-muted border border-surface-border rounded-lg px-3 py-2.5 h-48 overflow-y-auto">
                <MarkdownRenderer content={form.content || ''} />
              </div>
            )}
            <p className="text-[10px] text-gray-600 mt-1">Markdown: **negrita** · _cursiva_ · `código` · # título · - lista · &gt; cita</p>
          </div>

          <div>
            <label className="text-xs text-gray-500 uppercase tracking-wider block mb-1.5">Tags (separados por coma)</label>
            <input
              value={form.tags}
              onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
              className={inputClass}
              placeholder="prompt, IA, link, decisión..."
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button variant="primary" size="sm" onClick={handleSave}>
              {editingNote ? 'Guardar' : 'Crear nota'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
