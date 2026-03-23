import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Iniciar sesión — Nuray Net',
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-4">
      {children}
    </div>
  )
}
