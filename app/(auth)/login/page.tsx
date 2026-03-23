'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Zap, Lock, AlertCircle } from 'lucide-react'

export default function LoginPage() {
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string }
        if (res.status === 500 && data.error === 'missing_env') {
          setError(data.message ?? 'Falta NURAY_APP_PASSWORD en .env.local')
        } else {
          setError('Contraseña incorrecta.')
        }
        return
      }

      window.location.assign('/home')
    } catch {
      setError('No se pudo contactar con el servidor. ¿Está arrancado next dev?')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-md">
      <div className="flex flex-col items-center mb-8">
        <div className="w-12 h-12 rounded-2xl bg-brand-purple/20 border border-brand-purple/30 flex items-center justify-center mb-4">
          <Zap size={22} className="text-brand-purple" />
        </div>
        <h1 className="text-2xl font-bold text-white">Nuray Net</h1>
        <p className="text-sm text-gray-500 mt-1">Organiza. Ejecuta. Escala.</p>
      </div>

      <div className="rounded-2xl bg-surface-card border border-surface-border p-8">
        <h2 className="text-lg font-semibold text-white mb-6">Iniciar sesión</h2>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-xs text-gray-500 uppercase tracking-wider block mb-1.5">Contraseña</label>
            <div className="relative">
              <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600" />
              <input
                type="password"
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-surface-muted border border-surface-border rounded-lg pl-9 pr-3 py-2.5 text-sm text-white placeholder-gray-700 outline-none focus:border-brand-purple transition-colors"
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-red-950/30 border border-red-900/40 text-red-400 text-sm">
              <AlertCircle size={14} className="flex-shrink-0 mt-0.5" />
              {error}
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            className="w-full justify-center mt-2"
            disabled={loading}
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </Button>
        </form>

        <p className="text-xs text-gray-600 text-center mt-6">
          Uso interno. La contraseña se define en <code className="text-gray-500">NURAY_APP_PASSWORD</code> (servidor).
        </p>
      </div>
    </div>
  )
}
