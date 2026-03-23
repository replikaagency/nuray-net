'use client'

import { Modal } from '@/components/ui/Modal'
import { KEYBOARD_SHORTCUTS } from '@/hooks/useKeyboardShortcuts'

interface ShortcutsModalProps {
  open: boolean
  onClose: () => void
}

export function ShortcutsModal({ open, onClose }: ShortcutsModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="Atajos de teclado" size="sm">
      <div className="space-y-2">
        {KEYBOARD_SHORTCUTS.map(({ key, description }) => (
          <div key={key} className="flex items-center justify-between py-2 border-b border-surface-border/50 last:border-b-0">
            <span className="text-sm text-gray-300">{description}</span>
            <kbd className="text-xs bg-surface-muted border border-surface-border px-2 py-1 rounded font-mono text-gray-400">
              {key}
            </kbd>
          </div>
        ))}
      </div>
      <p className="text-xs text-gray-600 mt-4">Los atajos funcionan cuando no hay ningún campo de texto seleccionado.</p>
    </Modal>
  )
}
