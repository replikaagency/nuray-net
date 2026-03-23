import { KanbanBoard } from '@/components/kanban/KanbanBoard'

export default function KanbanPage() {
  return (
    <div className="h-full flex flex-col">
      <div className="mb-5 flex-shrink-0 lg:mb-6">
        <h1 className="text-2xl font-bold text-white lg:text-3xl lg:tracking-tight">Kanban</h1>
        <p className="text-sm text-gray-500 mt-1 lg:text-base lg:text-gray-400 lg:max-w-xl">
          Arrastra las tareas entre columnas para actualizar su estado.
        </p>
      </div>
      <div className="flex-1 min-h-0">
        <KanbanBoard />
      </div>
    </div>
  )
}
