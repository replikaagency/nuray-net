'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface ShortcutOptions {
  onOpenQuickAdd?: (mode?: 'task' | 'idea' | 'project') => void
  onOpenSearch?: () => void
  onOpenHelp?: () => void
}

/** Returns true if the event target is an editable input */
function isInputFocused(): boolean {
  const tag = document.activeElement?.tagName
  const editable = (document.activeElement as HTMLElement)?.isContentEditable
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!editable
}

export function useKeyboardShortcuts({
  onOpenQuickAdd,
  onOpenSearch,
  onOpenHelp,
}: ShortcutOptions) {
  const router = useRouter()

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Skip if user is typing
      if (isInputFocused()) return
      // Skip if modifier keys are pressed (except for ⌘K which is handled in TopBar)
      if (e.metaKey || e.ctrlKey || e.altKey) return

      switch (e.key) {
        case 'n':
        case 'N':
          e.preventDefault()
          onOpenQuickAdd?.('task')
          break
        case 'p':
        case 'P':
          e.preventDefault()
          onOpenQuickAdd?.('project')
          break
        case 'i':
        case 'I':
          e.preventDefault()
          onOpenQuickAdd?.('idea')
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
          onOpenHelp?.()
          break
      }
    }

    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [router, onOpenQuickAdd, onOpenSearch, onOpenHelp])
}

export const KEYBOARD_SHORTCUTS = [
  { key: 'N', description: 'Nueva tarea (Quick Add)' },
  { key: 'P', description: 'Nuevo proyecto (Quick Add)' },
  { key: 'I', description: 'Nueva idea (Quick Add)' },
  { key: '1', description: 'Ir a Home' },
  { key: '2', description: 'Ir a Kanban' },
  { key: '3', description: 'Ir a Proyectos' },
  { key: '4', description: 'Ir a Ideas' },
  { key: '⌘K', description: 'Búsqueda global' },
  { key: '?', description: 'Mostrar atajos' },
]
