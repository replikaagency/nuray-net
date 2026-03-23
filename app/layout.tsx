import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Nuray Net — Organiza. Ejecuta. Escala.',
  description: 'Sistema de decisión para founders. Reduce el caos mental, fuerza la claridad.',
  icons: { icon: '/favicon.ico' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className="dark">
      <body>{children}</body>
    </html>
  )
}
