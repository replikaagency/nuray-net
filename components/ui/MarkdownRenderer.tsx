import { cn } from '@/lib/utils/cn'

interface MarkdownRendererProps {
  content: string
  className?: string
}

/**
 * Minimal Markdown renderer — supports:
 * # Heading 1, ## Heading 2, ### Heading 3
 * **bold**, _italic_, `code`
 * - unordered list items
 * > blockquote
 * --- horizontal rule
 * Plain paragraphs
 */
export function MarkdownRenderer({ content, className }: MarkdownRendererProps) {
  if (!content.trim()) {
    return <p className={cn('text-gray-600 italic text-sm', className)}>Sin contenido</p>
  }

  const lines = content.split('\n')
  const elements: React.ReactNode[] = []
  let listItems: string[] = []
  let key = 0

  function flushList() {
    if (listItems.length > 0) {
      elements.push(
        <ul key={key++} className="list-disc list-inside space-y-1 my-2 text-sm text-gray-300">
          {listItems.map((item, i) => (
            <li key={i} className="leading-relaxed">{renderInline(item)}</li>
          ))}
        </ul>
      )
      listItems = []
    }
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]

    // Heading 1
    if (line.startsWith('# ')) {
      flushList()
      elements.push(
        <h1 key={key++} className="text-xl font-bold text-white mt-5 mb-2 first:mt-0">
          {renderInline(line.slice(2))}
        </h1>
      )
      continue
    }

    // Heading 2
    if (line.startsWith('## ')) {
      flushList()
      elements.push(
        <h2 key={key++} className="text-base font-semibold text-white mt-4 mb-1.5 first:mt-0 border-b border-surface-border pb-1">
          {renderInline(line.slice(3))}
        </h2>
      )
      continue
    }

    // Heading 3
    if (line.startsWith('### ')) {
      flushList()
      elements.push(
        <h3 key={key++} className="text-sm font-semibold text-gray-200 mt-3 mb-1 first:mt-0">
          {renderInline(line.slice(4))}
        </h3>
      )
      continue
    }

    // Horizontal rule
    if (line.trim() === '---' || line.trim() === '***') {
      flushList()
      elements.push(<hr key={key++} className="border-surface-border my-4" />)
      continue
    }

    // Blockquote
    if (line.startsWith('> ')) {
      flushList()
      elements.push(
        <blockquote key={key++} className="border-l-2 border-brand-purple pl-3 my-2 text-sm text-gray-400 italic">
          {renderInline(line.slice(2))}
        </blockquote>
      )
      continue
    }

    // List item
    if (line.startsWith('- ') || line.startsWith('* ')) {
      listItems.push(line.slice(2))
      continue
    }

    // Empty line
    if (line.trim() === '') {
      flushList()
      elements.push(<div key={key++} className="h-2" />)
      continue
    }

    // Paragraph
    flushList()
    elements.push(
      <p key={key++} className="text-sm text-gray-300 leading-relaxed">
        {renderInline(line)}
      </p>
    )
  }

  flushList()

  return <div className={cn('space-y-0.5', className)}>{elements}</div>
}

/** Render inline markdown: **bold**, _italic_, `code` */
function renderInline(text: string): React.ReactNode {
  const parts: React.ReactNode[] = []
  let remaining = text
  let key = 0

  while (remaining.length > 0) {
    // Bold: **text**
    const boldMatch = remaining.match(/\*\*(.+?)\*\*/)
    // Italic: _text_
    const italicMatch = remaining.match(/_(.+?)_/)
    // Code: `text`
    const codeMatch = remaining.match(/`(.+?)`/)

    const matches = [
      boldMatch && { match: boldMatch, type: 'bold', index: boldMatch.index! },
      italicMatch && { match: italicMatch, type: 'italic', index: italicMatch.index! },
      codeMatch && { match: codeMatch, type: 'code', index: codeMatch.index! },
    ].filter(Boolean) as Array<{ match: RegExpMatchArray; type: string; index: number }>

    if (matches.length === 0) {
      parts.push(remaining)
      break
    }

    // Find the earliest match
    const earliest = matches.reduce((a, b) => a.index < b.index ? a : b)
    const { match, type, index } = earliest

    if (index > 0) {
      parts.push(remaining.slice(0, index))
    }

    if (type === 'bold') {
      parts.push(<strong key={key++} className="font-semibold text-white">{match[1]}</strong>)
    } else if (type === 'italic') {
      parts.push(<em key={key++} className="italic text-gray-200">{match[1]}</em>)
    } else if (type === 'code') {
      parts.push(
        <code key={key++} className="text-xs bg-surface-muted border border-surface-border rounded px-1.5 py-0.5 font-mono text-brand-purple">
          {match[1]}
        </code>
      )
    }

    remaining = remaining.slice(index + match[0].length)
  }

  return parts.length === 1 ? parts[0] : <>{parts}</>
}
