import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { JSX } from 'react'
import { getMessages } from './i18n.js'
import {
  IconAt,
  IconCopy,
  IconEdit,
  IconExplorer,
  IconExternalApp,
  IconFolder,
  IconNewFile,
  IconNewFolder,
  IconTarget,
} from './icons.js'
import type { ContextMenuState, FileItem } from './types.js'

interface ContextMenuProps {
  menu: ContextMenuState | null
  isSearchActive?: boolean
  onClose: () => void
  onOpenOrJump: (item: FileItem) => void
  onLocateInTree?: (item: FileItem) => void
  onMention: (e: React.MouseEvent, item: FileItem) => void
  onStartCreate: (parentPath: string, isDirectory: boolean) => void
  onStartRename: (item: FileItem) => void
  onCopyRelPath: (e: React.MouseEvent, path: string) => void
  onCopyAbsPath: (e: React.MouseEvent, path: string) => void
  onRevealInExplorer: (e: React.MouseEvent, item: FileItem) => void
  onOpenDefaultApp: (e: React.MouseEvent, item: FileItem) => void
}

export function ContextMenu(props: ContextMenuProps): JSX.Element | null {
  const {
    menu,
    isSearchActive = false,
    onClose,
    onOpenOrJump,
    onLocateInTree,
    onMention,
    onStartCreate,
    onStartRename,
    onCopyRelPath,
    onCopyAbsPath,
    onRevealInExplorer,
    onOpenDefaultApp,
  } = props

  const m = getMessages()
  const menuRef = useRef<HTMLDivElement | null>(null)
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null)

  useLayoutEffect(() => {
    if (!menu) {
      setPos(null)
      return
    }
    const el = menuRef.current
    const vw = window.innerWidth
    const vh = window.innerHeight
    const w = el ? el.offsetWidth : 204
    const h = el ? el.offsetHeight : 280
    const left = Math.min(menu.x, Math.max(8, vw - w - 8))
    const top = Math.min(menu.y, Math.max(8, vh - h - 8))
    setPos({ left, top })
  }, [menu])

  useEffect(() => {
    if (!menu) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [menu, onClose])

  if (!menu) return null
  const { item } = menu
  const targetDir = item.isDirectory
    ? item.path
    : (item.path.includes('/') ? item.path.slice(0, item.path.lastIndexOf('/')) : '')

  return (
    <>
      <div
        className="dsh-files-ctx-backdrop"
        onClick={onClose}
        onContextMenu={e => {
          e.preventDefault()
          onClose()
        }}
      />
      <div
        ref={menuRef}
        className="dsh-files-ctx-menu"
        style={{
          left: pos ? pos.left : menu.x,
          top: pos ? pos.top : menu.y,
          visibility: pos ? 'visible' : 'hidden',
        }}
        onClick={e => e.stopPropagation()}
      >
        <button
          type="button"
          className="dsh-files-ctx-item is-primary"
          onClick={e => {
            onMention(e, item)
            onClose()
          }}
        >
          <IconAt size={13} />
          <span>{m.ctxMention}</span>
        </button>

        <button
          type="button"
          className="dsh-files-ctx-item"
          onClick={() => {
            onOpenOrJump(item)
            onClose()
          }}
        >
          <IconFolder size={13} />
          <span>{item.isDirectory ? m.ctxJumpDir : m.ctxOpenViewer}</span>
        </button>

        {onLocateInTree && isSearchActive && (
          <button
            type="button"
            className="dsh-files-ctx-item"
            onClick={() => {
              onLocateInTree(item)
              onClose()
            }}
          >
            <IconTarget size={13} />
            <span>{m.ctxLocateInTree}</span>
          </button>
        )}

        <div className="dsh-files-ctx-sep" />

        <button
          type="button"
          className="dsh-files-ctx-item"
          onClick={() => {
            onStartCreate(targetDir, false)
            onClose()
          }}
        >
          <IconNewFile size={13} />
          <span>{m.ctxNewFile}</span>
        </button>

        <button
          type="button"
          className="dsh-files-ctx-item"
          onClick={() => {
            onStartCreate(targetDir, true)
            onClose()
          }}
        >
          <IconNewFolder size={13} />
          <span>{m.ctxNewFolder}</span>
        </button>

        <button
          type="button"
          className="dsh-files-ctx-item"
          onClick={() => {
            onStartRename(item)
            onClose()
          }}
        >
          <IconEdit size={13} />
          <span>{m.ctxRename}</span>
        </button>

        <div className="dsh-files-ctx-sep" />

        <button
          type="button"
          className="dsh-files-ctx-item"
          onClick={e => {
            onCopyRelPath(e, item.path)
            onClose()
          }}
        >
          <IconCopy size={13} />
          <span>{m.ctxCopyRel}</span>
        </button>

        <button
          type="button"
          className="dsh-files-ctx-item"
          onClick={e => {
            onCopyAbsPath(e, item.path)
            onClose()
          }}
        >
          <IconCopy size={13} />
          <span>{m.ctxCopyAbs}</span>
        </button>

        <div className="dsh-files-ctx-sep" />

        <button
          type="button"
          className="dsh-files-ctx-item"
          onClick={e => {
            onRevealInExplorer(e, item)
            onClose()
          }}
        >
          <IconExplorer size={13} />
          <span>{m.ctxReveal}</span>
        </button>

        <button
          type="button"
          className="dsh-files-ctx-item"
          onClick={e => {
            onOpenDefaultApp(e, item)
            onClose()
          }}
        >
          <IconExternalApp size={13} />
          <span>{m.ctxOpenDefault}</span>
        </button>
      </div>
    </>
  )
}
