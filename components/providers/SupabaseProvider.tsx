'use client'

import { useEffect, useRef } from 'react'
import { useAppStore } from '@/store/app-store'
import { isSupabaseConfigured } from '@/lib/dal'

/**
 * Carga datos de Supabase usando NEXT_PUBLIC_DEFAULT_USER_ID (un solo “dueño” en BD).
 * El acceso a la app lo controla la cookie de sesión (proxy + /api/auth/login), no Supabase Auth.
 */
export function SupabaseProvider({ children }: { children: React.ReactNode }) {
  const { setCurrentUserId, initFromSupabase } = useAppStore()
  const initialized = useRef(false)

  useEffect(() => {
    if (initialized.current) return
    initialized.current = true

    if (!isSupabaseConfigured()) return

    const defaultUserId = process.env.NEXT_PUBLIC_DEFAULT_USER_ID ?? ''
    if (!defaultUserId) return

    setCurrentUserId(defaultUserId)
    void initFromSupabase()
  }, [setCurrentUserId, initFromSupabase])

  return <>{children}</>
}
