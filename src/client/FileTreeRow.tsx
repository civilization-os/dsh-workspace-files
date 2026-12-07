import React, { memo } from 'react'
import type { JSX } from 'react'
import { HighlightText } from './HighlightText.js'
import { getMessages } from './i18n.js'
import {
  FileGlyphIcon,
  IconAt,
  IconChevronRight,
  IconCopy,
  IconExplorer,
  IconExternalApp,
  IconFolder,
} from './icons.js'
import { formatMentionText } from './mention.js'
import { formatFileSize } from './tree-utils.js'
import type { FileItem, VisibleFlatRow } from './types.js'

interface FileTreeRowProps {
  row: VisibleFlatRow
  query: string
  isSelected: boolean
  isFocused: boolean
  onSelect: (path: string) => void
  onToggleExpand: (path: string) => void
  onOpenFile: (path: string) => void
  onMention: (e: React.MouseEvent, item: FileItem) => void
  onRevealInExplorer: (e: React.MouseEvent, item: FileItem) => void
  onOpenDefaultApp: (e: React.MouseEvent, item: FileItem) => void
  onCopyPath: (e: React.MouseEvent, path: string) => void
  onContextMenu: (e: React.MouseEvent, item: FileItem) => void
}

export const FileTreeRow = memo(function FileTreeRow(props: FileTreeRowProps): JSX.Element {
  const {
    row,
    query,
    isSelected,
    isFocused,
    onSelect,
    onToggleExpand,
    onOpenFile,
    onMention,
    onRevealInExplorer,
    onOpenDefaultApp,
    onCopyPath,
    onContextMenu,
  } = props

  const m = getMessages()
  const indentPx = row.depth * 14 + 8
  const stateCls = `${isSelected ? ' is-selected' : ''}${isFocused ? ' is-focused' : ''}`

  const handleDragStart = (e: React.DragEvent) => {
    const mention = formatMentionText(row.path, row.isDirectory)
    e.dataTransfer.setData('text/plain', mention)
    e.dataTransfer.effectAllowed = 'copy'
  }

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

        <div className="dsh-files-row-actions">
          <button
            type="button"
            className="dsh-files-action-btn dsh-files-action-at"
            onClick={e => onMention(e, row.item)}
            title={m.mentionDirTip}
          >
            <IconAt size={12} />
            <span className="dsh-files-action-at-text">{m.atShort}</span>
          </button>
          <button
            type="button"
            className="dsh-files-action-btn"
            onClick={e => onRevealInExplorer(e, row.item)}
            title={m.revealDirTip}
          >
            <IconExplorer size={12} />
          </button>
          <button
            type="button"
            className="dsh-files-action-btn"
            onClick={e => onOpenDefaultApp(e, row.item)}
            title={m.openDefaultTip}
          >
            <IconExternalApp size={12} />
          </button>
          <button
            type="button"
            className="dsh-files-action-btn"
            onClick={e => onCopyPath(e, row.path)}
            title={m.copyRelTip}
          >
            <IconCopy size={12} />
          </button>
        </div>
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

      <div className="dsh-files-row-actions">
        <button
          type="button"
          className="dsh-files-action-btn dsh-files-action-at"
          onClick={e => onMention(e, row.item)}
          title={m.mentionFileTip}
        >
          <IconAt size={12} />
          <span className="dsh-files-action-at-text">{m.atShort}</span>
        </button>
        <button
          type="button"
          className="dsh-files-action-btn"
          onClick={e => onRevealInExplorer(e, row.item)}
          title={m.revealFileTip}
        >
          <IconExplorer size={12} />
        </button>
        <button
          type="button"
          className="dsh-files-action-btn"
          onClick={e => onOpenDefaultApp(e, row.item)}
          title={m.openDefaultTip}
        >
          <IconExternalApp size={12} />
        </button>
        <button
          type="button"
          className="dsh-files-action-btn"
          onClick={e => onCopyPath(e, row.path)}
          title={m.copyRelTip}
        >
          <IconCopy size={12} />
        </button>
      </div>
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
    prev.isFocused === next.isFocused
  )
})
