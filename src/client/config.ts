import type { WorkspaceFilesConfig } from './types.js'

const CONFIG_STORAGE_KEY = 'dsh_workspace_files_config'
export const DEFAULT_CONFIG: WorkspaceFilesConfig = {
  maxDepth: 16,
  showHidden: true,
  compactFolders: true,
  customIgnored: [],
}

function normalizeConfig(raw: any): WorkspaceFilesConfig {
  return {
    maxDepth: typeof raw?.maxDepth === 'number' && raw.maxDepth > 0 && raw.maxDepth <= 100
      ? raw.maxDepth
      : DEFAULT_CONFIG.maxDepth,
    showHidden: typeof raw?.showHidden === 'boolean' ? raw.showHidden : DEFAULT_CONFIG.showHidden,
    compactFolders: raw?.compactFolders !== undefined ? Boolean(raw.compactFolders) : DEFAULT_CONFIG.compactFolders,
    customIgnored: Array.isArray(raw?.customIgnored)
      ? raw.customIgnored.map((s: any) => String(s).trim()).filter(Boolean)
      : [],
  }
}

export function loadWorkspaceFilesConfig(): WorkspaceFilesConfig {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(CONFIG_STORAGE_KEY) : null
    if (raw) {
      return normalizeConfig(JSON.parse(raw))
    }
  } catch {}
  return { ...DEFAULT_CONFIG }
}

export function saveWorkspaceFilesConfig(cfg: WorkspaceFilesConfig): void {
  const normalized = normalizeConfig(cfg)
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(normalized))
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('dsh-workspace-files:config-change', { detail: normalized }))
    }
    fetch('/dsh-workspace-files/api/config.set', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(normalized),
    }).catch(() => {})
  } catch {}
}

export async function syncConfigWithServer(): Promise<WorkspaceFilesConfig> {
  const hasLocal = typeof localStorage !== 'undefined' && Boolean(localStorage.getItem(CONFIG_STORAGE_KEY))
  const localCfg = loadWorkspaceFilesConfig()
  if (hasLocal) {
    fetch('/dsh-workspace-files/api/config.set', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(localCfg),
    }).catch(() => {})
    return localCfg
  }
  try {
    const res = await fetch('/dsh-workspace-files/api/config.get', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{}',
    })
    const json = await res.json().catch(() => null)
    if (res.ok && json?.ok && json.value) {
      const merged = normalizeConfig(json.value)
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(merged))
      }
      return merged
    }
  } catch {}
  return localCfg
}
