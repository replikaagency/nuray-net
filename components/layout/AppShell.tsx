'use client'

import { useState, useCallback, useEffect } from 'react'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'
import { QuickAdd } from '@/components/quick-add/QuickAdd'
import { GlobalSearch } from '@/components/search/GlobalSearch'
import { ShortcutsModal } from '@/components/shortcuts/ShortcutsModal'
import { ToastProvider } from '@/components/ui/Toast'
import { useRouter } from 'next/navigation'

interface AppShellProps {
  children: React.ReactNode
}

function isInputFocused(): boolean {
  const tag = document.activeElement?.tagName
  const editable = (document.activeElement as HTMLElement)?.isContentEditable
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!editable
}

export function AppShell({ children }: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [quickAddOpen, setQuickAddOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  const router = useRouter()

  // ─── Global keyboard shortcuts ─────────────────────────────────────
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // ⌘K → search (works even in inputs)
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setSearchOpen(true)
        return
      }

      // All other shortcuts require no input focus
      if (isInputFocused()) return
      if (e.metaKey || e.ctrlKey || e.altKey) return

      switch (e.key) {
        case 'n':
        case 'N':
          e.preventDefault()
          setQuickAddOpen(true)
          break
        case 'p':
        case 'P':
          e.preventDefault()
          setQuickAddOpen(true)
          break
        case 'i':
        case 'I':
          e.preventDefault()
          setQuickAddOpen(true)
          break
        case '1':
          e.preventDefault()
          router.push('/home')
          break
        case '2':
          e.preventDefault()
          router.push('/kanban')
          break
        case '3':
          e.preventDefault()
          router.push('/projects')
          break
        case '4':
          e.preventDefault()
          router.push('/ideas')
          break
        case '?':
          e.preventDefault()
          setShortcutsOpen(true)
          break
      }
    }

    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [router])

  return (
    <ToastProvider>
      <div className="flex h-[100dvh] bg-surface overflow-hidden">
        {/* Mobile overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
          <TopBar
            onMenuOpen={() => setSidebarOpen(true)}
            onQuickAdd={() => setQuickAddOpen(true)}
            onSearch={() => setSearchOpen(true)}
          />
          <main className="flex-1 overflow-y-auto p-4 sm:p-6">
            {children}
          </main>
        </div>
      </div>

      {/* Global modals — single instances */}
      <QuickAdd open={quickAddOpen} onClose={() => setQuickAddOpen(false)} />
      <GlobalSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
      <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
    </ToastProvider>
  )
}
