import React, { memo } from 'react'
import type { JSX } from 'react'
import { HighlightText } from './HighlightText.js'
import { getMessages } from './i18n.js'
import {
  FileGlyphIcon,
  IconAt,
  IconChevronRight,
  IconFolder,
  IconTarget,
} from './icons.js'
import { formatMentionText } from './mention.js'
import { formatFileSize } from './tree-utils.js'
import type { FileItem, VisibleFlatRow } from './types.js'

interface FileTreeRowProps {
  row: VisibleFlatRow
  query: string
  isSelected: boolean
  isFocused: boolean
  isLocated?: boolean
  showLocate?: boolean
  onLocate?: (e: React.MouseEvent, item: FileItem) => void
  onSelect: (path: string) => void
  onToggleExpand: (path: string) => void
  onOpenFile: (path: string) => void
  onMention: (e: React.MouseEvent, item: FileItem) => void
  onRevealInExplorer: (e: React.MouseEvent, item: FileItem) => void
  onOpenDefaultApp: (e: React.MouseEvent, item: FileItem) => void
  onCopyPath: (e: React.MouseEvent, path: string) => void
  onContextMenu: (e: React.MouseEvent, item: FileItem) => void
}

const INDENT_STEP = 14
const BASE_PAD = 8

function IndentGuides({ depth }: { depth: number }): JSX.Element | null {
  if (depth <= 0) return null
  const lines: JSX.Element[] = []
  for (let i = 0; i < depth; i += 1) {
    lines.push(
      <span
        key={i}
        className="dsh-files-indent-guide"
        aria-hidden="true"
        style={{ left: `${BASE_PAD + i * INDENT_STEP + 5}px` }}
      />,
    )
  }
  return <>{lines}</>
}

export const FileTreeRow = memo(function FileTreeRow(props: FileTreeRowProps): JSX.Element {
  const {
    row,
    query,
    isSelected,
    isFocused,
    isLocated = false,
    showLocate = false,
    onLocate,
    onSelect,
    onToggleExpand,
    onOpenFile,
    onMention,
    onContextMenu,
  } = props

  const m = getMessages()
  const indentPx = row.depth * INDENT_STEP + BASE_PAD
  const stateCls = `${isSelected ? ' is-selected' : ''}${isFocused ? ' is-focused' : ''}${isLocated ? ' is-located' : ''}`

  const handleDragStart = (e: React.DragEvent) => {
    const mention = formatMentionText(row.path, row.isDirectory)
    e.dataTransfer.setData('text/plain', mention)
    e.dataTransfer.effectAllowed = 'copy'
  }

  const actions = (
    <div className="dsh-files-row-actions">
      {showLocate && onLocate && (
        <button
          type="button"
          className="dsh-files-action-btn dsh-files-action-locate"
          onClick={e => onLocate(e, row.item)}
          title={m.locateInTreeTip}
          aria-label={m.locateInTreeTip}
        >
          <IconTarget size={12} />
        </button>
      )}
      <button
        type="button"
        className="dsh-files-action-btn dsh-files-action-at"
        onClick={e => onMention(e, row.item)}
        title={row.isDirectory ? m.mentionDirTip : m.mentionFileTip}
        aria-label={row.isDirectory ? m.mentionDirTip : m.mentionFileTip}
      >
        <IconAt size={12} />
      </button>
    </div>
  )

  if (row.isDirectory) {
    return (
      <div
        className={`dsh-files-dir-row${stateCls}`}
        data-tree-path={row.path}
        draggable
        onDragStart={handleDragStart}
        style={{ paddingLeft: `${indentPx}px` }}
        onClick={() => {
          onSelect(row.path)
          onToggleExpand(row.path)
        }}
        onContextMenu={e => onContextMenu(e, row.item)}
      >
        <IndentGuides depth={row.depth} />
        <span className={`dsh-files-chevron-wrap ${row.isExpanded ? 'is-expanded' : ''}`}>
          <IconChevronRight size={11} />
        </span>
        <span className="dsh-files-folder-icon">
          <IconFolder size={14} open={row.isExpanded} />
        </span>
        <span className="dsh-files-folder-name" title={row.path}>
          <HighlightText text={row.displayName} query={query} />
        </span>
        <span className="dsh-files-count-badge">{row.childCount}</span>
        {actions}
      </div>
    )
  }

  return (
    <div
      className={`dsh-files-row${stateCls}`}
      data-tree-path={row.path}
      draggable
      onDragStart={handleDragStart}
      style={{ paddingLeft: `${indentPx}px` }}
      onClick={() => {
        onSelect(row.path)
        onOpenFile(row.path)
      }}
      onContextMenu={e => onContextMenu(e, row.item)}
      title={row.path}
    >
      <IndentGuides depth={row.depth} />
      <span className="dsh-files-file-glyph">
        <FileGlyphIcon filename={row.name} size={14} />
      </span>
      <span className="dsh-files-name">
        <HighlightText text={row.displayName} query={query} />
      </span>
      {row.size !== undefined && (
        <span className="dsh-files-size" title={`${row.size} B`}>
          {formatFileSize(row.size)}
        </span>
      )}
      {actions}
    </div>
  )
}, (prev, next) => {
  return (
    prev.row.id === next.row.id &&
    prev.row.displayName === next.row.displayName &&
    prev.row.isExpanded === next.row.isExpanded &&
    prev.row.depth === next.row.depth &&
    prev.row.childCount === next.row.childCount &&
    prev.row.size === next.row.size &&
    prev.query === next.query &&
    prev.isSelected === next.isSelected &&
    prev.isFocused === next.isFocused &&
    prev.isLocated === next.isLocated &&
    prev.showLocate === next.showLocate
  )
})
