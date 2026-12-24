import { spawn } from 'node:child_process'
import { promises as fsPromises, watch } from 'node:fs'
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import type { Context } from '@deepseek-ai/cordis'
import Schema from '@deepseek-ai/schemastery'
import { scanWorkspaceTree, searchWorkspaceContent } from './files.js'

export const name = '@civilization/dsh-workspace-files'
export const inject = ['webServer']

export interface Config {
  maxDepth?: number
  showHidden?: boolean
  compactFolders?: boolean
  customIgnored?: string[]
}

export const Config: Schema<Config> = Schema.object({
  maxDepth: Schema.natural().min(1).max(100).default(16).description('工作区文件树扫描的最大文件夹深度（层级）'),
  showHidden: Schema.boolean().default(true).description('默认是否显示以点开头的隐藏文件'),
  compactFolders: Schema.boolean().default(true).description('单子目录紧凑折叠显示（如 src/client）'),
  customIgnored: Schema.array(Schema.string()).default([]).description('自定义忽略的文件或目录名称列表'),
}).description('工作区文件：浏览与检索工作区文件树')

async function readJsonBody(req: any): Promise<Record<string, any>> {
  if (req.body && typeof req.body === 'object') {
    return req.body
  }
  if (typeof req.body === 'string' && req.body.trim()) {
    try {
      return JSON.parse(req.body)
    } catch {}
  }
  if (req.readableEnded || req.complete) {
    return {}
  }

  return new Promise((resolve, reject) => {
    let raw = ''
    let timer: any = null

    const cleanup = () => {
      if (timer) clearTimeout(timer)
      req.off?.('data', onData)
      req.off?.('end', onEnd)
      req.off?.('error', onError)
    }

    const onData = (chunk: Buffer) => { raw += chunk.toString('utf8') }
    const onEnd = () => {
      cleanup()
      try {
        resolve(raw ? JSON.parse(raw) : {})
      } catch (err) {
        reject(err)
      }
    }
    const onError = (err: any) => {
      cleanup()
      reject(err)
    }

    req.on('data', onData)
    req.on('end', onEnd)
    req.on('error', onError)

    timer = setTimeout(() => {
      cleanup()
      try {
        resolve(raw ? JSON.parse(raw) : {})
      } catch {
        resolve({})
      }
    }, 1500)
  })
}

function writeJson(res: any, status: number, body: any): void {
  const data = JSON.stringify(body)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(data),
  })
  res.end(data)
}

function assertInsideWorkspace(cwd: string, fullPath: string): void {
  const root = resolve(cwd)
  const target = resolve(fullPath)
  const rel = relative(root, target)
  const escaped = rel === '..' || rel.startsWith(`..${sep}`) || isAbsolute(rel)
  if (escaped) throw new Error('Path must stay inside the workspace.')
}

function assertValidEntryName(entryName: string): string {
  const trimmed = entryName.trim()
  if (!trimmed || trimmed === '.' || trimmed === '..' || /[/\\:\0]/.test(trimmed)) {
    throw new Error('文件名无效或包含非法字符')
  }
  return trimmed
}

function launch(command: string, args: string[]): void {
  const child = spawn(command, args, { detached: true, stdio: 'ignore' })
  child.on('error', (err: any) => {
    console.warn(`[dsh-workspace-files] failed to launch ${command}:`, err?.message || String(err))
  })
  child.unref()
}

function resolveCwd(ctx: Context, body: Record<string, any>): string {
  if (body.cwd?.trim()) return body.cwd.trim()
  if (body.root?.trim()) return body.root.trim()
  if (body.sessionId) {
    try {
      const sessions = ctx.get('sessions' as any) as any
      const session = sessions?.byId?.[body.sessionId]
      if (session?.cwd) return session.cwd
    } catch {}
  }
  return process.cwd()
}

export const SETTINGS_NS = 'workspace-files'

interface CacheEntry {
  timestamp: number
  result: any
}
const scanCache = new Map<string, CacheEntry>()
const CACHE_TTL_MS = 5_000

const WATCH_IGNORED_SEGMENTS = new Set([
  '.git',
  'node_modules',
  '.pnpm-store',
  'dist',
  'build',
  '.next',
  '.turbo',
  '.cache',
  '__pycache__',
  '.venv',
  'venv',
  'target',
])

function pruneExpiredCache(now: number): void {
  for (const [key, entry] of scanCache.entries()) {
    if (now - entry.timestamp >= CACHE_TTL_MS) {
      scanCache.delete(key)
    }
  }
}

function normalizeCacheCwd(cwd: string): string {
  const abs = resolve(cwd)
  return process.platform === 'win32' ? abs.toLowerCase() : abs
}

function invalidateCwdCache(cwd: string): void {
  const prefix = `${normalizeCacheCwd(cwd)}::`
  for (const key of scanCache.keys()) {
    if (key.startsWith(prefix)) {
      scanCache.delete(key)
    }
  }
}

export function apply(ctx: Context, config: Config = {}): void {
  const liveConfig = {
    maxDepth: typeof config?.maxDepth === 'number' && config.maxDepth > 0 ? config.maxDepth : 16,
    showHidden: config?.showHidden !== undefined ? Boolean(config.showHidden) : true,
    compactFolders: config?.compactFolders !== undefined ? Boolean(config.compactFolders) : true,
    customIgnored: Array.isArray(config?.customIgnored)
      ? config.customIgnored.map(s => String(s).trim()).filter(Boolean)
      : [],
  }

  const webServer = (ctx as any).webServer
  if (!webServer) return

  const handleWatchSse = (_req: any, res: any, urlObj: URL) => {
    const cwd = resolve(resolveCwd(ctx, {
      cwd: urlObj.searchParams.get('cwd') || '',
      sessionId: urlObj.searchParams.get('sessionId') || '',
    }))

    res.writeHead(200, {
      'content-type': 'text/event-stream; charset=utf-8',
      'cache-control': 'no-cache, no-transform',
      connection: 'keep-alive',
    })
    res.flushHeaders?.()
    res.write(': connected\n\n')

    let watcher: ReturnType<typeof watch> | null = null
    let debounceTimer: ReturnType<typeof setTimeout> | null = null
    let closed = false

    const cleanup = () => {
      if (closed) return
      closed = true
      clearInterval(heartbeat)
      if (debounceTimer) clearTimeout(debounceTimer)
      try {
        watcher?.close()
      } catch {}
    }

    const heartbeat = setInterval(() => {
      if (closed) return
      try {
        res.write(': ping\n\n')
      } catch {
        cleanup()
      }
    }, 25_000)

    const notifyDegraded = () => {
      if (closed) return
      try {
        res.write('event: degraded\ndata: {"reason":"watch-error"}\n\n')
      } catch {
        cleanup()
      }
    }

    try {
      watcher = watch(cwd, { recursive: true }, (_eventType, filename) => {
        if (closed) return
        const rel = typeof filename === 'string' ? filename.replace(/\\/g, '/') : ''
        if (rel) {
          const segments = rel.split('/')
          if (segments.some(seg => WATCH_IGNORED_SEGMENTS.has(seg))) return
        }
        if (debounceTimer) clearTimeout(debounceTimer)
        debounceTimer = setTimeout(() => {
          if (closed) return
          invalidateCwdCache(cwd)
          try {
            res.write(`event: change\ndata: ${JSON.stringify({ ts: Date.now(), path: rel })}\n\n`)
          } catch {
            cleanup()
          }
        }, 350)
      })
      watcher.on('error', () => {
        notifyDegraded()
      })
    } catch {
      notifyDegraded()
    }

    res.on('close', cleanup)
  }

  const handleRpc = async (req: any, res: any, prefix: string) => {
    const urlObj = new URL(req.url ?? '/', 'http://dsh.internal')
    const pathname = urlObj.pathname
    const method = pathname.startsWith(prefix) ? pathname.slice(prefix.length) : undefined

    if (req.method === 'GET' && method === 'files.watch') {
      handleWatchSse(req, res, urlObj)
      return
    }

    if (req.method !== 'POST') {
      writeJson(res, 405, { ok: false, error: { message: 'Method Not Allowed' } })
      return
    }

    if (method === 'config.get') {
      writeJson(res, 200, { ok: true, value: liveConfig })
      return
    }

    if (method === 'config.set') {
      try {
        const body = await readJsonBody(req)
        if (typeof body.maxDepth === 'number' && body.maxDepth > 0) liveConfig.maxDepth = body.maxDepth
        if (typeof body.showHidden === 'boolean') liveConfig.showHidden = body.showHidden
        if (typeof body.compactFolders === 'boolean') liveConfig.compactFolders = body.compactFolders
        if (Array.isArray(body.customIgnored)) {
          liveConfig.customIgnored = body.customIgnored.map((s: any) => String(s).trim()).filter(Boolean)
        }
        scanCache.clear()
        writeJson(res, 200, { ok: true, value: liveConfig })
      } catch (err: any) {
        writeJson(res, 500, { ok: false, error: { message: err?.message || String(err) } })
      }
      return
    }

    if (method === 'files.create') {
      try {
        const body = await readJsonBody(req)
        const cwd = resolveCwd(ctx, body)
        const parentRel = String(body.parentPath || '').trim()
        const entryName = assertValidEntryName(String(body.name || ''))
        const isDirectory = Boolean(body.isDirectory)

        const parentAbs = parentRel ? resolve(cwd, parentRel) : resolve(cwd)
        assertInsideWorkspace(cwd, parentAbs)
        const targetAbs = join(parentAbs, entryName)
        assertInsideWorkspace(cwd, targetAbs)

        const exists = await fsPromises.access(targetAbs).then(() => true).catch(() => false)
        if (exists) {
          writeJson(res, 409, { ok: false, error: { message: `目标已存在: ${entryName}` } })
          return
        }

        if (isDirectory) {
          await fsPromises.mkdir(targetAbs, { recursive: false })
        } else {
          await fsPromises.writeFile(targetAbs, '', 'utf8')
        }
        invalidateCwdCache(cwd)
        const relPath = relative(resolve(cwd), targetAbs).replace(/\\/g, '/')
        writeJson(res, 200, { ok: true, value: { path: relPath, isDirectory } })
      } catch (err: any) {
        writeJson(res, 500, { ok: false, error: { message: err?.message || String(err) } })
      }
      return
    }

    if (method === 'files.rename') {
      try {
        const body = await readJsonBody(req)
        const cwd = resolveCwd(ctx, body)
        const rawPath = String(body.path || '').trim()
        if (!rawPath) {
          writeJson(res, 400, { ok: false, error: { message: 'Missing path parameter' } })
          return
        }
        const newName = assertValidEntryName(String(body.newName || ''))
        const oldAbs = isAbsolute(rawPath) ? rawPath : resolve(cwd, rawPath)
        assertInsideWorkspace(cwd, oldAbs)
        if (resolve(cwd) === resolve(oldAbs)) {
          writeJson(res, 400, { ok: false, error: { message: '不能重命名工作区根目录' } })
          return
        }
        const newAbs = join(dirname(oldAbs), newName)
        assertInsideWorkspace(cwd, newAbs)

        if (resolve(oldAbs) !== resolve(newAbs)) {
          const exists = await fsPromises.access(newAbs).then(() => true).catch(() => false)
          if (exists) {
            writeJson(res, 409, { ok: false, error: { message: `目标名称已存在: ${newName}` } })
            return
          }
          await fsPromises.rename(oldAbs, newAbs)
          invalidateCwdCache(cwd)
        }
        const relPath = relative(resolve(cwd), newAbs).replace(/\\/g, '/')
        writeJson(res, 200, { ok: true, value: { path: relPath } })
      } catch (err: any) {
        writeJson(res, 500, { ok: false, error: { message: err?.message || String(err) } })
      }
      return
    }

    if (method === 'files.open') {
      try {
        const body = await readJsonBody(req)
        const cwd = resolveCwd(ctx, body)
        const rawPath = String(body.path || '')
        if (!rawPath) {
          writeJson(res, 400, { ok: false, error: { message: 'Missing path parameter' } })
          return
        }

        const fullPath = isAbsolute(rawPath) ? rawPath : resolve(cwd, rawPath)
        assertInsideWorkspace(cwd, fullPath)
        const action = body.action || 'reveal'
        const isDirectory = Boolean(body.isDirectory)

        if (process.platform === 'win32') {
          const winPath = fullPath.replace(/\//g, '\\')
          const args = action === 'reveal' && !isDirectory ? [`/select,${winPath}`] : [winPath]
          launch('explorer.exe', args)
        } else if (process.platform === 'darwin') {
          if (action === 'reveal') {
            launch('open', [isDirectory ? fullPath : '-R', fullPath])
          } else {
            launch('open', [fullPath])
          }
        } else {
          if (action === 'reveal') {
            launch('xdg-open', [isDirectory ? fullPath : resolve(fullPath, '..')])
          } else {
            launch('xdg-open', [fullPath])
          }
        }

        writeJson(res, 200, { ok: true })
      } catch (err: any) {
        writeJson(res, 500, { ok: false, error: { message: err?.message || String(err) } })
      }
      return
    }

    if (method === 'files.searchContent') {
      try {
        const body = await readJsonBody(req)
        const cwd = resolveCwd(ctx, body)
        const query = String(body.query || '').trim()
        const showHidden = typeof body.showHidden === 'boolean' ? body.showHidden : liveConfig.showHidden
        const showIgnored = Boolean(body.showIgnored)
        const customIgnored = Array.isArray(body.customIgnored)
          ? body.customIgnored.map((s: any) => String(s).trim()).filter(Boolean)
          : liveConfig.customIgnored
        const result = await searchWorkspaceContent(cwd, query, { showHidden, showIgnored, customIgnored })
        writeJson(res, 200, { ok: true, value: result })
      } catch (err: any) {
        writeJson(res, 500, { ok: false, error: { message: err?.message || String(err) } })
      }
      return
    }

    if (method !== 'files.tree') {
      writeJson(res, 404, { ok: false, error: { message: `Unknown method: ${method}` } })
      return
    }

    try {
      const body = await readJsonBody(req)
      const cwd = resolve(resolveCwd(ctx, body))
      const showHidden = typeof body.showHidden === 'boolean' ? body.showHidden : liveConfig.showHidden
      const showIgnored = Boolean(body.showIgnored)
      const maxDepth = typeof body.maxDepth === 'number' && body.maxDepth > 0 ? body.maxDepth : liveConfig.maxDepth
      const customIgnored = Array.isArray(body.customIgnored)
        ? body.customIgnored.map((s: any) => String(s).trim()).filter(Boolean)
        : liveConfig.customIgnored
      const forceRefresh = Boolean(body.forceRefresh)

      const cacheKey = `${normalizeCacheCwd(cwd)}::${showHidden}::${showIgnored}::${maxDepth}::${customIgnored.join(',')}`
      const now = Date.now()
      pruneExpiredCache(now)

      if (!forceRefresh) {
        const cached = scanCache.get(cacheKey)
        if (cached && now - cached.timestamp < CACHE_TTL_MS) {
          writeJson(res, 200, { ok: true, value: cached.result, cached: true })
          return
        }
      }

      const result = await scanWorkspaceTree(cwd, {
        showHidden,
        showIgnored,
        maxDepth,
        customIgnored,
      })

      scanCache.set(cacheKey, { timestamp: now, result })
      writeJson(res, 200, { ok: true, value: result })
    } catch (err: any) {
      writeJson(res, 500, { ok: false, error: { message: err?.message || String(err) } })
    }
  }

  ctx.effect(() => webServer.register({
    kind: 'prefix',
    path: '/dsh-workspace-files/api',
    handler: (req: any, res: any) => handleRpc(req, res, '/dsh-workspace-files/api/'),
  }), 'dsh-workspace-files: /dsh-workspace-files/api routes')
}
