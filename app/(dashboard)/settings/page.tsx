'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { CheckCircle2, ExternalLink, Database, Zap, Code2, Download, User, LogOut } from 'lucide-react'
import { useAppStore } from '@/store/app-store'

const inputClass = 'w-full bg-surface-muted border border-surface-border rounded-lg px-3 py-2.5 min-h-[44px] text-sm text-white outline-none focus:border-brand-purple transition-colors'

export default function SettingsPage() {
  const { projects, tasks, ideas, notes, calendarEvents, weeklyFocus } = useAppStore()

  const [supabaseUrl, setSupabaseUrl] = useState('')
  const [supabaseKey, setSupabaseKey] = useState('')
  const [savedDb, setSavedDb] = useState(false)

  // Profile state — reads from store/localStorage in a real implementation
  const [profileName, setProfileName] = useState('Armando')
  const [profileRole, setProfileRole] = useState('Founder')
  const [teamName, setTeamName] = useState('')
  const [savedProfile, setSavedProfile] = useState(false)

  function handleSaveDb() {
    // In a real app: store in .env or server-side
    setSavedDb(true)
    setTimeout(() => setSavedDb(false), 2500)
  }

  function handleSaveProfile() {
    // In a real app: update store user profile
    setSavedProfile(true)
    setTimeout(() => setSavedProfile(false), 2500)
  }

  function handleExportJSON() {
    const data = {
      exportedAt: new Date().toISOString(),
      projects,
      tasks,
      ideas,
      notes,
      calendarEvents,
      weeklyFocus,
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `nuray-net-backup-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Configuración</h1>
        <p className="text-sm text-gray-500 mt-1">Ajusta las conexiones y preferencias de Nuray Net.</p>
      </div>

      <div className="space-y-6">

        {/* ── PERFIL ── */}
        <section className="rounded-xl bg-surface-card border border-surface-border p-6">
          <div className="flex items-center gap-2 mb-4">
            <User size={16} className="text-brand-purple" />
            <h2 className="text-sm font-semibold text-white">Perfil de usuario</h2>
          </div>

          <div className="flex items-center gap-4 mb-5">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-brand-purple to-brand-blue flex items-center justify-center text-xl font-bold text-white flex-shrink-0">
              {profileName.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-sm text-gray-300">{profileName || 'Sin nombre'}</p>
              <p className="text-xs text-gray-600">{profileRole || 'Sin rol'}</p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-xs text-gray-500 uppercase tracking-wider block mb-1.5">Nombre</label>
              <input
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className={inputClass}
                placeholder="Tu nombre"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 uppercase tracking-wider block mb-1.5">Rol</label>
              <input
                value={profileRole}
                onChange={(e) => setProfileRole(e.target.value)}
                className={inputClass}
                placeholder="Ej: Co-founder, CTO, Product Manager..."
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 uppercase tracking-wider block mb-1.5">Nombre del equipo / compañero (opcional)</label>
              <input
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                className={inputClass}
                placeholder="Ej: Nuray, MiEquipo..."
              />
            </div>
          </div>

          <Button variant="primary" size="sm" className="mt-4 min-h-[44px]" onClick={handleSaveProfile}>
            {savedProfile ? <><CheckCircle2 size={13} /> Guardado</> : 'Guardar perfil'}
          </Button>
        </section>

        {/* ── SUPABASE ── */}
        <section className="rounded-xl bg-surface-card border border-surface-border p-6">
          <div className="flex items-center gap-2 mb-4">
            <Database size={16} className="text-emerald-400" />
            <h2 className="text-sm font-semibold text-white">Base de Datos — Supabase</h2>
          </div>
          <p className="text-xs text-gray-500 mb-4">
            Conecta tu proyecto de Supabase para persistir los datos. Mientras tanto, los datos se guardan solo en memoria.
          </p>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-gray-500 uppercase tracking-wider block mb-1.5">URL del proyecto</label>
              <input
                value={supabaseUrl}
                onChange={(e) => setSupabaseUrl(e.target.value)}
                className={`${inputClass} font-mono`}
                placeholder="https://xxxx.supabase.co"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 uppercase tracking-wider block mb-1.5">Anon Key</label>
              <input
                type="password"
                value={supabaseKey}
                onChange={(e) => setSupabaseKey(e.target.value)}
                className={`${inputClass} font-mono`}
                placeholder="eyJhbGci..."
              />
            </div>
          </div>
          <div className="flex items-center gap-2 mt-4 flex-wrap">
            <Button variant="primary" size="sm" onClick={handleSaveDb} className="min-h-[44px]">
              {savedDb ? <><CheckCircle2 size={13} /> Guardado</> : 'Guardar conexión'}
            </Button>
            <Button variant="ghost" size="sm" className="gap-1.5 text-gray-500 min-h-[44px]">
              <ExternalLink size={13} /> Ver schema SQL
            </Button>
          </div>
        </section>

        {/* ── SCHEMA INFO ── */}
        <section className="rounded-xl bg-surface-card border border-surface-border p-6">
          <div className="flex items-center gap-2 mb-4">
            <Code2 size={16} className="text-brand-purple" />
            <h2 className="text-sm font-semibold text-white">Pasos para conectar Supabase</h2>
          </div>
          <ol className="space-y-3 text-sm text-gray-400">
            <li className="flex items-start gap-2.5">
              <span className="text-brand-purple font-mono mt-0.5">1.</span>
              Crea un proyecto en <a href="https://supabase.com" target="_blank" rel="noreferrer" className="text-brand-purple underline">supabase.com</a>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-brand-purple font-mono mt-0.5">2.</span>
              Ejecuta el schema SQL en <code className="text-xs bg-surface-muted px-1.5 py-0.5 rounded">lib/supabase/schema.sql</code>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-brand-purple font-mono mt-0.5">3.</span>
              Copia la URL y Anon Key de <em>Settings → API</em> en tu proyecto
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-brand-purple font-mono mt-0.5">4.</span>
              Crea un archivo <code className="text-xs bg-surface-muted px-1.5 py-0.5 rounded">.env.local</code> con las variables
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-brand-purple font-mono mt-0.5">5.</span>
              Reinicia el servidor de desarrollo
            </li>
          </ol>
        </section>

        {/* ── DATOS ── */}
        <section className="rounded-xl bg-surface-card border border-surface-border p-6">
          <div className="flex items-center gap-2 mb-4">
            <Zap size={16} className="text-brand-blue" />
            <h2 className="text-sm font-semibold text-white">Datos y exportación</h2>
          </div>
          <p className="text-xs text-gray-500 mb-4">
            Exporta todos tus datos en formato JSON para respaldo o migración.
          </p>

          {/* Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
            {[
              { label: 'Proyectos', count: projects.length },
              { label: 'Tareas', count: tasks.length },
              { label: 'Ideas', count: ideas.length },
              { label: 'Notas', count: notes.length },
              { label: 'Eventos', count: calendarEvents.length },
              { label: 'Weekly Focus', count: weeklyFocus.length },
            ].map(({ label, count }) => (
              <div key={label} className="rounded-lg bg-surface-muted px-3 py-2.5">
                <p className="text-xs text-gray-500">{label}</p>
                <p className="text-lg font-bold text-white">{count}</p>
              </div>
            ))}
          </div>

          <Button variant="outline" size="sm" onClick={handleExportJSON} className="gap-1.5 min-h-[44px]">
            <Download size={14} /> Exportar como JSON
          </Button>
        </section>

      </div>
    </div>
  )
}
