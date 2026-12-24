import { spawn } from 'node:child_process'
import { promises as fs } from 'node:fs'
import { isAbsolute, join, relative, resolve, sep } from 'node:path'

export interface ContentSearchHit {
  name: string
  path: string
  line: number
  preview: string
}

export interface ContentSearchResult {
  engine: 'rg' | 'node'
  hits: ContentSearchHit[]
  truncated: boolean
}

export interface FileItem {
  name: string
  path: string          // relative to workspace root, e.g. "src/client/index.tsx"
  isDirectory: boolean
  size?: number
  mtime?: number
  children?: FileItem[]
}

export interface WorkspaceFilesResult {
  root: string
  items: FileItem[]
  totalFiles: number
  totalDirs: number
  truncated?: boolean
}

// 常见大型构建产物、虚拟环境、开发缓存与三方依赖黑名单目录
const DEFAULT_IGNORED_DIRS = new Set([
  '.git',
  '.svn',
  '.hg',
  'node_modules',
  '.pnpm-store',
  '.turbo',
  '.next',
  '.nuxt',
  '.output',
  'dist',
  'build',
  'out',
  '.cache',
  '.idea',
  '.vscode',
  '.husky',
  'venv',
  '.venv',
  'env',
  '__pycache__',
  'target',      // Rust / Cargo / Maven
  '.gradle',
  '.cargo',
  'vendor',      // PHP / Go
  'coverage',
  'tmp',
  'temp',
  'logs',
  '.dsh',
  '.yarn',
  '.vite',
  '.parcel-cache',
  '.rollup.cache',
  '.tsdown',
  '.svelte-kit',
  '.astro',
  '.mypy_cache',
  '.pytest_cache',
  '.ruff_cache',
  'bin',
  'obj',
  '.dart_tool',
  '.gemini',
])

function isWithin(parent: string, child: string): boolean {
  const rel = relative(parent, child)
  return rel !== '..' && !rel.startsWith(`..${sep}`) && !isAbsolute(rel)
}

// 快速解析工作区根目录的 .gitignore，避免深入被 git 忽略的庞大目录
async function loadGitIgnoreNames(rootDir: string): Promise<Set<string>> {
  const names = new Set<string>()
  try {
    const gitignorePath = join(rootDir, '.gitignore')
    const content = await fs.readFile(gitignorePath, 'utf8')
    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim()
      if (!line || line.startsWith('#') || line.startsWith('!')) continue
      const clean = line.replace(/^\/+/, '').replace(/\/+$/, '')
      if (clean && !clean.includes('*') && !clean.includes('?') && !clean.includes('/')) {
        names.add(clean)
      }
    }
  } catch {}
  return names
}

const MAX_NODES_SAFETY_LIMIT = 30000 // 防爆保护阈值
const MAX_STAT_FILES_LIMIT = 2500    // 超过此文件数不再采集 stat 大小，保证大型仓库秒开

export async function scanWorkspaceTree(
  cwd: string,
  options: { maxDepth?: number; showHidden?: boolean; showIgnored?: boolean; customIgnored?: string[] } = {},
): Promise<WorkspaceFilesResult> {
  const root = resolve(cwd)
  const maxDepth = options.maxDepth ?? 16
  const showHidden = options.showHidden ?? true
  const showIgnored = options.showIgnored ?? false
  const customIgnoredSet = new Set(
    (options.customIgnored || []).map(s => s.trim()).filter(Boolean),
  )

  const gitIgnoredNames = showIgnored ? new Set<string>() : await loadGitIgnoreNames(root)

  let totalFiles = 0
  let totalDirs = 0
  let totalNodes = 0
  let truncated = false
  const statQueue: Array<{ fullPath: string; item: FileItem }> = []

  async function walk(dirPath: string, currentDepth: number): Promise<FileItem[]> {
    if (currentDepth > maxDepth) return []
    if (totalNodes >= MAX_NODES_SAFETY_LIMIT) {
      truncated = true
      return []
    }

    let dirents: import('node:fs').Dirent[]
    try {
      dirents = await fs.readdir(dirPath, { withFileTypes: true })
    } catch {
      return []
    }

    const dirTasks: Array<Promise<FileItem | null>> = []
    const fileItems: FileItem[] = []

    for (const ent of dirents) {
      if (totalNodes >= MAX_NODES_SAFETY_LIMIT) {
        truncated = true
        break
      }

      const name = ent.name

      // 隐藏文件/文件夹过滤（以 . 开头）
      if (!showHidden && name.startsWith('.') && name !== '.gitignore' && name !== '.env') {
        if (!showIgnored) continue
      }

      // 忽略目录及 .gitignore / 自定义忽略规则过滤
      if (!showIgnored) {
        if (ent.isDirectory() && DEFAULT_IGNORED_DIRS.has(name)) continue
        if (customIgnoredSet.has(name)) continue
        if (gitIgnoredNames.has(name)) continue
      }

      const fullPath = join(dirPath, name)
      if (!isWithin(root, fullPath)) continue

      const relPath = relative(root, fullPath).replace(/\\/g, '/')

      if (ent.isDirectory()) {
        totalDirs += 1
        totalNodes += 1
        dirTasks.push(
          walk(fullPath, currentDepth + 1).then(children => ({
            name,
            path: relPath,
            isDirectory: true,
            children,
          })),
        )
      } else {
        totalFiles += 1
        totalNodes += 1
        const item: FileItem = {
          name,
          path: relPath,
          isDirectory: false,
        }
        if (statQueue.length < MAX_STAT_FILES_LIMIT) {
          statQueue.push({ fullPath, item })
        }
        fileItems.push(item)
      }
    }

    // 并行处理子目录
    const dirResults = await Promise.all(dirTasks)
    const validDirs = dirResults.filter((d): d is FileItem => d !== null)

    // 目录优先，按自然字母排序
    validDirs.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }))
    fileItems.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }))

    return [...validDirs, ...fileItems]
  }

  const items = await walk(root, 1)

  // 对中小型项目并发采集文件大小（分批避免打开过多句柄）
  if (totalFiles <= MAX_STAT_FILES_LIMIT && statQueue.length > 0) {
    const BATCH_SIZE = 64
    for (let i = 0; i < statQueue.length; i += BATCH_SIZE) {
      const batch = statQueue.slice(i, i + BATCH_SIZE)
      await Promise.all(
        batch.map(async ({ fullPath, item }) => {
          try {
            const st = await fs.lstat(fullPath)
            item.size = st.size
            item.mtime = st.mtimeMs
          } catch {}
        }),
      )
    }
  }

  return {
    root,
    items,
    totalFiles,
    totalDirs,
    truncated,
  }
}

const MAX_CONTENT_HITS = 100
const MAX_CONTENT_FILE_BYTES = 512 * 1024
const MAX_CONTENT_FILES_SCANNED = 4000
const MAX_CONTENT_TIME_MS = 2500

function tryRipgrep(
  root: string,
  query: string,
  options: { showHidden: boolean; customIgnored: string[]; maxHits: number },
): Promise<ContentSearchResult | null> {
  return new Promise(resolvePromise => {
    const args = [
      '--no-heading',
      '--with-filename',
      '--line-number',
      '--fixed-strings',
      '--ignore-case',
      '--color=never',
      '--max-filesize=1M',
      '--max-count=1',
      '--max-columns=240',
      '--max-columns-preview',
    ]
    if (options.showHidden) args.push('--hidden')
    for (const dir of DEFAULT_IGNORED_DIRS) args.push(`--glob=!${dir}/**`)
    for (const ign of options.customIgnored) args.push(`--glob=!${ign}`, `--glob=!${ign}/**`)
    args.push('--', query, '.')

    let proc
    try {
      proc = spawn('rg', args, { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] })
    } catch {
      resolvePromise(null)
      return
    }

    let settled = false
    let buf = ''
    const hits: ContentSearchHit[] = []
    let truncated = false
    const timer = setTimeout(() => {
      truncated = true
      try { proc.kill() } catch {}
    }, MAX_CONTENT_TIME_MS)

    const finish = (result: ContentSearchResult | null) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolvePromise(result)
    }

    const consumeLine = (rawLine: string) => {
      if (!rawLine || hits.length >= options.maxHits) {
        if (hits.length >= options.maxHits) truncated = true
        return
      }
      // Format: path:line:text
      const m = rawLine.match(/^(.*?):(\d+):(.*)$/)
      if (!m) return
      const rel = m[1].replace(/^\.[/\\]/, '').replace(/\\/g, '/')
      const lineNum = Number(m[2]) || 1
      const preview = m[3].trim().slice(0, 180)
      const slash = rel.lastIndexOf('/')
      const name = slash >= 0 ? rel.slice(slash + 1) : rel
      hits.push({ name, path: rel, line: lineNum, preview })
      if (hits.length >= options.maxHits) {
        truncated = true
        try { proc.kill() } catch {}
      }
    }

    proc.stdout?.on('data', (chunk: Buffer) => {
      buf += chunk.toString('utf8')
      let nl = buf.indexOf('\n')
      while (nl !== -1) {
        consumeLine(buf.slice(0, nl).replace(/\r$/, ''))
        buf = buf.slice(nl + 1)
        nl = buf.indexOf('\n')
      }
    })
    proc.on('error', () => finish(null))
    proc.on('close', code => {
      if (buf.trim()) consumeLine(buf.replace(/\r$/, ''))
      // rg returns 0 for matches, 1 for no matches, 2 for errors
      if (code === 2 && hits.length === 0) finish(null)
      else finish({ engine: 'rg', hits, truncated })
    })
  })
}

export async function searchWorkspaceContent(
  cwd: string,
  query: string,
  options: { showHidden?: boolean; showIgnored?: boolean; customIgnored?: string[]; maxHits?: number } = {},
): Promise<ContentSearchResult> {
  const root = resolve(cwd)
  const trimmed = String(query || '').trim()
  const maxHits = Math.min(Math.max(Number(options.maxHits) || MAX_CONTENT_HITS, 1), 200)
  if (trimmed.length < 2) return { engine: 'rg', hits: [], truncated: false }

  const showHidden = options.showHidden ?? true
  const customIgnored = (options.customIgnored || []).map(s => s.trim()).filter(Boolean)

  // Fast path: ripgrep
  const rgResult = await tryRipgrep(root, trimmed, { showHidden, customIgnored, maxHits })
  if (rgResult) return rgResult

  // Fallback: bounded async Node scan
  const gitIgnoredNames = options.showIgnored ? new Set<string>() : await loadGitIgnoreNames(root)
  const customIgnoredSet = new Set(customIgnored)
  const lower = trimmed.toLowerCase()
  const hits: ContentSearchHit[] = []
  let truncated = false
  let scannedFiles = 0
  const deadline = Date.now() + MAX_CONTENT_TIME_MS

  async function walk(dirPath: string, depth: number): Promise<void> {
    if (depth > 16 || truncated || Date.now() > deadline || scannedFiles >= MAX_CONTENT_FILES_SCANNED) {
      if (Date.now() > deadline || scannedFiles >= MAX_CONTENT_FILES_SCANNED) truncated = true
      return
    }
    let entries
    try {
      entries = await fs.readdir(dirPath, { withFileTypes: true })
    } catch {
      return
    }
    for (const entry of entries) {
      if (truncated || Date.now() > deadline || scannedFiles >= MAX_CONTENT_FILES_SCANNED) {
        truncated = true
        return
      }
      if (!showHidden && entry.name.startsWith('.')) continue
      if (customIgnoredSet.has(entry.name)) continue
      const fullPath = join(dirPath, entry.name)
      if (!isWithin(root, fullPath)) continue
      if (entry.isDirectory()) {
        if (DEFAULT_IGNORED_DIRS.has(entry.name) || gitIgnoredNames.has(entry.name)) continue
        await walk(fullPath, depth + 1)
      } else if (entry.isFile()) {
        if (gitIgnoredNames.has(entry.name)) continue
        let stat
        try { stat = await fs.stat(fullPath) } catch { continue }
        if (stat.size === 0 || stat.size > MAX_CONTENT_FILE_BYTES) continue
        scannedFiles += 1
        let buf
        try { buf = await fs.readFile(fullPath) } catch { continue }
        // Skip binary files containing null bytes in the first 4KB
        if (buf.subarray(0, Math.min(buf.length, 4096)).includes(0)) continue
        const text = buf.toString('utf8')
        const idx = text.toLowerCase().indexOf(lower)
        if (idx === -1) continue
        const lineStart = text.lastIndexOf('\n', idx) + 1
        const lineEnd = text.indexOf('\n', idx)
        const lineText = text.slice(lineStart, lineEnd === -1 ? text.length : lineEnd).trim().slice(0, 180)
        const lineNum = text.slice(0, lineStart).split('\n').length
        const rel = relative(root, fullPath).replace(/\\/g, '/')
        hits.push({ name: entry.name, path: rel, line: lineNum, preview: lineText })
        if (hits.length >= maxHits) {
          truncated = true
          return
        }
      }
    }
  }

  await walk(root, 0)
  return { engine: 'node', hits, truncated }
}
