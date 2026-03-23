import { WeeklyCalendar } from '@/components/calendar/WeeklyCalendar'

export default function CalendarPage() {
  return (
    <div className="h-full flex flex-col">
      <div className="mb-5 flex-shrink-0">
        <h1 className="text-2xl font-bold text-white">Calendario</h1>
        <p className="text-sm text-gray-500 mt-1">Planifica bloques de trabajo real, no solo listas de tareas.</p>
      </div>
      <div className="flex-1 min-h-0">
        <WeeklyCalendar />
      </div>
    </div>
  )
}
