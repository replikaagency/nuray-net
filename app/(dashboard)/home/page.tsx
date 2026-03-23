import { CommandCenter } from '@/components/home/CommandCenter'

export default function HomePage() {
  return (
    <div className="h-full">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Command Center</h1>
        <p className="text-sm text-gray-500 mt-1">¿Qué debes hacer hoy? Queda claro en menos de 5 segundos.</p>
      </div>
      <CommandCenter />
    </div>
  )
}
