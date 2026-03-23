'use client'

import { Search, Plus, Menu } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

interface TopBarProps {
  onMenuOpen: () => void
  onQuickAdd: () => void
  onSearch: () => void
}

export function TopBar({ onMenuOpen, onQuickAdd, onSearch }: TopBarProps) {
  const todayLong = format(new Date(), "EEEE d 'de' MMMM", { locale: es })
  const todayShort = format(new Date(), 'EEE d MMM', { locale: es })

  return (
    <header className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-surface-border bg-surface-card/80 backdrop-blur-sm flex-shrink-0">
      <div className="flex items-center gap-3">
        {/* Hamburger — mobile only */}
        <button
          onClick={onMenuOpen}
          className="lg:hidden text-gray-500 hover:text-gray-200 transition-colors p-1 -ml-1"
          aria-label="Abrir menú"
        >
          <Menu size={20} />
        </button>

        {/* Date */}
        <p className="text-sm text-gray-500 capitalize">
          <span className="lg:hidden">{todayShort}</span>
          <span className="hidden lg:inline">{todayLong}</span>
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        <Button
          variant="ghost"
          size="sm"
          className="gap-2 text-gray-500 hidden md:flex"
          onClick={onSearch}
        >
          <Search size={14} />
          <span className="text-xs">Buscar...</span>
          <kbd className="text-[10px] bg-surface-border px-1.5 py-0.5 rounded text-gray-600">⌘K</kbd>
        </Button>

        <Button
          variant="primary"
          size="sm"
          onClick={onQuickAdd}
          className="gap-1.5"
        >
          <Plus size={14} />
          <span className="hidden sm:inline">Quick Add</span>
        </Button>
      </div>
    </header>
  )
}
