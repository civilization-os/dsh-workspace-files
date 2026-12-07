import type { FileItem, FlatSearchHit, VisibleFlatRow } from './types.js'

/**
 * 线性遍历计算可视行。
 * 支持单子目录紧凑折叠（Compact Folders，如 src/client），未展开目录绝不遍历子节点。
 */
export function flattenVisibleTree(
  items: FileItem[],
  expandedPaths: Set<string>,
  compactFolders = true,
  depth = 0,
  parentPath = '',
  out: VisibleFlatRow[] = [],
): VisibleFlatRow[] {
  for (const it of items) {
    if (!it.isDirectory) {
      out.push({
        id: it.path,
        name: it.name,
        displayName: it.name,
        path: it.path,
        parentPath,
        isDirectory: false,
        depth,
        isExpanded: false,
        hasChildren: false,
        childCount: 0,
        size: it.size,
        item: it,
      })
      continue
    }

    let current = it
    let displayName = it.name

    if (compactFolders) {
      while (
        current.isDirectory &&
        Array.isArray(current.children) &&
        current.children.length === 1 &&
        current.children[0].isDirectory
      ) {
        current = current.children[0]
        displayName = `${displayName}/${current.name}`
      }
    }

    const hasChildren = Array.isArray(current.children) && current.children.length > 0
    const isExpanded = expandedPaths.has(current.path)
    const childCount = hasChildren ? current.children!.length : 0

    out.push({
      id: current.path,
      name: current.name,
      displayName,
      path: current.path,
      parentPath,
      isDirectory: true,
      depth,
      isExpanded,
      hasChildren,
      childCount,
      size: current.size,
      item: current,
    })

    if (isExpanded && hasChildren) {
      flattenVisibleTree(current.children!, expandedPaths, compactFolders, depth + 1, current.path, out)
    }
  }
  return out
}

/**
 * 紧凑子序列模糊匹配：限制单步最大跳跃跨度（避免跨无关单词离散拼凑），
 * 优先奖励词首/分隔符后命中与连续命中。
 */
function subsequenceMatch(
  targetLower: string,
  queryLower: string,
  maxJump = 6,
): { ranges: Array<[number, number]>; bonus: number } | null {
  if (queryLower.length === 0) return null
  if (queryLower.length === 1) {
    const idx = targetLower.indexOf(queryLower)
    if (idx === -1) return null
    const bonus = idx === 0 || /[/\\._-]/.test(targetLower[idx - 1]) ? 12 : 0
    return { ranges: [[idx, idx + 1]], bonus }
  }

  const ranges: Array<[number, number]> = []
  let qi = 0
  let consecutive = 0
  let bonus = 0
  let lastMatchIdx = -1

  for (let ti = 0; ti < targetLower.length && qi < queryLower.length; ti++) {
    if (targetLower[ti] === queryLower[qi]) {
      if (lastMatchIdx !== -1 && ti - lastMatchIdx - 1 > maxJump) {
        return null
      }
      if (lastMatchIdx !== -1 && ti === lastMatchIdx + 1) {
        consecutive++
        bonus += consecutive * 8
        ranges[ranges.length - 1][1] = ti + 1
      } else {
        consecutive = 0
        if (ti === 0 || /[/\\._-]/.test(targetLower[ti - 1])) {
          bonus += 14
        }
        ranges.push([ti, ti + 1])
      }
      lastMatchIdx = ti
      qi++
    }
  }

  if (qi < queryLower.length) return null
  return { ranges, bonus }
}

/**
 * 提取词首字母（支持 kebab-case、snake_case、dot 及驼峰，如 dsh-workspace-files -> dwf）
 */
function extractAcronym(segment: string): string {
  let out = ''
  for (let i = 0; i < segment.length; i++) {
    const ch = segment[i]
    const prev = i > 0 ? segment[i - 1] : ''
    const isSep = i === 0 || /[-_.\s]/.test(prev)
    const isCamel = i > 0 && /[a-z]/.test(prev) && /[A-Z]/.test(ch)
    if ((isSep || isCamel) && /[a-zA-Z0-9]/.test(ch)) {
      out += ch.toLowerCase()
    }
  }
  return out
}

/**
 * 对单个文件/目录节点计算模糊匹配得分与文件名高亮区间。
 * 限制子序列匹配仅在文件名或单个路径段内进行，并支持词首缩写匹配（如 wf -> workspace-files）。
 */
export function scoreSearchMatch(
  item: FileItem,
  rawQuery: string,
): { score: number; nameMatches: Array<[number, number]> } | null {
  const tokens = rawQuery.trim().toLowerCase().split(/\s+/).filter(Boolean)
  if (tokens.length === 0) return null

  const nameLower = item.name.toLowerCase()
  const pathLower = item.path.toLowerCase()
  const rawSegments = item.path.split('/')
  const segments = pathLower.split('/')
  const nameMatches: Array<[number, number]> = []
  let totalScore = 0

  for (const token of tokens) {
    const nameIdx = nameLower.indexOf(token)
    if (nameIdx !== -1) {
      nameMatches.push([nameIdx, nameIdx + token.length])
      if (nameLower === token) {
        totalScore += 1400
      } else if (nameIdx === 0) {
        totalScore += 800
      } else {
        totalScore += 500 - Math.min(nameIdx * 2, 120)
      }
      continue
    }

    const pathIdx = pathLower.indexOf(token)
    if (pathIdx !== -1) {
      totalScore += 280 - Math.min(pathIdx, 120)
      continue
    }

    // 文件名词首缩写匹配（如 ftr -> FileTreeRow.tsx）
    if (token.length >= 2 && extractAcronym(item.name).includes(token)) {
      totalScore += 320
      continue
    }

    const nameSub = subsequenceMatch(nameLower, token, 5)
    if (nameSub) {
      nameMatches.push(...nameSub.ranges)
      totalScore += 180 + nameSub.bonus
      continue
    }

    // 单个路径段内的词首缩写或紧凑子序列匹配（如 wf -> dsh-workspace-files）
    let segMatched = false
    let bestSegScore = 0
    for (let si = 0; si < segments.length - 1; si++) {
      if (token.length >= 2 && extractAcronym(rawSegments[si]).includes(token)) {
        segMatched = true
        bestSegScore = Math.max(bestSegScore, 220)
        continue
      }
      const segSub = subsequenceMatch(segments[si], token, 5)
      if (segSub) {
        segMatched = true
        bestSegScore = Math.max(bestSegScore, 80 + Math.min(segSub.bonus, 60))
      }
    }
    if (segMatched) {
      totalScore += bestSegScore
      continue
    }

    return null
  }

  const depthPenalty = (segments.length - 1) * 5
  const lengthPenalty = Math.min(item.name.length, 60) * 0.5
  totalScore = totalScore - depthPenalty - lengthPenalty + (item.isDirectory ? 8 : 0)

  nameMatches.sort((a, b) => a[0] - b[0])
  const merged: Array<[number, number]> = []
  for (const r of nameMatches) {
    const prev = merged[merged.length - 1]
    if (prev && r[0] <= prev[1]) {
      prev[1] = Math.max(prev[1], r[1])
    } else {
      merged.push([r[0], r[1]])
    }
  }

  return { score: totalScore, nameMatches: merged }
}

export function searchFlatItems(
  items: FileItem[],
  query: string,
  maxResults = 200,
): { hits: FlatSearchHit[]; totalMatched: number } {
  const hits: FlatSearchHit[] = []

  function traverse(list: FileItem[], parentDir: string) {
    for (const it of list) {
      const m = scoreSearchMatch(it, query)
      if (m) {
        hits.push({
          item: it,
          parentDir,
          score: m.score,
          nameMatches: m.nameMatches,
        })
      }
      if (it.isDirectory && it.children) {
        traverse(it.children, it.path)
      }
    }
  }

  traverse(items, '')
  hits.sort((a, b) => b.score - a.score || a.item.path.localeCompare(b.item.path))

  return {
    hits: hits.slice(0, maxResults),
    totalMatched: hits.length,
  }
}

export function filterTreeWithAutoExpand(
  nodes: FileItem[],
  q: string,
  maxMatchedNodes = 1200,
): { filteredItems: FileItem[]; autoExpandPaths: Set<string>; truncated: boolean } {
  const autoExpand = new Set<string>()
  let count = 0
  let truncated = false

  function filterNode(node: FileItem): FileItem | null {
    if (count >= maxMatchedNodes) {
      truncated = true
      return null
    }
    const matchSelf = scoreSearchMatch(node, q) !== null
    if (node.isDirectory) {
      const children: FileItem[] = []
      for (const child of node.children || []) {
        const c = filterNode(child)
        if (c) children.push(c)
        if (count >= maxMatchedNodes) {
          truncated = true
          break
        }
      }
      if (matchSelf || children.length > 0) {
        autoExpand.add(node.path)
        count++
        return { ...node, children }
      }
      return null
    }
    if (matchSelf) {
      count++
      return node
    }
    return null
  }

  const result: FileItem[] = []
  for (const it of nodes) {
    const f = filterNode(it)
    if (f) result.push(f)
  }

  return { filteredItems: result, autoExpandPaths: autoExpand, truncated }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  const kb = bytes / 1024
  if (kb < 1024) return `${kb.toFixed(1)} KB`
  const mb = kb / 1024
  return `${mb.toFixed(1)} MB`
}

export function getStorageKey(workspaceRoot?: string): string {
  const safe = (workspaceRoot || 'default').replace(/[^a-zA-Z0-9_-]/g, '_')
  return `dsh_files_expanded_${safe}`
}

export function loadStoredExpandedPaths(workspaceRoot?: string): Set<string> | null {
  if (typeof window === 'undefined' || !window.localStorage) return null
  try {
    const raw = window.localStorage.getItem(getStorageKey(workspaceRoot))
    if (!raw) return null
    const list = JSON.parse(raw)
    if (Array.isArray(list)) return new Set<string>(list)
  } catch {}
  return null
}

export function saveStoredExpandedPaths(workspaceRoot: string | undefined, paths: Set<string>): void {
  if (typeof window === 'undefined' || !window.localStorage) return
  try {
    window.localStorage.setItem(getStorageKey(workspaceRoot), JSON.stringify(Array.from(paths)))
  } catch {}
}
