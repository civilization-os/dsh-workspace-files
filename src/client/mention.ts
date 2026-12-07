import type { Context } from '@deepseek-ai/cordis'
import type { FileItem } from './types.js'

export function formatMentionText(path: string, isDirectory = false): string {
  const cleanPath = path.replace(/\\/g, '/').replace(/^\.?\//, '')
  const finalPath = isDirectory ? (cleanPath.endsWith('/') ? cleanPath : `${cleanPath}/`) : cleanPath
  if (/\s/u.test(finalPath)) {
    return `@"${finalPath}" `
  }
  return `@${finalPath} `
}

function findComposerShell(ctx: Context | null, sessionId?: string): any {
  try {
    const composerDom = document.querySelector<HTMLElement>(
      '[data-composer-input="true"], [data-composer-input], [data-composer-card], div[role="textbox"][contenteditable="true"]',
    )
    if (composerDom) {
      const fiberKey = Object.keys(composerDom).find(
        k => k.startsWith('__reactFiber') || k.startsWith('__reactInternalInstance'),
      )
      if (fiberKey) {
        let curr = (composerDom as any)[fiberKey]
        let depth = 0
        while (curr && depth < 25) {
          const p = curr.memoizedProps
          if (p) {
            if (p.keyboard && typeof p.keyboard.insertReference === 'function') {
              return p.keyboard
            }
            if (p.shell && typeof p.shell.insertReference === 'function') {
              return p.shell
            }
          }
          curr = curr.return
          depth++
        }
      }
    }
  } catch {}

  if (ctx) {
    try {
      const root: any = (ctx as any).root || ctx
      const conversation = root.conversation || root.get?.('conversation') || (window as any).__dsh_conversation
      const inputService = conversation?.input || root['conversation.input'] || root.get?.('conversation.input')
      if (inputService) {
        if (sessionId) {
          const s = inputService.shell?.(sessionId) || inputService.shells?.get?.(sessionId)
          if (s) return s
        }
        if (inputService.shells instanceof Map && inputService.shells.size > 0) {
          const values = Array.from(inputService.shells.values())
          return values[values.length - 1]
        }
      }
    } catch {}
  }

  return null
}

export function tryInsertNativeReferenceChip(
  ctx: Context | null,
  sessionId: string | undefined,
  item: FileItem,
): boolean {
  if (typeof document === 'undefined') return false
  try {
    const composerDom = document.querySelector<HTMLElement>(
      '[data-composer-input="true"], [data-composer-input], [data-composer-card] [contenteditable="true"], div[role="textbox"][contenteditable="true"]',
    )
    if (composerDom) composerDom.focus()

    const shell = findComposerShell(ctx, sessionId)
    if (!shell) return false

    const cleanPath = item.path.replace(/\\/g, '/').replace(/^\.?\//, '')
    const mention = item.isDirectory
      ? (cleanPath.endsWith('/') ? `@${cleanPath}` : `@${cleanPath}/`)
      : `@${cleanPath}`
    const label = item.isDirectory
      ? (item.name.endsWith('/') ? item.name : `${item.name}/`)
      : item.name

    const reference = {
      source: 'reference',
      ref: mention,
      label,
      appearance: item.isDirectory ? 'folder' : 'file',
      clipboardText: mention,
    }

    const text = shell.projection?.detectText || ''
    const caret = typeof shell.projection?.caret === 'number' ? shell.projection.caret : text.length
    let start = caret
    const end = caret

    if (start > 0 && text[start - 1] === '@') {
      start = start - 1
    }

    const span = {
      draftRev: shell.rev,
      start,
      end,
    }

    if (typeof shell.insertReference === 'function') {
      const ok = shell.insertReference(reference, span)
      if (ok) return true
    }

    const actx = shell.deps?.actx
    if (actx && typeof actx.bail === 'function') {
      const ok = actx.bail(actx, 'slash/input-insert-reference', { reference, span })
      if (ok === true) return true
    }
  } catch {}
  return false
}

export function insertMentionToComposer(mentionText: string): boolean {
  if (typeof document === 'undefined') return false

  const candidates = [
    document.querySelector<HTMLElement>('[data-composer-input="true"]'),
    document.querySelector<HTMLElement>('[data-composer-input]'),
    document.querySelector<HTMLElement>('[data-composer-card] [contenteditable="true"]'),
    document.querySelector<HTMLElement>('[contenteditable="true"][role="textbox"]'),
    document.querySelector<HTMLTextAreaElement>('textarea:not([readonly]):not(.dsh-files-search-input)'),
  ].filter(Boolean) as HTMLElement[]

  const target = candidates[0]
  if (!target) return false

  target.focus()

  if (target.getAttribute('contenteditable') === 'true' || target.isContentEditable) {
    const sel = window.getSelection()
    if (sel) {
      let isInTarget = false
      if (sel.rangeCount > 0) {
        const anchor = sel.anchorNode
        if (anchor && (anchor === target || target.contains(anchor))) {
          isInTarget = true
        }
      }
      if (!isInTarget) {
        const range = document.createRange()
        range.selectNodeContents(target)
        range.collapse(false)
        sel.removeAllRanges()
        sel.addRange(range)
      } else {
        const range = sel.getRangeAt(0)
        if (range.collapsed && range.startContainer.nodeType === Node.TEXT_NODE) {
          const nodeText = range.startContainer.textContent || ''
          const offset = range.startOffset
          if (offset > 0 && nodeText[offset - 1] === '@') {
            range.setStart(range.startContainer, offset - 1)
            sel.removeAllRanges()
            sel.addRange(range)
          }
        }
      }
    }

    let success = false
    try {
      success = document.execCommand('insertText', false, mentionText)
    } catch {}

    if (!success) {
      try {
        const evt = new InputEvent('beforeinput', {
          bubbles: true,
          cancelable: true,
          inputType: 'insertText',
          data: mentionText,
        })
        target.dispatchEvent(evt)
        success = true
      } catch {}
    }

    return success
  }

  if (target instanceof HTMLTextAreaElement || target instanceof HTMLInputElement) {
    let start = target.selectionStart ?? target.value.length
    const end = target.selectionEnd ?? target.value.length
    const prev = target.value

    if (start > 0 && prev[start - 1] === '@') {
      start = start - 1
    }

    let success = false
    try {
      target.selectionStart = start
      target.selectionEnd = end
      success = document.execCommand('insertText', false, mentionText)
    } catch {}

    if (!success) {
      const next = prev.slice(0, start) + mentionText + prev.slice(end)
      const proto = target instanceof HTMLTextAreaElement
        ? window.HTMLTextAreaElement.prototype
        : window.HTMLInputElement.prototype
      const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set
      if (setter) {
        setter.call(target, next)
      } else {
        target.value = next
      }

      target.selectionStart = target.selectionEnd = start + mentionText.length
      target.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: mentionText }))
      target.dispatchEvent(new Event('change', { bubbles: true }))
      success = true
    }
    return success
  }

  return false
}
