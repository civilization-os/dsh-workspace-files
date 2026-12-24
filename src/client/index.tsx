/**
 * Browser entry for the enhanced workspace files explorer plugin.
 * Modularized architecture with virtualized list rendering, strict fuzzy search,
 * compact folders, live fs.watch SSE updates, drag-to-mention, and i18n.
 */
import type { Context } from '@deepseek-ai/cordis'
import React, { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import type { JSX } from 'react'
import {
  loadWorkspaceFilesConfig,
  saveWorkspaceFilesConfig,
  syncConfigWithServer,
} from './config.js'
import { ContextMenu } from './ContextMenu.js'
import { installDocumentFind } from './document-find.js'
import { FileTreeRow } from './FileTreeRow.js'
import { HighlightText } from './HighlightText.js'
import { getMessages } from './i18n.js'
import {
  FileGlyphIcon,
  IconAt,
  IconCheck,
  IconClose,
  IconCollapseAll,
  IconCopy,
  IconExpandAll,
  IconExplorer,
  IconExternalApp,
  IconEye,
  IconEyeOff,
  IconFolder,
  IconList,
  IconMore,
  IconNewFile,
  IconNewFolder,
  IconRefresh,
  IconSearch,
  IconTarget,
  IconTree,
} from './icons.js'
import {
  formatMentionText,
  insertMentionToComposer,
  tryInsertNativeReferenceChip,
} from './mention.js'
import { WorkspaceFilesSettingsCard } from './SettingsCard.js'
import { ensureFilesStyle } from './styles.js'
import {
  filterTreeWithAutoExpand,
  flattenVisibleTree,
  formatFileSize,
  loadStoredExpandedPaths,
  saveStoredExpandedPaths,
  searchFlatItems,
} from './tree-utils.js'
import type {
  ContentSearchHit,
  ContentSearchResult,
  ContextMenuState,
  FileItem,
  InlinePromptState,
  WorkspaceFilesConfig,
  WorkspaceFilesResult,
} from './types.js'

export const inject = ['slots', 'sidebarRightTabs']

let globalCtx: Context | null = null
const OFFICIAL_FILES_TAB_ID = '@civilization/dsh-workspace-files'

const TREE_ROW_HEIGHT = 26
const FLAT_ROW_HEIGHT = 42
const OVERSCAN_COUNT = 10

function FolderGuideGlyph({ size = 20, className }: { size?: number; className?: string }) {
  return (
    <span className={className} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <IconFolder size={size} />
    </span>
  )
}

function WorkspaceFilesTabTitle({ useTabInfo }: any): JSX.Element {
  const m = getMessages()
  const info = useTabInfo ? useTabInfo() : null
  const title = info?.tab?.title || m.tabTitle
  return (
    <>
      <IconFolder size={15} />
      <span>{title}</span>
    </>
  )
}

function selectSessionCwd(sessions: any, id?: string): string | undefined {
  if (!id || !sessions) return undefined
  return (
    sessions.projectionsBySession?.[id]?.values?.workingDirectory ??
    sessions.byId?.[id]?.projectionValues?.workingDirectory ??
    sessions.byId?.[id]?.cwd
  )
}

function WorkspaceFilesTabBody(props: any): JSX.Element {
  const { sessionId, useSessions, useTabInfo } = props
  const tabInfo = useTabInfo ? useTabInfo() : null
  const tabActions = tabInfo?.tab?.actions
  const sessionCwd = useSessions ? useSessions((sessions: any) => selectSessionCwd(sessions, sessionId)) : undefined

  return (
    <WorkspaceFilesView
      sessionId={sessionId}
      cwd={sessionCwd}
      onOpenFile={(filePath: string, line?: number) => {
        if (tabActions?.openResource && sessionId) {
          const normalized = filePath.replace(/\\/g, '/').replace(/^\.?\//, '')
          const url = `dsh-resource://file/session/${encodeURIComponent(sessionId)}/${encodeURIComponent(normalized)}`
          if (typeof line === 'number' && line > 0) {
            tabActions.openResource(url, { params: { line } })
          } else {
            tabActions.openResource(url)
          }
        }
      }}
    />
  )
}

export function apply(ctx: Context): void {
  globalCtx = ctx
  const sidebarRightTabs = (ctx as any).sidebarRightTabs
  const slots = (ctx as any).slots
  const m = getMessages()

  if (sidebarRightTabs && slots) {
    ctx.effect(() => sidebarRightTabs.register({
      id: OFFICIAL_FILES_TAB_ID,
      kind: 'files',
      priority: 'extension',
      title: () => m.tabTitle,
      guide: [{
        id: 'workspace',
        order: 10,
        title: () => m.tabTitle,
        description: () => m.tabGuideDesc,
        icon: FolderGuideGlyph,
      }],
    }), 'dsh-workspace-files: override official files tab')

    ctx.effect(() => slots.inject('sidebar.right.pane.tab', () => slots.register({
      name: 'sidebar.right.pane.tab',
      key: OFFICIAL_FILES_TAB_ID,
    }, WorkspaceFilesTabBody)), 'dsh-workspace-files: official tab body')

    ctx.effect(() => slots.inject('sidebar.right.pane.tab.title', () => slots.register({
      name: 'sidebar.right.pane.tab.title',
      key: OFFICIAL_FILES_TAB_ID,
    }, WorkspaceFilesTabTitle)), 'dsh-workspace-files: official tab title')
  }

  if (slots) {
    ctx.effect(() => slots.inject('plugins.bundle.config', () => slots.register({
      name: 'plugins.bundle.config',
      key: OFFICIAL_FILES_TAB_ID,
    }, WorkspaceFilesSettingsCard)), 'dsh-workspace-files: settings card')
  }

  ctx.effect(() => installDocumentFind(), 'dsh-workspace-files: document preview Ctrl+F')
}

export { WorkspaceFilesSettingsCard, loadWorkspaceFilesConfig, saveWorkspaceFilesConfig }
export type { FileItem, WorkspaceFilesResult, WorkspaceFilesConfig }

async function call<T = any>(method: string, payload: Record<string, unknown> = {}): Promise<T> {
  let response: Response | null = await fetch(`/dsh-workspace-files/api/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  }).catch(() => null)

  if (!response || !response.ok) {
    response = await fetch(`/sidebar/api/${method}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    }).catch(() => null)
  }

  if (!response) {
    throw new Error('网络请求失败：无法连接到文件服务')
  }

  const envelope = (await response.json().catch(() => null)) as {
    ok?: boolean
    value?: T
    error?: { message?: string }
  } | null

  if (!response.ok || envelope?.ok !== true || envelope.value === undefined) {
    throw new Error(envelope?.error?.message ?? `HTTP ${response.status}`)
  }
  return envelope.value
}

/* ── Main Workspace Files View ── */
function WorkspaceFilesView({
  sessionId,
  cwd,
  onOpenFile,
}: {
  sessionId?: string
  cwd?: string
  onOpenFile: (path: string, line?: number) => void
}): JSX.Element {
  const m = getMessages()
  const [data, setData] = useState<WorkspaceFilesResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [inputQuery, setInputQuery] = useState('')
  const [toast, setToast] = useState<string | null>(null)
  const [expandedPaths, setExpandedPaths] = useState<Set<string>>(() => new Set())
  const [selectedPath, setSelectedPath] = useState<string | null>(null)
  const [focusedPath, setFocusedPath] = useState<string | null>(null)
  const [locatedPath, setLocatedPath] = useState<string | null>(null)
  const locatedTimerRef = useRef<number | null>(null)
  const [contentSearchEnabled, setContentSearchEnabled] = useState(false)
  const [contentHits, setContentHits] = useState<ContentSearchHit[]>([])
  const [contentTruncated, setContentTruncated] = useState(false)
  const [contentLoading, setContentLoading] = useState(false)
  const contentReqIdRef = useRef(0)
  const treeReqIdRef = useRef(0)
  const [treeRefreshTick, setTreeRefreshTick] = useState(0)
  const [activeConfig, setActiveConfig] = useState<WorkspaceFilesConfig>(() => loadWorkspaceFilesConfig())
  const [searchViewMode, setSearchViewMode] = useState<'flat' | 'tree'>('flat')
  const [moreMenuOpen, setMoreMenuOpen] = useState(false)
  const moreMenuRef = useRef<HTMLDivElement | null>(null)
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null)
  const [inlinePrompt, setInlinePrompt] = useState<InlinePromptState | null>(null)
  const [inlineInputVal, setInlineInputVal] = useState('')

  const [scrollTop, setScrollTop] = useState(0)
  const [viewportHeight, setViewportHeight] = useState(480)
  const bodyRef = useRef<HTMLDivElement | null>(null)
  const searchInputRef = useRef<HTMLInputElement | null>(null)
  const inlineInputRef = useRef<HTMLInputElement | null>(null)
  const lastWorkspaceRootRef = useRef<string | null>(null)
  const pendingScrollTargetRef = useRef<string | null>(null)
  const lastSilentRefreshRef = useRef<number>(0)

  const showHidden = activeConfig.showHidden
  const deferredQuery = useDeferredValue(inputQuery.trim())
  const isSearchActive = Boolean(deferredQuery)

  const toastTimer = useRef<number | null>(null)
  const showToastMsg = useCallback((msg: string) => {
    setToast(msg)
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 2000)
  }, [])

  useEffect(() => {
    ensureFilesStyle()
    void syncConfigWithServer().then(synced => {
      setActiveConfig(synced)
    })
  }, [])

  useEffect(() => {
    const handleCfgChange = (e: Event) => {
      const detail = (e as CustomEvent<WorkspaceFilesConfig>).detail
      if (detail) {
        setActiveConfig(detail)
      }
    }
    window.addEventListener('dsh-workspace-files:config-change', handleCfgChange)
    return () => window.removeEventListener('dsh-workspace-files:config-change', handleCfgChange)
  }, [])

  useEffect(() => {
    if (!moreMenuOpen) return
    const onPointerDown = (e: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setMoreMenuOpen(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        setMoreMenuOpen(false)
      }
    }
    window.addEventListener('pointerdown', onPointerDown, true)
    window.addEventListener('keydown', onKey, true)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown, true)
      window.removeEventListener('keydown', onKey, true)
    }
  }, [moreMenuOpen])

  useEffect(() => {
    return () => {
      if (locatedTimerRef.current) window.clearTimeout(locatedTimerRef.current)
      if (toastTimer.current) window.clearTimeout(toastTimer.current)
    }
  }, [])

  // Debounced on-demand content search (disabled by default, requires >=2 chars)
  useEffect(() => {
    const trimmed = inputQuery.trim()
    if (!contentSearchEnabled || trimmed.length < 2 || !cwd) {
      contentReqIdRef.current += 1
      setContentHits([])
      setContentTruncated(false)
      setContentLoading(false)
      return
    }
    const reqId = ++contentReqIdRef.current
    if (treeRefreshTick === 0) setContentLoading(true)
    const timer = window.setTimeout(() => {
      void call<ContentSearchResult>('files.searchContent', {
        sessionId,
        cwd,
        query: trimmed,
        showHidden,
        customIgnored: activeConfig.customIgnored,
      })
        .then(res => {
          if (reqId !== contentReqIdRef.current) return
          setContentHits(res?.hits || [])
          setContentTruncated(Boolean(res?.truncated))
          setContentLoading(false)
        })
        .catch(() => {
          if (reqId !== contentReqIdRef.current) return
          setContentHits([])
          setContentTruncated(false)
          setContentLoading(false)
        })
    }, 320)
    return () => window.clearTimeout(timer)
  }, [contentSearchEnabled, inputQuery, cwd, sessionId, showHidden, activeConfig.customIgnored, treeRefreshTick])

  useEffect(() => {
    if (inlinePrompt) {
      setTimeout(() => {
        inlineInputRef.current?.focus()
        inlineInputRef.current?.select()
      }, 20)
    }
  }, [inlinePrompt])

  useEffect(() => {
    const el = bodyRef.current
    if (!el) return
    setViewportHeight(el.clientHeight || 480)
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(entries => {
      for (const entry of entries) {
        setViewportHeight(entry.contentRect.height || 480)
      }
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const loadTree = useCallback(async (quiet = false, forceRefresh = false) => {
    const reqId = ++treeReqIdRef.current
    if (!quiet) setLoading(true)
    setError(null)
    try {
      const res = await call<WorkspaceFilesResult>('files.tree', {
        sessionId,
        cwd,
        showHidden: activeConfig.showHidden,
        maxDepth: activeConfig.maxDepth,
        customIgnored: activeConfig.customIgnored,
        forceRefresh,
      })
      if (reqId !== treeReqIdRef.current) return
      setData(res)

      const resolvedRoot = res.root || cwd || 'default'
      if (lastWorkspaceRootRef.current !== resolvedRoot) {
        lastWorkspaceRootRef.current = resolvedRoot
        const stored = loadStoredExpandedPaths(resolvedRoot)
        setExpandedPaths(stored ?? new Set<string>())
        setSelectedPath(null)
        setFocusedPath(null)
        if (bodyRef.current) bodyRef.current.scrollTop = 0
      }
    } catch (err: any) {
      if (reqId !== treeReqIdRef.current) return
      setError(err?.message || '无法加载文件列表')
    } finally {
      if (!quiet && reqId === treeReqIdRef.current) setLoading(false)
    }
  }, [sessionId, cwd, activeConfig.showHidden, activeConfig.maxDepth, activeConfig.customIgnored])

  useEffect(() => {
    void loadTree()
  }, [loadTree])

  // 真实文件监听（SSE 推送）+ 断线降级轮询 + 窗口聚焦强制静默刷新
  useEffect(() => {
    const watchCwd = data?.root || cwd
    let es: EventSource | null = null
    let changeDebounceTimer: number | null = null
    let fallbackPollTimer: number | null = null
    let degraded = false

    const triggerQuietRefresh = () => {
      if (changeDebounceTimer !== null) window.clearTimeout(changeDebounceTimer)
      changeDebounceTimer = window.setTimeout(() => {
        changeDebounceTimer = null
        lastSilentRefreshRef.current = Date.now()
        void loadTree(true, true)
        setTreeRefreshTick(t => t + 1)
      }, 250)
    }

    const startFallbackPoll = () => {
      if (fallbackPollTimer !== null) return
      fallbackPollTimer = window.setInterval(() => {
        if (document.visibilityState === 'hidden') return
        lastSilentRefreshRef.current = Date.now()
        void loadTree(true, true)
        setTreeRefreshTick(t => t + 1)
      }, 10_000)
    }

    const stopFallbackPoll = () => {
      if (fallbackPollTimer !== null) {
        window.clearInterval(fallbackPollTimer)
        fallbackPollTimer = null
      }
    }

    if (watchCwd && typeof EventSource !== 'undefined') {
      try {
        const params = new URLSearchParams({ cwd: watchCwd })
        if (sessionId) params.set('sessionId', sessionId)
        es = new EventSource(`/dsh-workspace-files/api/files.watch?${params.toString()}`)
        es.addEventListener('open', () => {
          if (!degraded) stopFallbackPoll()
        })
        es.addEventListener('change', () => {
          triggerQuietRefresh()
        })
        es.addEventListener('degraded', () => {
          degraded = true
          startFallbackPoll()
        })
        es.addEventListener('error', () => {
          startFallbackPoll()
        })
      } catch {
        startFallbackPoll()
      }
    } else if (watchCwd) {
      startFallbackPoll()
    }

    const maybeRefresh = () => {
      if (document.visibilityState === 'hidden') return
      const now = Date.now()
      if (now - lastSilentRefreshRef.current < 1500) return
      lastSilentRefreshRef.current = now
      void loadTree(true, true)
      setTreeRefreshTick(t => t + 1)
    }
    window.addEventListener('focus', maybeRefresh)
    document.addEventListener('visibilitychange', maybeRefresh)

    return () => {
      if (changeDebounceTimer !== null) window.clearTimeout(changeDebounceTimer)
      stopFallbackPoll()
      try {
        es?.close()
      } catch {}
      window.removeEventListener('focus', maybeRefresh)
      document.removeEventListener('visibilitychange', maybeRefresh)
    }
  }, [data?.root, cwd, sessionId, loadTree])

  const handleToggleHidden = useCallback(() => {
    const next: WorkspaceFilesConfig = {
      ...activeConfig,
      showHidden: !activeConfig.showHidden,
    }
    setActiveConfig(next)
    saveWorkspaceFilesConfig(next)
  }, [activeConfig])

  const handleToggleExpand = useCallback((path: string) => {
    setExpandedPaths(prev => {
      const next = new Set(prev)
      if (next.has(path)) next.delete(path)
      else next.add(path)
      saveStoredExpandedPaths(data?.root || cwd, next)
      return next
    })
  }, [data?.root, cwd])

  const handleExpandAll = useCallback(() => {
    if (!data) return
    const all = new Set<string>()
    function collect(items: FileItem[]) {
      for (const it of items) {
        if (it.isDirectory) {
          all.add(it.path)
          if (it.children) collect(it.children)
        }
      }
    }
    collect(data.items)
    setExpandedPaths(all)
    saveStoredExpandedPaths(data.root || cwd, all)
  }, [data, cwd])

  const handleCollapseAll = useCallback(() => {
    const empty = new Set<string>()
    setExpandedPaths(empty)
    saveStoredExpandedPaths(data?.root || cwd, empty)
  }, [data?.root, cwd])

  const handleOpenFileAndSelect = useCallback((filePath: string, line?: number) => {
    setSelectedPath(filePath)
    setFocusedPath(filePath)
    onOpenFile(filePath, line)
  }, [onOpenFile])

  // 展开某路径的全部祖先目录并在树形视图中定位
  const locatePathInTree = useCallback((targetPath: string, isDir: boolean) => {
    const parts = targetPath.split('/')
    const dirParts = isDir ? parts : parts.slice(0, -1)
    const toExpand: string[] = []
    let acc = ''
    for (const p of dirParts) {
      if (!p) continue
      acc = acc ? `${acc}/${p}` : p
      toExpand.push(acc)
    }

    setExpandedPaths(prev => {
      const next = new Set(prev)
      for (const p of toExpand) {
        next.add(p)
      }
      saveStoredExpandedPaths(data?.root || cwd, next)
      return next
    })

    setSelectedPath(targetPath)
    setFocusedPath(targetPath)
    setLocatedPath(targetPath)
    if (locatedTimerRef.current) window.clearTimeout(locatedTimerRef.current)
    locatedTimerRef.current = window.setTimeout(() => setLocatedPath(null), 1400)
    pendingScrollTargetRef.current = targetPath
    setInputQuery('')
    showToastMsg(isDir ? m.toastLocatedDir(targetPath) : m.toastLocatedFile(targetPath))
  }, [data?.root, cwd, showToastMsg, m])

  const handleLocateActiveFile = useCallback(() => {
    if (!selectedPath) {
      showToastMsg(m.toastNoActiveFile)
      return
    }
    locatePathInTree(selectedPath, false)
  }, [selectedPath, locatePathInTree, showToastMsg, m])

  const handleCopyRelPath = useCallback((e: React.MouseEvent, path: string) => {
    e.stopPropagation()
    void navigator.clipboard.writeText(path).then(() => {
      showToastMsg(m.toastCopiedPath(path))
    })
  }, [showToastMsg, m])

  const handleCopyAbsPath = useCallback((e: React.MouseEvent, relPath: string) => {
    e.stopPropagation()
    const base = data?.root || cwd || ''
    const sep = base.includes('\\') ? '\\' : '/'
    const cleanRel = relPath.replace(/[/\\]/g, sep)
    const full = base ? `${base.replace(/[/\\]+$/, '')}${sep}${cleanRel}` : relPath
    void navigator.clipboard.writeText(full).then(() => {
      showToastMsg(m.toastCopiedAbsPath(full))
    })
  }, [data?.root, cwd, showToastMsg, m])

  const handleMention = useCallback((e: React.MouseEvent, itemOrPath: string | FileItem) => {
    e.stopPropagation()
    const itemObj: FileItem = typeof itemOrPath === 'string'
      ? { name: itemOrPath.split('/').pop() || itemOrPath, path: itemOrPath, isDirectory: false }
      : itemOrPath

    const mentionText = formatMentionText(itemObj.path, itemObj.isDirectory)

    let inserted = false
    try {
      inserted = tryInsertNativeReferenceChip(globalCtx, sessionId, itemObj)
    } catch {}

    if (!inserted) {
      try {
        inserted = insertMentionToComposer(mentionText)
      } catch {}
    }

    const displayName = itemObj.isDirectory ? `${itemObj.name}/` : itemObj.name
    void navigator.clipboard.writeText(mentionText.trim()).then(() => {
      if (inserted) {
        showToastMsg(m.toastMentioned(itemObj.isDirectory, displayName))
      } else {
        showToastMsg(m.toastCopiedMention(mentionText.trim()))
      }
    })
  }, [sessionId, showToastMsg, m])

  const handleOpenExternal = useCallback((
    e: React.MouseEvent,
    item: FileItem,
    action: 'reveal' | 'openDefault',
  ) => {
    e.stopPropagation()
    fetch('/dsh-workspace-files/api/files.open', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        action,
        path: item.path,
        isDirectory: Boolean(item.isDirectory),
        sessionId,
        cwd,
      }),
    })
      .then(res => res.json())
      .then(resData => {
        if (resData.ok) {
          showToastMsg(action === 'reveal' ? m.toastRevealed(item.name) : m.toastOpenedDefault(item.name))
        } else {
          showToastMsg(m.toastFailed(resData.error?.message || '未知错误'))
        }
      })
      .catch(err => {
        showToastMsg(m.toastFailed(err?.message || String(err)))
      })
  }, [sessionId, cwd, showToastMsg, m])

  const handleRevealInExplorer = useCallback(
    (e: React.MouseEvent, item: FileItem) => handleOpenExternal(e, item, 'reveal'),
    [handleOpenExternal],
  )
  const handleOpenDefaultApp = useCallback(
    (e: React.MouseEvent, item: FileItem) => handleOpenExternal(e, item, 'openDefault'),
    [handleOpenExternal],
  )

  const handleContextMenu = useCallback((e: React.MouseEvent, item: FileItem) => {
    e.preventDefault()
    e.stopPropagation()
    setFocusedPath(item.path)
    setContextMenu({ x: e.clientX, y: e.clientY, item })
  }, [])

  const handleStartCreate = useCallback((parentPath: string, isDirectory: boolean) => {
    setInlinePrompt({
      mode: isDirectory ? 'createDir' : 'createFile',
      targetPath: parentPath,
      initialValue: '',
    })
    setInlineInputVal('')
  }, [])

  const handleStartRename = useCallback((item: FileItem) => {
    setInlinePrompt({
      mode: 'rename',
      targetPath: item.path,
      initialValue: item.name,
    })
    setInlineInputVal(item.name)
  }, [])

  const handleSubmitInlinePrompt = useCallback(async () => {
    if (!inlinePrompt) return
    const trimmed = inlineInputVal.trim()
    if (!trimmed) {
      setInlinePrompt(null)
      return
    }
    try {
      if (inlinePrompt.mode === 'rename') {
        const res = await call<{ path: string }>('files.rename', {
          sessionId,
          cwd,
          path: inlinePrompt.targetPath,
          newName: trimmed,
        })
        setInlinePrompt(null)
        showToastMsg(m.toastRenamed(trimmed))
        await loadTree(true, true)
        setSelectedPath(res.path)
        setFocusedPath(res.path)
      } else {
        const isDirectory = inlinePrompt.mode === 'createDir'
        const res = await call<{ path: string; isDirectory: boolean }>('files.create', {
          sessionId,
          cwd,
          parentPath: inlinePrompt.targetPath,
          name: trimmed,
          isDirectory,
        })
        setInlinePrompt(null)
        showToastMsg(m.toastCreated(trimmed))
        await loadTree(true, true)
        locatePathInTree(res.path, isDirectory)
      }
    } catch (err: any) {
      showToastMsg(m.toastFailed(err?.message || String(err)))
    }
  }, [inlinePrompt, inlineInputVal, sessionId, cwd, showToastMsg, m, loadTree, locatePathInTree])

  const flatSearchResult = useMemo(() => {
    if (!data || !isSearchActive) return { hits: [], totalMatched: 0 }
    return searchFlatItems(data.items, deferredQuery, 200)
  }, [data, deferredQuery, isSearchActive])

  const treeSearchMeta = useMemo(() => {
    if (!data) return { rows: [], truncated: false }
    if (!isSearchActive) {
      return {
        rows: flattenVisibleTree(data.items, expandedPaths, activeConfig.compactFolders),
        truncated: false,
      }
    }
    const { filteredItems, autoExpandPaths, truncated } = filterTreeWithAutoExpand(data.items, deferredQuery)
    return {
      rows: flattenVisibleTree(filteredItems, autoExpandPaths, false),
      truncated,
    }
  }, [data, isSearchActive, deferredQuery, expandedPaths, activeConfig.compactFolders])

  const visibleFlatRows = treeSearchMeta.rows

  // 定位并滚动到目标路径（兼容紧凑折叠后路径前缀匹配）
  useEffect(() => {
    const target = pendingScrollTargetRef.current
    if (!target || isSearchActive || !bodyRef.current) return
    let idx = visibleFlatRows.findIndex(r => r.path === target)
    if (idx === -1) {
      idx = visibleFlatRows.findIndex(r => r.path.startsWith(`${target}/`))
    }
    if (idx !== -1) {
      pendingScrollTargetRef.current = null
      const matched = visibleFlatRows[idx]
      if (matched.path !== target) {
        setSelectedPath(matched.path)
        setFocusedPath(matched.path)
        setLocatedPath(matched.path)
      }
      const top = Math.max(0, idx * TREE_ROW_HEIGHT - viewportHeight / 2 + TREE_ROW_HEIGHT / 2)
      bodyRef.current.scrollTo({ top, behavior: 'smooth' })
    }
  }, [visibleFlatRows, isSearchActive, viewportHeight])

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0
      setScrollTop(0)
    }
  }, [isSearchActive, searchViewMode])

  const isFlatSearchMode = isSearchActive && searchViewMode === 'flat'
  const rowHeight = isFlatSearchMode ? FLAT_ROW_HEIGHT : TREE_ROW_HEIGHT
  const totalCount = isFlatSearchMode ? flatSearchResult.hits.length : visibleFlatRows.length

  const startIndex = Math.max(0, Math.floor(scrollTop / rowHeight) - OVERSCAN_COUNT)
  const visibleCount = Math.ceil(viewportHeight / rowHeight) + OVERSCAN_COUNT * 2
  const endIndex = Math.min(totalCount, startIndex + visibleCount)

  const ensureIndexVisible = useCallback((idx: number, currentRowHeight: number) => {
    const el = bodyRef.current
    if (!el || idx < 0) return
    const itemTop = idx * currentRowHeight
    const itemBottom = itemTop + currentRowHeight
    if (itemTop < el.scrollTop) {
      el.scrollTop = itemTop
    } else if (itemBottom > el.scrollTop + el.clientHeight) {
      el.scrollTop = itemBottom - el.clientHeight
    }
  }, [])

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    const activeTag = document.activeElement?.tagName.toLowerCase()
    const isTypingInSearch = document.activeElement === searchInputRef.current
    const isTypingInInline = document.activeElement === inlineInputRef.current

    if (isTypingInInline) return

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
      e.preventDefault()
      searchInputRef.current?.focus()
      searchInputRef.current?.select()
      return
    }
    if (e.key === '/' && !isTypingInSearch && activeTag !== 'input' && activeTag !== 'textarea') {
      e.preventDefault()
      searchInputRef.current?.focus()
      return
    }

    if (totalCount === 0) return

    const paths = isFlatSearchMode
      ? flatSearchResult.hits.map(h => h.item.path)
      : visibleFlatRows.map(r => r.path)

    const currentIdx = focusedPath ? paths.indexOf(focusedPath) : -1

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      const nextIdx = currentIdx < paths.length - 1 ? currentIdx + 1 : 0
      setFocusedPath(paths[nextIdx])
      ensureIndexVisible(nextIdx, rowHeight)
      return
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      const nextIdx = currentIdx > 0 ? currentIdx - 1 : paths.length - 1
      setFocusedPath(paths[nextIdx])
      ensureIndexVisible(nextIdx, rowHeight)
      return
    }

    if (isTypingInSearch && e.key !== 'Enter') return
    if (currentIdx === -1) return

    if (isFlatSearchMode) {
      const hit = flatSearchResult.hits[currentIdx]
      if (e.key === 'Enter' && hit) {
        e.preventDefault()
        if (hit.item.isDirectory) {
          locatePathInTree(hit.item.path, true)
        } else {
          handleOpenFileAndSelect(hit.item.path)
        }
      }
      return
    }

    const row = visibleFlatRows[currentIdx]
    if (!row) return

    if (e.key === 'Enter') {
      e.preventDefault()
      if (row.isDirectory) {
        setSelectedPath(row.path)
        handleToggleExpand(row.path)
      } else {
        handleOpenFileAndSelect(row.path)
      }
    } else if (e.key === 'ArrowRight' && row.isDirectory) {
      e.preventDefault()
      if (!row.isExpanded) {
        handleToggleExpand(row.path)
      } else if (row.hasChildren && currentIdx + 1 < visibleFlatRows.length) {
        setFocusedPath(visibleFlatRows[currentIdx + 1].path)
        ensureIndexVisible(currentIdx + 1, rowHeight)
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      if (row.isDirectory && row.isExpanded) {
        handleToggleExpand(row.path)
      } else if (row.parentPath) {
        const parentIdx = visibleFlatRows.findIndex(r => r.path === row.parentPath)
        if (parentIdx !== -1) {
          setFocusedPath(row.parentPath)
          ensureIndexVisible(parentIdx, rowHeight)
        }
      }
    }
  }, [
    totalCount,
    isFlatSearchMode,
    flatSearchResult.hits,
    visibleFlatRows,
    focusedPath,
    rowHeight,
    ensureIndexVisible,
    locatePathInTree,
    handleOpenFileAndSelect,
    handleToggleExpand,
  ])

  const sliceFlatHits = isFlatSearchMode ? flatSearchResult.hits.slice(startIndex, endIndex) : []
  const sliceTreeRows = !isFlatSearchMode ? visibleFlatRows.slice(startIndex, endIndex) : []

  const getCreateTargetDir = (): string => {
    const refPath = focusedPath || selectedPath
    if (!refPath) return ''
    const row = visibleFlatRows.find(r => r.path === refPath)
    if (row?.isDirectory) return row.path
    return refPath.includes('/') ? refPath.slice(0, refPath.lastIndexOf('/')) : ''
  }

  return (
    <div className="dsh-files-root" tabIndex={0} onKeyDown={handleKeyDown}>
      {/* 1. Header Banner */}
      <header className="dsh-files-header">
        <div className="dsh-files-header-info">
          <div className="dsh-files-title-row">
            <span className="dsh-files-title">{m.panelTitle}</span>
            {data && (
              <span className="dsh-files-stats-badge">
                {m.statsBadge(data.totalFiles, data.totalDirs)}
              </span>
            )}
          </div>
          <div className="dsh-files-root-path" title={data?.root || cwd}>
            {data?.root || cwd || m.noCwd}
          </div>
        </div>
      </header>

      {/* 2. Search & Action Toolbar */}
      <div className="dsh-files-toolbar">
        <div className="dsh-files-search-wrap">
          <span className="dsh-files-search-icon"><IconSearch size={13} /></span>
          <input
            ref={searchInputRef}
            type="text"
            className={`dsh-files-search-input${contentSearchEnabled ? ' has-content-toggle' : ''}`}
            placeholder={contentSearchEnabled ? m.searchContentPlaceholder : m.searchPlaceholder}
            value={inputQuery}
            onChange={e => setInputQuery(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Escape') setInputQuery('')
            }}
          />
          <div className="dsh-files-search-suffix">
            {inputQuery && (
              <button
                type="button"
                className="dsh-files-clear-btn"
                onClick={() => setInputQuery('')}
                title={m.clearSearch}
                aria-label={m.clearSearch}
              >
                <IconClose size={12} />
              </button>
            )}
            <button
              type="button"
              className={`dsh-files-content-toggle${contentSearchEnabled ? ' is-active' : ''}`}
              aria-pressed={contentSearchEnabled}
              title={contentSearchEnabled ? m.contentToggleOnTip : m.contentToggleOffTip}
              onClick={() => setContentSearchEnabled(prev => !prev)}
            >
              {m.contentToggleLabel}
            </button>
          </div>
        </div>

        <div className="dsh-files-toolbar-btns">
          {isSearchActive ? (
            <button
              type="button"
              className="dsh-files-tool-btn is-active"
              onClick={() => setSearchViewMode(searchViewMode === 'flat' ? 'tree' : 'flat')}
              title={searchViewMode === 'flat' ? m.switchToTree : m.switchToFlat}
            >
              {searchViewMode === 'flat' ? <IconTree size={13} /> : <IconList size={13} />}
            </button>
          ) : (
            <>
              <button
                type="button"
                className="dsh-files-tool-btn"
                onClick={() => handleStartCreate(getCreateTargetDir(), false)}
                title={m.newFile}
                aria-label={m.newFile}
              >
                <IconNewFile size={13} />
              </button>
              <button
                type="button"
                className="dsh-files-tool-btn"
                onClick={handleCollapseAll}
                title={m.collapseAll}
                aria-label={m.collapseAll}
              >
                <IconCollapseAll size={13} />
              </button>
            </>
          )}

          <div className="dsh-files-more-wrap" ref={moreMenuRef}>
            <button
              type="button"
              className={`dsh-files-tool-btn${moreMenuOpen ? ' is-active' : ''}`}
              onClick={() => setMoreMenuOpen(prev => !prev)}
              title={m.moreActions}
              aria-label={m.moreActions}
              aria-haspopup="menu"
              aria-expanded={moreMenuOpen}
            >
              <IconMore size={14} />
            </button>

            {moreMenuOpen && (
              <div className="dsh-files-ctx-menu dsh-files-more-menu" role="menu">
                <button
                  type="button"
                  className="dsh-files-ctx-item"
                  role="menuitem"
                  onClick={() => {
                    setMoreMenuOpen(false)
                    handleStartCreate(getCreateTargetDir(), false)
                  }}
                >
                  <IconNewFile size={13} />
                  <span>{m.newFile}</span>
                </button>
                <button
                  type="button"
                  className="dsh-files-ctx-item"
                  role="menuitem"
                  onClick={() => {
                    setMoreMenuOpen(false)
                    handleStartCreate(getCreateTargetDir(), true)
                  }}
                >
                  <IconNewFolder size={13} />
                  <span>{m.newFolder}</span>
                </button>
                <button
                  type="button"
                  className="dsh-files-ctx-item"
                  role="menuitem"
                  disabled={!selectedPath}
                  onClick={() => {
                    setMoreMenuOpen(false)
                    handleLocateActiveFile()
                  }}
                >
                  <IconTarget size={13} />
                  <span>{m.locateActive}</span>
                </button>

                <div className="dsh-files-ctx-sep" />

                <button
                  type="button"
                  className="dsh-files-ctx-item"
                  role="menuitem"
                  onClick={() => {
                    setMoreMenuOpen(false)
                    handleExpandAll()
                  }}
                >
                  <IconExpandAll size={13} />
                  <span>{m.expandAll}</span>
                </button>
                <button
                  type="button"
                  className="dsh-files-ctx-item"
                  role="menuitem"
                  onClick={() => {
                    setMoreMenuOpen(false)
                    handleCollapseAll()
                  }}
                >
                  <IconCollapseAll size={13} />
                  <span>{m.collapseAll}</span>
                </button>

                <div className="dsh-files-ctx-sep" />

                <button
                  type="button"
                  className="dsh-files-ctx-item"
                  role="menuitemcheckbox"
                  aria-checked={showHidden}
                  onClick={() => {
                    setMoreMenuOpen(false)
                    handleToggleHidden()
                  }}
                >
                  {showHidden ? <IconEye size={13} /> : <IconEyeOff size={13} />}
                  <span>{m.showHiddenMenu}</span>
                  {showHidden && (
                    <span className="dsh-files-ctx-check"><IconCheck size={12} /></span>
                  )}
                </button>
                <button
                  type="button"
                  className="dsh-files-ctx-item"
                  role="menuitem"
                  disabled={loading}
                  onClick={() => {
                    setMoreMenuOpen(false)
                    void loadTree(false, true)
                  }}
                  title={m.refreshTree}
                >
                  <IconRefresh size={13} />
                  <span>{m.refreshTreeMenu}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Inline Create / Rename Prompt */}
      {inlinePrompt && (
        <div className="dsh-files-inline-prompt">
          <span className="dsh-files-inline-label">
            {inlinePrompt.mode === 'createFile'
              ? m.promptCreateFile
              : inlinePrompt.mode === 'createDir'
                ? m.promptCreateDir
                : m.promptRename}
          </span>
          <input
            ref={inlineInputRef}
            type="text"
            className="dsh-files-inline-input"
            placeholder={m.promptNamePlaceholder}
            value={inlineInputVal}
            onChange={e => setInlineInputVal(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') {
                e.preventDefault()
                void handleSubmitInlinePrompt()
              } else if (e.key === 'Escape') {
                e.preventDefault()
                setInlinePrompt(null)
              }
            }}
          />
          <button
            type="button"
            className="dsh-files-inline-btn is-primary"
            onClick={() => void handleSubmitInlinePrompt()}
          >
            {m.confirm}
          </button>
          <button
            type="button"
            className="dsh-files-inline-btn"
            onClick={() => setInlinePrompt(null)}
          >
            {m.cancel}
          </button>
        </div>
      )}

      {/* Error / Truncated Alert */}
      {error && (
        <div className="dsh-files-banner-error">
          <span>{error}</span>
          <button type="button" className="dsh-files-banner-close" onClick={() => setError(null)}>
            <IconClose size={12} />
          </button>
        </div>
      )}
      {data?.truncated && !error && (
        <div className="dsh-files-banner-warn">
          <span>{m.truncatedWarn}</span>
        </div>
      )}

      {/* Search Header Banner */}
      {isSearchActive && flatSearchResult.totalMatched > 0 && (
        <div className="dsh-files-search-header">
          <span className="dsh-files-search-count">
            {searchViewMode === 'flat'
              ? m.matchedSummary(flatSearchResult.totalMatched, flatSearchResult.totalMatched > 200)
              : m.treeMatchedSummary(visibleFlatRows.length, treeSearchMeta.truncated)}
          </span>
          <button
            type="button"
            className="dsh-files-view-toggle-btn"
            onClick={() => setSearchViewMode(searchViewMode === 'flat' ? 'tree' : 'flat')}
            title={searchViewMode === 'flat' ? m.switchToTree : m.switchToFlat}
          >
            {searchViewMode === 'flat' ? <IconTree size={12} /> : <IconList size={12} />}
            <span>{searchViewMode === 'flat' ? m.switchToTreeShort : m.switchToFlatShort}</span>
          </button>
        </div>
      )}

      {/* 3. Virtualized Content */}
      <div
        ref={bodyRef}
        className="dsh-files-body"
        onScroll={e => setScrollTop(e.currentTarget.scrollTop)}
      >
        {loading && !data ? (
          <div className="dsh-files-centered">
            <div className="dsh-files-spinner" />
            <span>{m.indexing}</span>
          </div>
        ) : isSearchActive && flatSearchResult.totalMatched === 0 && !(contentSearchEnabled && (contentLoading || contentHits.length > 0)) ? (
          <div className="dsh-files-empty">
            <div className="dsh-files-empty-icon"><IconFolder size={28} /></div>
            <div className="dsh-files-empty-title">{m.noMatchTitle}</div>
            <div className="dsh-files-empty-detail">
              {contentSearchEnabled && deferredQuery.length < 2 ? m.contentMinChars : m.noMatchDetail}
            </div>
          </div>
        ) : !isSearchActive && (!data || data.items.length === 0) ? (
          <div className="dsh-files-empty">
            <div className="dsh-files-empty-icon"><IconFolder size={28} /></div>
            <div className="dsh-files-empty-title">{m.emptyTitle}</div>
            <div className="dsh-files-empty-detail">{m.emptyDetail}</div>
          </div>
        ) : (
          <>
          {totalCount > 0 && (
          <div
            className="dsh-files-virtual-spacer"
            style={{ height: `${totalCount * rowHeight + (isSearchActive && contentSearchEnabled ? 12 : 44)}px` }}
          >
            <div
              className="dsh-files-virtual-window"
              style={{ transform: `translateY(${startIndex * rowHeight}px)` }}
            >
              {isFlatSearchMode
                ? sliceFlatHits.map(({ item, parentDir, nameMatches }) => {
                    const isSelected = selectedPath === item.path
                    const isFocused = focusedPath === item.path
                    return (
                      <div
                        key={item.path}
                        className={`dsh-files-flat-row ${item.isDirectory ? 'is-directory' : ''}${isSelected ? ' is-selected' : ''}${isFocused ? ' is-focused' : ''}`}
                        draggable
                        onDragStart={e => {
                          e.dataTransfer.setData('text/plain', formatMentionText(item.path, item.isDirectory))
                          e.dataTransfer.effectAllowed = 'copy'
                        }}
                        onClick={() => {
                          if (item.isDirectory) {
                            locatePathInTree(item.path, true)
                          } else {
                            handleOpenFileAndSelect(item.path)
                          }
                        }}
                        onContextMenu={e => handleContextMenu(e, item)}
                        title={item.path}
                      >
                        <span className="dsh-files-flat-icon">
                          {item.isDirectory ? <IconFolder size={14} /> : <FileGlyphIcon filename={item.name} size={14} />}
                        </span>
                        <div className="dsh-files-flat-info">
                          <div className="dsh-files-flat-top">
                            <span className="dsh-files-flat-name">
                              <HighlightText text={item.name} ranges={nameMatches} />
                              {item.isDirectory && '/'}
                            </span>
                            {item.size !== undefined && (
                              <span className="dsh-files-size">{formatFileSize(item.size)}</span>
                            )}
                            {item.isDirectory && (
                              <span className="dsh-files-jump-hint">{m.jumpHint}</span>
                            )}
                          </div>
                          {parentDir && (
                            <div className="dsh-files-flat-parent" title={parentDir}>
                              <HighlightText text={parentDir} query={deferredQuery} />
                            </div>
                          )}
                        </div>
                        <div className="dsh-files-row-actions">
                          <button
                            type="button"
                            className="dsh-files-action-btn dsh-files-action-locate"
                            onClick={e => {
                              e.stopPropagation()
                              locatePathInTree(item.path, item.isDirectory)
                            }}
                            title={m.locateInTreeTip}
                            aria-label={m.locateInTreeTip}
                          >
                            <IconTarget size={12} />
                          </button>
                          <button
                            type="button"
                            className="dsh-files-action-btn dsh-files-action-at"
                            onClick={e => handleMention(e, item)}
                            title={item.isDirectory ? m.mentionDirTip : m.mentionFileTip}
                            aria-label={item.isDirectory ? m.mentionDirTip : m.mentionFileTip}
                          >
                            <IconAt size={12} />
                          </button>
                        </div>
                      </div>
                    )
                  })
                : sliceTreeRows.map(row => (
                    <FileTreeRow
                      key={row.id}
                      row={row}
                      query={deferredQuery}
                      isSelected={selectedPath === row.path}
                      isFocused={focusedPath === row.path}
                      isLocated={locatedPath === row.path}
                      showLocate={isSearchActive}
                      onLocate={(e, item) => {
                        e.stopPropagation()
                        locatePathInTree(item.path, item.isDirectory)
                      }}
                      onSelect={p => {
                        setSelectedPath(p)
                        setFocusedPath(p)
                      }}
                      onToggleExpand={handleToggleExpand}
                      onOpenFile={handleOpenFileAndSelect}
                      onMention={handleMention}
                      onRevealInExplorer={handleRevealInExplorer}
                      onOpenDefaultApp={handleOpenDefaultApp}
                      onCopyPath={handleCopyRelPath}
                      onContextMenu={handleContextMenu}
                    />
                  ))}
            </div>
          </div>
          )}

        {/* Content Search Results Section (shown below name matches when enabled) */}
        {isSearchActive && contentSearchEnabled && deferredQuery.length >= 2 && (contentLoading || contentHits.length > 0) && (
          <div className="dsh-files-content-section">
            <div className="dsh-files-content-head">
              {contentLoading ? (
                <span className="dsh-files-content-loading">
                  <span className="dsh-files-mini-spinner" />
                  <span>{m.contentSearching}</span>
                </span>
              ) : (
                <span>{m.contentMatchedSummary(contentHits.length, contentTruncated)}</span>
              )}
            </div>
            {!contentLoading && contentHits.map(hit => {
              const hitItem: FileItem = { name: hit.name, path: hit.path, isDirectory: false }
              const isSelected = selectedPath === hit.path
              return (
                <div
                  key={`content:${hit.path}:${hit.line}`}
                  className={`dsh-files-flat-row dsh-files-content-row${isSelected ? ' is-selected' : ''}`}
                  onClick={() => handleOpenFileAndSelect(hit.path, hit.line)}
                  onContextMenu={e => handleContextMenu(e, hitItem)}
                  title={`${hit.path}:${hit.line}`}
                >
                  <span className="dsh-files-flat-icon">
                    <FileGlyphIcon filename={hit.name} size={14} />
                  </span>
                  <div className="dsh-files-flat-info">
                    <div className="dsh-files-flat-top">
                      <span className="dsh-files-flat-name">{hit.name}</span>
                      <span className="dsh-files-line-badge">{m.lineTag(hit.line)}</span>
                    </div>
                    <div className="dsh-files-content-preview">
                      <HighlightText text={hit.preview} query={deferredQuery} />
                    </div>
                  </div>
                  <div className="dsh-files-row-actions">
                    <button
                      type="button"
                      className="dsh-files-action-btn dsh-files-action-locate"
                      onClick={e => {
                        e.stopPropagation()
                        locatePathInTree(hit.path, false)
                      }}
                      title={m.locateInTreeTip}
                      aria-label={m.locateInTreeTip}
                    >
                      <IconTarget size={12} />
                    </button>
                    <button
                      type="button"
                      className="dsh-files-action-btn dsh-files-action-at"
                      onClick={e => handleMention(e, hitItem)}
                      title={m.mentionFileTip}
                      aria-label={m.mentionFileTip}
                    >
                      <IconAt size={12} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
          </>
        )}
      </div>

      {/* Right-Click Context Menu */}
      <ContextMenu
        menu={contextMenu}
        isSearchActive={isSearchActive}
        onClose={() => setContextMenu(null)}
        onOpenOrJump={item => {
          if (item.isDirectory) {
            if (isSearchActive) {
              locatePathInTree(item.path, true)
            } else {
              setSelectedPath(item.path)
              handleToggleExpand(item.path)
            }
          } else {
            handleOpenFileAndSelect(item.path)
          }
        }}
        onLocateInTree={item => locatePathInTree(item.path, item.isDirectory)}
        onMention={handleMention}
        onStartCreate={handleStartCreate}
        onStartRename={handleStartRename}
        onCopyRelPath={handleCopyRelPath}
        onCopyAbsPath={handleCopyAbsPath}
        onRevealInExplorer={handleRevealInExplorer}
        onOpenDefaultApp={handleOpenDefaultApp}
      />

      {/* Floating Animated Toast */}
      {toast && (
        <div className="dsh-files-toast">
          <IconCheck size={12} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  )
}
