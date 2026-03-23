'use client'

import { useState } from 'react'
import { useAppStore } from '@/store/app-store'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Plus, Trash2, CheckCircle2, Circle } from 'lucide-react'
import type { Project, Priority } from '@/lib/types'

interface ProjectTasksModalProps {
  project: Project
  open: boolean
  onClose: () => void
}

const priorityColors: Record<Priority, string> = {
  low: '#6B7280',
  medium: '#F59E0B',
  high: '#EF4444',
  critical: '#EC4899',
}

const inputClass =
  'w-full bg-surface-muted border border-surface-border rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-brand-purple transition-colors'

export function ProjectTasksModal({ project, open, onClose }: ProjectTasksModalProps) {
  const { tasks, addTask, updateTask, deleteTask, currentUserId } = useAppStore()
  const [newTitle, setNewTitle] = useState('')
  const [newPriority, setNewPriority] = useState<Priority>('medium')

  const projectTasks = tasks.filter((t) => t.projectId === project.id)

  function handleAdd() {
    if (!newTitle.trim()) return
    addTask({
      title: newTitle.trim(),
      projectId: project.id,
      status: 'pending',
      priority: newPriority,
      tags: [],
      ownerId: currentUserId,
    })
    setNewTitle('')
    setNewPriority('medium')
  }

  function toggleComplete(taskId: string, current: string) {
    updateTask(taskId, {
      status: current === 'completed' ? 'pending' : 'completed',
    })
  }

  const pending = projectTasks.filter((t) => t.status !== 'completed')
  const completed = projectTasks.filter((t) => t.status === 'completed')

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Tareas — ${project.name}`}
      size="md"
    >
      {/* Add new task */}
      <div className="flex gap-2 mb-5">
        <input
          autoFocus
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          className={inputClass}
          placeholder="Nueva tarea..."
        />
        <select
          value={newPriority}
          onChange={(e) => setNewPriority(e.target.value as Priority)}
          className="bg-surface-muted border border-surface-border rounded-lg px-2 py-2 text-xs text-gray-300 outline-none focus:border-brand-purple"
        >
          <option value="low">Baja</option>
          <option value="medium">Media</option>
          <option value="high">Alta</option>
          <option value="critical">Crítica</option>
        </select>
        <Button variant="primary" size="sm" onClick={handleAdd}>
          <Plus size={14} />
        </Button>
      </div>

      {/* Pending tasks */}
      <div className="space-y-1 mb-4">
        {pending.length === 0 && completed.length === 0 && (
          <p className="text-sm text-gray-600 text-center py-6">
            No hay tareas. Añade la primera arriba.
          </p>
        )}
        {pending.map((task) => (
          <div
            key={task.id}
            className="flex items-center gap-2 px-3 py-2.5 rounded-lg hover:bg-surface-hover group"
          >
            <button
              onClick={() => toggleComplete(task.id, task.status)}
              className="flex-shrink-0 text-gray-600 hover:text-emerald-400 transition-colors"
            >
              <Circle size={16} />
            </button>
            <span className="flex-1 text-sm text-gray-200">{task.title}</span>
            <span
              className="text-[10px] uppercase font-semibold tracking-wider"
              style={{ color: priorityColors[task.priority] }}
            >
              {task.priority === 'low' ? 'Baja' : task.priority === 'medium' ? 'Media' : task.priority === 'high' ? 'Alta' : 'Crítica'}
            </span>
            <button
              onClick={() => deleteTask(task.id)}
              className="opacity-0 group-hover:opacity-100 text-gray-600 hover:text-red-400 transition-all"
            >
              <Trash2 size={13} />
            </button>
          </div>
        ))}
      </div>

      {/* Completed tasks */}
      {completed.length > 0 && (
        <>
          <p className="text-[10px] uppercase tracking-wider text-gray-600 mb-2">
            Completadas ({completed.length})
          </p>
          <div className="space-y-1">
            {completed.map((task) => (
              <div
                key={task.id}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-surface-hover group opacity-50"
              >
                <button
                  onClick={() => toggleComplete(task.id, task.status)}
                  className="flex-shrink-0 text-emerald-500 hover:text-gray-500 transition-colors"
                >
                  <CheckCircle2 size={16} />
                </button>
                <span className="flex-1 text-sm text-gray-400 line-through">{task.title}</span>
                <button
                  onClick={() => deleteTask(task.id)}
                  className="opacity-0 group-hover:opacity-100 text-gray-600 hover:text-red-400 transition-all"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </Modal>
  )
}
