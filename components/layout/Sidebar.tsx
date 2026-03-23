'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Home,
  Calendar,
  LayoutGrid,
  FolderOpen,
  Lightbulb,
  Target,
  FileText,
  Settings,
  Zap,
  LogOut,
} from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { useAppStore } from '@/store/app-store'
import { useMemo } from 'react'

const navItems = [
  { href: '/home', label: 'Home', icon: Home, accent: true },
  { href: '/calendar', label: 'Calendar', icon: Calendar },
  { href: '/kanban', label: 'Kanban', icon: LayoutGrid },
  { href: '/projects', label: 'Proyectos', icon: FolderOpen },
  { href: '/ideas', label: 'Ideas', icon: Lightbulb },
  { href: '/weekly-focus', label: 'Weekly Focus', icon: Target },
  { href: '/notes', label: 'Notas', icon: FileText },
]

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname()
  const { tasks, currentUserId } = useAppStore()

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    window.location.assign('/login')
  }

  const overdueTasks = useMemo(() => {
    const today = new Date().toISOString().split('T')[0]
    return tasks.filter(
      (t) => t.dueDate && t.dueDate < today && t.status !== 'completed' && t.status !== 'archived'
    ).length
  }, [tasks])

  return (
    <aside
      className={cn(
        'flex flex-col w-56 bg-surface-card border-r border-surface-border flex-shrink-0',
        // Desktop: always visible
        'lg:relative lg:translate-x-0 lg:h-full',
        // Mobile: fixed drawer
        'fixed inset-y-0 left-0 z-50 h-full transition-transform duration-300 ease-in-out',
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      )}
    >
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-surface-border">
        <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-brand-purple/20 border border-brand-purple/30">
          <Zap size={14} className="text-brand-purple" />
        </div>
        <div>
          <span className="text-white font-bold text-sm tracking-wide">NURAY NET</span>
          <p className="text-gray-600 text-[10px] leading-none mt-0.5">Organiza. Ejecuta. Escala.</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(({ href, label, icon: Icon, accent }) => {
          const isActive = pathname === href || (href !== '/home' && pathname.startsWith(href))
          const showBadge = href === '/kanban' && overdueTasks > 0

          return (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-brand-purple/15 text-white border border-brand-purple/20'
                  : 'text-gray-500 hover:text-gray-200 hover:bg-surface-hover',
                accent && !isActive && 'text-gray-400'
              )}
            >
              <div className="relative flex-shrink-0">
                <Icon
                  size={16}
                  className={cn(isActive ? 'text-brand-purple' : 'text-current')}
                />
                {showBadge && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[14px] h-3.5 px-0.5 rounded-full bg-red-500 text-[9px] font-bold text-white flex items-center justify-center leading-none">
                    {overdueTasks > 9 ? '9+' : overdueTasks}
                  </span>
                )}
              </div>
              {label}
              {isActive && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-brand-purple" />
              )}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 pb-4 border-t border-surface-border pt-3">
        <Link
          href="/settings"
          onClick={onClose}
          className={cn(
            'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150',
            pathname === '/settings'
              ? 'bg-brand-purple/15 text-white border border-brand-purple/20'
              : 'text-gray-500 hover:text-gray-200 hover:bg-surface-hover'
          )}
        >
          <Settings size={16} />
          Configuración
        </Link>

        {/* User + logout */}
        <div className="flex items-center gap-2 px-3 py-2 mt-1">
          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-brand-purple to-brand-blue flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0">
            {currentUserId ? currentUserId[0].toUpperCase() : '?'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] text-gray-500 truncate font-mono">
              {currentUserId ? currentUserId.slice(0, 8) + '…' : 'local'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Cerrar sesión"
            className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded text-gray-600 hover:text-red-400 hover:bg-red-950/30 transition-colors"
          >
            <LogOut size={13} />
          </button>
        </div>
      </div>
    </aside>
  )
}
