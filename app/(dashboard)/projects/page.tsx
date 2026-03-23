'use client'

import { useState } from 'react'
import { useAppStore } from '@/store/app-store'
import { ProjectCard } from '@/components/projects/ProjectCard'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Plus, LayoutGrid, List } from 'lucide-react'
import type { Project } from '@/lib/types'

const STATUS_FILTERS = [
  { value: 'all', label: 'Todos' },
  { value: 'active', label: 'Activos' },
  { value: 'paused', label: 'Pausados' },
  { value: 'completed', label: 'Completados' },
  { value: 'archived', label: 'Archivados' },
]

const PROJECT_COLORS = ['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#06B6D4']

export default function ProjectsPage() {
  const { projects, addProject, updateProject, currentUserId } = useAppStore()
  const [filterStatus, setFilterStatus] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [form, setForm] = useState<{
    name: string
    description: string
    status: import('@/lib/types').ProjectStatus
    priority: import('@/lib/types').Priority
    progress: number
    color: string
    deadline: string
    nextAction: string
  }>({
    name: '',
    description: '',
    status: 'active',
    priority: 'medium',
    progress: 0,
    color: '#8B5CF6',
    deadline: '',
    nextAction: '',
  })

  const filtered = projects.filter(
    (p) => filterStatus === 'all' || p.status === filterStatus
  )

  function openNewProject() {
    setEditingProject(null)
    setForm({ name: '', description: '', status: 'active', priority: 'medium', progress: 0, color: '#8B5CF6', deadline: '', nextAction: '' })
    setModalOpen(true)
  }

  function openEditProject(project: Project) {
    setEditingProject(project)
    setForm({
      name: project.name,
      description: project.description,
      status: project.status,
      priority: project.priority,
      progress: project.progress,
      color: project.color,
      deadline: project.deadline ?? '',
      nextAction: project.nextAction ?? '',
    })
    setModalOpen(true)
  }

  function handleSave() {
    if (!form.name.trim()) return
    if (editingProject) {
      updateProject(editingProject.id, {
        ...form,
        deadline: form.deadline || undefined,
        nextAction: form.nextAction || undefined,
      })
    } else {
      addProject({
        ...form,
        deadline: form.deadline || undefined,
        nextAction: form.nextAction || undefined,
        ownerId: currentUserId,
      })
    }
    setModalOpen(false)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Proyectos</h1>
          <p className="text-sm text-gray-500 mt-1">{projects.filter(p => p.status === 'active').length} activos · {projects.length} total</p>
        </div>
        <Button variant="primary" size="sm" onClick={openNewProject}>
          <Plus size={14} /> Nuevo Proyecto
        </Button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 mb-6 flex-wrap">
        {STATUS_FILTERS.map(({ value, label }) => (
          <button
            key={value}
            onClick={() => setFilterStatus(value)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              filterStatus === value
                ? 'bg-brand-purple text-white'
                : 'bg-surface-muted text-gray-400 hover:text-gray-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map((project) => (
          <ProjectCard key={project.id} project={project} onEdit={openEditProject} />
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full text-center py-16 text-gray-600">
            No hay proyectos en este estado
          </div>
        )}
      </div>

      {/* Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingProject ? 'Editar Proyecto' : 'Nuevo Proyecto'}
        size="lg"
      >
        <div className="space-y-4">
          <Field label="Nombre del proyecto">
            <input
              autoFocus
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className={inputClass}
              placeholder="Ej: SaaS WhatsApp Bot"
            />
          </Field>

          <Field label="Descripción">
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className={`${inputClass} h-20 resize-none`}
              placeholder="¿Qué resuelve? ¿Para quién?"
            />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Estado">
              <select
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as any }))}
                className={inputClass}
              >
                <option value="active">Activo</option>
                <option value="paused">Pausado</option>
                <option value="completed">Completado</option>
                <option value="archived">Archivado</option>
              </select>
            </Field>
            <Field label="Prioridad">
              <select
                value={form.priority}
                onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value as any }))}
                className={inputClass}
              >
                <option value="low">Baja</option>
                <option value="medium">Media</option>
                <option value="high">Alta</option>
                <option value="critical">Crítica</option>
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label={`Progreso: ${form.progress}%`}>
              <input
                type="range"
                min={0}
                max={100}
                value={form.progress}
                onChange={(e) => setForm((f) => ({ ...f, progress: parseInt(e.target.value) }))}
                className="w-full accent-brand-purple"
              />
            </Field>
            <Field label="Deadline">
              <input
                type="date"
                value={form.deadline}
                onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))}
                className={inputClass}
              />
            </Field>
          </div>

          <Field label="Próxima Acción (la más importante)">
            <input
              value={form.nextAction}
              onChange={(e) => setForm((f) => ({ ...f, nextAction: e.target.value }))}
              className={inputClass}
              placeholder="¿Qué hay que hacer para avanzar ahora mismo?"
            />
          </Field>

          <Field label="Color del proyecto">
            <div className="flex items-center gap-2 flex-wrap">
              {PROJECT_COLORS.map((color) => (
                <button
                  key={color}
                  onClick={() => setForm((f) => ({ ...f, color }))}
                  className={`w-7 h-7 rounded-full transition-transform ${form.color === color ? 'scale-125 ring-2 ring-white ring-offset-2 ring-offset-surface-card' : ''}`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </Field>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button variant="primary" size="sm" onClick={handleSave}>
              {editingProject ? 'Guardar cambios' : 'Crear proyecto'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

const inputClass = 'w-full bg-surface-muted border border-surface-border rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-brand-purple transition-colors'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs text-gray-500 uppercase tracking-wider block mb-1.5">{label}</label>
      {children}
    </div>
  )
}
