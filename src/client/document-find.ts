/**
 * Built-in document preview find bar (Ctrl+F / Cmd+F).
 * - CodeMirror code viewer: delegates to DSH's native full-file search panel.
 * - HTML iframe / PDF / binary embeds: lets the browser handle native Ctrl+F.
 * - Markdown / Plain text / DOM previews: captures Ctrl+F and renders a minimal
 *   frosted floating find bar using the CSS Custom Highlight API (zero DOM mutation).
 */

import { getMessages } from './i18n.js'
import { ensureFilesStyle } from './styles.js'

const HIGHLIGHT_ALL = 'dsh-doc-find'
const HIGHLIGHT_ACTIVE = 'dsh-doc-find-active'
const MAX_MATCHES = 500
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'INPUT', 'TEXTAREA', 'SELECT'])

interface TextNodeEntry {
  node: Text
  start: number
  end: number
}

interface MatchSpan {
  start: number
  end: number
  range: Range
}

function getCssHighlights(): Map<string, unknown> | null {
  try {
    const css = (globalThis as any).CSS
    const HighlightCtor = (globalThis as any).Highlight
    if (css?.highlights && typeof HighlightCtor === 'function') {
      return css.highlights as Map<string, unknown>
    }
  } catch {}
  return null
}

function clearHighlights(): void {
  const highlights = getCssHighlights()
  if (!highlights) return
  highlights.delete(HIGHLIGHT_ALL)
  highlights.delete(HIGHLIGHT_ACTIVE)
}

function isElementVisible(el: HTMLElement | null): boolean {
  if (!el || !el.isConnected) return false
  if (el.closest('[hidden], [aria-hidden="true"]')) return false
  const rect = el.getBoundingClientRect()
  return rect.width > 0 && rect.height > 0
}

function findPreviewContainer(el: EventTarget | null): HTMLElement | null {
  if (!(el instanceof Node)) return null
  const start = el instanceof Element ? el : el.parentElement
  if (!start) return null
  if (start.closest('.dsh-files-root, .dsh-doc-find-bar')) return null

  const candidate =
    start.closest<HTMLElement>('[data-textpreview-body]') ||
    start.closest<HTMLElement>('[data-document-preview]') ||
    start.closest<HTMLElement>('[data-textpreview-url]')

  if (candidate && isElementVisible(candidate)) return candidate

  // Also match clicking inside the dockkit pane hosting a document preview
  const pane = start.closest<HTMLElement>('[data-dockkit-pane], [data-dockkit-float]')
  if (pane) {
    const inner =
      pane.querySelector<HTMLElement>('[data-textpreview-body]') ||
      pane.querySelector<HTMLElement>('[data-document-preview]')
    if (inner && isElementVisible(inner)) return inner
  }
  return null
}

function getAnchorContainer(previewEl: HTMLElement): HTMLElement {
  return (
    previewEl.closest<HTMLElement>('[data-textpreview-url]') ||
    previewEl.closest<HTMLElement>('[data-dockkit-pane], [data-dockkit-float]') ||
    previewEl
  )
}

function tryDelegateCodeViewerSearch(previewEl: HTMLElement): boolean {
  const scope = getAnchorContainer(previewEl)
  const viewer = scope.querySelector<HTMLElement>('[data-code-viewer]')
  if (!viewer || !isElementVisible(viewer)) return false

  const searchBtn =
    viewer.querySelector<HTMLButtonElement>('button[aria-keyshortcuts]') ||
    Array.from(viewer.querySelectorAll<HTMLButtonElement>('button[aria-label]')).find(btn =>
      /^(搜索|Search)$/i.test((btn.getAttribute('aria-label') || '').trim()),
    )

  if (!searchBtn) return false

  // If already open, focus its search field instead of toggling it closed
  if (searchBtn.getAttribute('data-active') === 'true') {
    const existingInput = viewer.querySelector<HTMLInputElement>(
      '.cm-textfield, input[type="search"], input[name="search"], input[type="text"]',
    )
    if (existingInput) {
      existingInput.focus()
      existingInput.select()
      return true
    }
  }

  searchBtn.click()
  window.setTimeout(() => {
    const input = viewer.querySelector<HTMLInputElement>(
      '.cm-textfield, input[type="search"], input[name="search"], input[type="text"]',
    )
    if (input) {
      input.focus()
      input.select()
    }
  }, 30)
  return true
}

function isUnsupportedEmbedPreview(previewEl: HTMLElement): boolean {
  const scope = getAnchorContainer(previewEl)
  // Do not hijack sandboxed HTML iframes or PDF/office canvas viewers lacking text DOM
  if (scope.querySelector('[data-document-markdown], [data-textpreview-plain]')) return false
  if (scope.querySelector('[data-html-preview], iframe')) return true
  if (scope.querySelector('[data-document-zoom-surface]') && !scope.querySelector('[data-textpreview-line]')) {
    return true
  }
  return false
}

function collectTextNodes(root: HTMLElement): { entries: TextNodeEntry[]; fullText: string } {
  const entries: TextNodeEntry[] = []
  const chunks: string[] = []
  let offset = 0

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement
      if (!parent) return NodeFilter.FILTER_REJECT
      if (SKIP_TAGS.has(parent.tagName)) return NodeFilter.FILTER_REJECT
      if (parent.closest('.dsh-doc-find-bar, [hidden], [aria-hidden="true"]')) return NodeFilter.FILTER_REJECT
      const style = window.getComputedStyle(parent)
      if (style.display === 'none' || style.visibility === 'hidden') return NodeFilter.FILTER_REJECT
      if (!node.nodeValue) return NodeFilter.FILTER_REJECT
      return NodeFilter.FILTER_ACCEPT
    },
  })

  let current = walker.nextNode()
  while (current) {
    const textNode = current as Text
    const value = textNode.nodeValue || ''
    if (value.length > 0) {
      entries.push({ node: textNode, start: offset, end: offset + value.length })
      chunks.push(value)
      offset += value.length
    }
    current = walker.nextNode()
  }

  return { entries, fullText: chunks.join('') }
}

function findEntryIndex(entries: TextNodeEntry[], pos: number): number {
  let lo = 0
  let hi = entries.length - 1
  while (lo <= hi) {
    const mid = (lo + hi) >> 1
    const entry = entries[mid]
    if (pos < entry.start) hi = mid - 1
    else if (pos >= entry.end) lo = mid + 1
    else return mid
  }
  return -1
}

function findScrollParent(el: HTMLElement): HTMLElement | null {
  let cur: HTMLElement | null = el
  while (cur && cur !== document.body) {
    const style = window.getComputedStyle(cur)
    const overflowY = style.overflowY
    if ((overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay') && cur.scrollHeight > cur.clientHeight + 2) {
      return cur
    }
    cur = cur.parentElement
  }
  return null
}

function scrollRangeIntoView(range: Range, container: HTMLElement): void {
  const rect = range.getBoundingClientRect()
  if (rect.width === 0 && rect.height === 0) return

  const startEl = range.startContainer instanceof Element
    ? (range.startContainer as HTMLElement)
    : range.startContainer.parentElement
  const scrollParent = (startEl && findScrollParent(startEl)) || findScrollParent(container)

  if (!scrollParent) {
    startEl?.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior })
    return
  }

  const spRect = scrollParent.getBoundingClientRect()
  const isOutside = rect.top < spRect.top + 36 || rect.bottom > spRect.bottom - 24
  if (isOutside) {
    const delta = rect.top - spRect.top - scrollParent.clientHeight * 0.38
    scrollParent.scrollTop = Math.max(0, scrollParent.scrollTop + delta)
  }
}

export function installDocumentFind(): () => void {
  ensureFilesStyle()

  let lastPreviewEl: HTMLElement | null = null
  let activePreviewEl: HTMLElement | null = null
  let activeAnchorEl: HTMLElement | null = null
  let barEl: HTMLDivElement | null = null
  let inputEl: HTMLInputElement | null = null
  let countEl: HTMLSpanElement | null = null
  let caseBtnEl: HTMLButtonElement | null = null
  let hintEl: HTMLSpanElement | null = null

  let isOpen = false
  let caseSensitive = false
  let matches: MatchSpan[] = []
  let truncated = false
  let activeIndex = -1
  let searchTimer: number | null = null
  let closeObserver: MutationObserver | null = null

  const createSvgIcon = (pathD: string): SVGSVGElement => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svg.setAttribute('width', '13')
    svg.setAttribute('height', '13')
    svg.setAttribute('viewBox', '0 0 16 16')
    svg.setAttribute('fill', 'none')
    svg.setAttribute('stroke', 'currentColor')
    svg.setAttribute('stroke-width', '1.6')
    svg.setAttribute('stroke-linecap', 'round')
    svg.setAttribute('stroke-linejoin', 'round')
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    p.setAttribute('d', pathD)
    svg.appendChild(p)
    return svg
  }

  const updateBarPosition = (): void => {
    if (!barEl || !isOpen || !activeAnchorEl) return
    if (!isElementVisible(activeAnchorEl)) {
      close()
      return
    }
    const rect = activeAnchorEl.getBoundingClientRect()
    const bodyRect = activePreviewEl ? activePreviewEl.getBoundingClientRect() : rect
    const top = Math.max(8, Math.round(bodyRect.top + 8))
    const right = Math.max(12, Math.round(window.innerWidth - rect.right + 14))
    barEl.style.top = `${top}px`
    barEl.style.right = `${right}px`
    barEl.style.maxWidth = `${Math.max(220, Math.round(rect.width - 28))}px`
  }

  const applyHighlights = (): void => {
    const highlights = getCssHighlights()
    if (!highlights) return
    const HighlightCtor = (globalThis as any).Highlight
    if (matches.length === 0) {
      highlights.delete(HIGHLIGHT_ALL)
      highlights.delete(HIGHLIGHT_ACTIVE)
      return
    }
    const allRanges = matches.map(m => m.range)
    highlights.set(HIGHLIGHT_ALL, new HighlightCtor(...allRanges))
    if (activeIndex >= 0 && activeIndex < matches.length) {
      highlights.set(HIGHLIGHT_ACTIVE, new HighlightCtor(matches[activeIndex].range))
    } else {
      highlights.delete(HIGHLIGHT_ACTIVE)
    }
  }

  const updateCountUI = (): void => {
    if (!countEl || !inputEl) return
    const m = getMessages()
    const q = inputEl.value
    if (!q) {
      countEl.textContent = ''
      countEl.classList.remove('is-empty')
      return
    }
    if (matches.length === 0) {
      countEl.textContent = m.docFindNoResult
      countEl.classList.add('is-empty')
      return
    }
    countEl.classList.remove('is-empty')
    const totalLabel = truncated ? `${matches.length}+` : String(matches.length)
    countEl.textContent = `${activeIndex + 1}/${totalLabel}`
  }

  const updateHintUI = (): void => {
    if (!hintEl || !activePreviewEl) return
    const m = getMessages()
    const scope = getAnchorContainer(activePreviewEl)
    const hasMore = Boolean(scope.querySelector('[data-textpreview-more]'))
    if (hasMore) {
      hintEl.textContent = m.docFindPartialHint
      hintEl.hidden = false
    } else {
      hintEl.textContent = ''
      hintEl.hidden = true
    }
  }

  const runSearch = (scrollToActive: boolean): void => {
    if (!inputEl || !activePreviewEl || !isElementVisible(activePreviewEl)) {
      matches = []
      truncated = false
      activeIndex = -1
      clearHighlights()
      updateCountUI()
      return
    }

    const rawQuery = inputEl.value
    if (!rawQuery) {
      matches = []
      truncated = false
      activeIndex = -1
      clearHighlights()
      updateCountUI()
      return
    }

    const { entries, fullText } = collectTextNodes(activePreviewEl)
    if (!fullText || entries.length === 0) {
      matches = []
      truncated = false
      activeIndex = -1
      clearHighlights()
      updateCountUI()
      return
    }

    const haystack = caseSensitive ? fullText : fullText.toLowerCase()
    const needle = caseSensitive ? rawQuery : rawQuery.toLowerCase()
    const nextMatches: MatchSpan[] = []
    let nextTruncated = false
    let pos = 0

    while (pos <= haystack.length - needle.length) {
      const idx = haystack.indexOf(needle, pos)
      if (idx === -1) break
      const end = idx + needle.length
      const startEntryIdx = findEntryIndex(entries, idx)
      const endEntryIdx = findEntryIndex(entries, Math.max(idx, end - 1))
      if (startEntryIdx !== -1 && endEntryIdx !== -1) {
        try {
          const se = entries[startEntryIdx]
          const ee = entries[endEntryIdx]
          const range = document.createRange()
          range.setStart(se.node, idx - se.start)
          range.setEnd(ee.node, end - ee.start)
          nextMatches.push({ start: idx, end, range })
        } catch {}
      }
      if (nextMatches.length >= MAX_MATCHES) {
        nextTruncated = true
        break
      }
      pos = idx + Math.max(1, needle.length)
    }

    matches = nextMatches
    truncated = nextTruncated
    activeIndex = matches.length > 0 ? 0 : -1
    applyHighlights()
    updateCountUI()
    updateHintUI()

    if (scrollToActive && activeIndex >= 0 && activePreviewEl) {
      scrollRangeIntoView(matches[activeIndex].range, activePreviewEl)
    }
  }

  const jump = (delta: number): void => {
    if (matches.length === 0 || !activePreviewEl) return
    activeIndex = (activeIndex + delta + matches.length) % matches.length
    applyHighlights()
    updateCountUI()
    scrollRangeIntoView(matches[activeIndex].range, activePreviewEl)
  }

  const scheduleSearch = (): void => {
    if (searchTimer !== null) window.clearTimeout(searchTimer)
    searchTimer = window.setTimeout(() => {
      searchTimer = null
      runSearch(true)
    }, 60)
  }

  const ensureBar = (): HTMLDivElement => {
    if (barEl && barEl.isConnected) return barEl
    const m = getMessages()

    const bar = document.createElement('div')
    bar.className = 'dsh-doc-find-bar'
    bar.setAttribute('role', 'dialog')
    bar.setAttribute('aria-label', m.docFindPlaceholder)

    const input = document.createElement('input')
    input.type = 'text'
    input.className = 'dsh-doc-find-input'
    input.placeholder = m.docFindPlaceholder
    input.spellcheck = false
    input.addEventListener('input', () => scheduleSearch())
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault()
        e.stopPropagation()
        if (searchTimer !== null) {
          window.clearTimeout(searchTimer)
          searchTimer = null
          runSearch(true)
        } else {
          jump(e.shiftKey ? -1 : 1)
        }
      } else if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        close()
      }
    })

    const count = document.createElement('span')
    count.className = 'dsh-doc-find-count'

    const caseBtn = document.createElement('button')
    caseBtn.type = 'button'
    caseBtn.className = 'dsh-doc-find-btn dsh-doc-find-case'
    caseBtn.textContent = 'Aa'
    caseBtn.title = m.docFindCaseTip
    caseBtn.setAttribute('aria-pressed', 'false')
    caseBtn.addEventListener('click', () => {
      caseSensitive = !caseSensitive
      caseBtn.classList.toggle('is-active', caseSensitive)
      caseBtn.setAttribute('aria-pressed', String(caseSensitive))
      runSearch(true)
      input.focus()
    })

    const prevBtn = document.createElement('button')
    prevBtn.type = 'button'
    prevBtn.className = 'dsh-doc-find-btn'
    prevBtn.title = m.docFindPrevTip
    prevBtn.setAttribute('aria-label', m.docFindPrevTip)
    prevBtn.appendChild(createSvgIcon('M4 10l4-4 4 4'))
    prevBtn.addEventListener('click', () => {
      jump(-1)
      input.focus()
    })

    const nextBtn = document.createElement('button')
    nextBtn.type = 'button'
    nextBtn.className = 'dsh-doc-find-btn'
    nextBtn.title = m.docFindNextTip
    nextBtn.setAttribute('aria-label', m.docFindNextTip)
    nextBtn.appendChild(createSvgIcon('M4 6l4 4 4-4'))
    nextBtn.addEventListener('click', () => {
      jump(1)
      input.focus()
    })

    const closeBtn = document.createElement('button')
    closeBtn.type = 'button'
    closeBtn.className = 'dsh-doc-find-btn'
    closeBtn.title = m.docFindCloseTip
    closeBtn.setAttribute('aria-label', m.docFindCloseTip)
    closeBtn.appendChild(createSvgIcon('M4 4l8 8M12 4l-8 8'))
    closeBtn.addEventListener('click', () => close())

    const hint = document.createElement('span')
    hint.className = 'dsh-doc-find-hint'
    hint.hidden = true

    bar.append(input, count, caseBtn, prevBtn, nextBtn, closeBtn, hint)
    document.body.appendChild(bar)

    barEl = bar
    inputEl = input
    countEl = count
    caseBtnEl = caseBtn
    hintEl = hint
    return bar
  }

  const openFor = (previewEl: HTMLElement): void => {
    const bar = ensureBar()
    activePreviewEl = previewEl
    activeAnchorEl = getAnchorContainer(previewEl)
    isOpen = true
    bar.classList.add('is-open')
    updateBarPosition()

    // Seed with active single-line selection inside preview (VS Code behavior)
    if (inputEl) {
      const sel = window.getSelection()
      const selText = sel && !sel.isCollapsed ? sel.toString().trim() : ''
      if (
        selText &&
        selText.length <= 120 &&
        !selText.includes('\n') &&
        sel?.anchorNode &&
        previewEl.contains(sel.anchorNode)
      ) {
        inputEl.value = selText
      }
      inputEl.focus()
      inputEl.select()
    }

    if (closeObserver) closeObserver.disconnect()
    closeObserver = new MutationObserver(() => {
      if (isOpen && (!activePreviewEl || !isElementVisible(activePreviewEl))) {
        close()
      }
    })
    const observeRoot = activeAnchorEl.parentElement || document.body
    closeObserver.observe(observeRoot, {
      childList: true,
      attributes: true,
      attributeFilter: ['hidden', 'aria-hidden'],
      subtree: false,
    })

    runSearch(true)
  }

  const close = (): void => {
    isOpen = false
    if (searchTimer !== null) {
      window.clearTimeout(searchTimer)
      searchTimer = null
    }
    if (closeObserver) {
      closeObserver.disconnect()
      closeObserver = null
    }
    clearHighlights()
    matches = []
    truncated = false
    activeIndex = -1
    if (barEl) barEl.classList.remove('is-open')
    if (activePreviewEl && isElementVisible(activePreviewEl)) {
      const scrollFocusTarget = activePreviewEl
      activePreviewEl = null
      activeAnchorEl = null
      // Restore focus gently only if focus was inside the find bar
      if (barEl?.contains(document.activeElement)) {
        scrollFocusTarget.focus?.({ preventScroll: true })
      }
      return
    }
    activePreviewEl = null
    activeAnchorEl = null
  }

  const onPointerOrFocus = (e: Event): void => {
    const found = findPreviewContainer(e.target)
    if (found) lastPreviewEl = found
  }

  const onKeyDown = (e: KeyboardEvent): void => {
    if (e.isComposing) return
    const isFindShortcut = (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'f'

    if (!isFindShortcut) {
      if (isOpen && e.key === 'Escape' && barEl?.contains(e.target as Node)) {
        e.preventDefault()
        close()
      }
      return
    }

    // Ignore when inside workspace files tree (it handles Ctrl+F itself)
    if (e.target instanceof Element && e.target.closest('.dsh-files-root')) return

    // If find bar itself is focused, re-select its input
    if (isOpen && barEl?.contains(e.target as Node) && inputEl) {
      e.preventDefault()
      e.stopPropagation()
      inputEl.focus()
      inputEl.select()
      return
    }

    // Resolve the preview container from event target, active element, or last clicked preview
    let targetPreview =
      findPreviewContainer(e.target) ||
      findPreviewContainer(document.activeElement)

    if (!targetPreview && document.activeElement === document.body && lastPreviewEl && isElementVisible(lastPreviewEl)) {
      targetPreview = lastPreviewEl
    }

    if (!targetPreview) return

    // 1. CodeMirror viewer -> delegate to its native full-file search panel
    if (tryDelegateCodeViewerSearch(targetPreview)) {
      e.preventDefault()
      e.stopPropagation()
      return
    }

    // 2. HTML iframe / PDF / Office canvas -> let browser handle native Ctrl+F
    if (isUnsupportedEmbedPreview(targetPreview)) return

    // 3. Markdown / Plain text / DOM preview -> open floating find bar
    e.preventDefault()
    e.stopPropagation()
    openFor(targetPreview)
  }

  const onViewportChange = (): void => {
    if (isOpen) updateBarPosition()
  }

  window.addEventListener('pointerdown', onPointerOrFocus, true)
  window.addEventListener('focusin', onPointerOrFocus, true)
  window.addEventListener('keydown', onKeyDown, true)
  window.addEventListener('resize', onViewportChange, { passive: true })
  window.addEventListener('scroll', onViewportChange, { passive: true, capture: true })

  // Keep reference to caseBtnEl so lint/TS knows it's wired
  void caseBtnEl

  return () => {
    close()
    window.removeEventListener('pointerdown', onPointerOrFocus, true)
    window.removeEventListener('focusin', onPointerOrFocus, true)
    window.removeEventListener('keydown', onKeyDown, true)
    window.removeEventListener('resize', onViewportChange)
    window.removeEventListener('scroll', onViewportChange, true)
    if (barEl) {
      barEl.remove()
      barEl = null
      inputEl = null
      countEl = null
      caseBtnEl = null
      hintEl = null
    }
  }
}
