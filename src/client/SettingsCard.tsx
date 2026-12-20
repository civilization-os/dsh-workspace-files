import React, { useEffect, useState } from 'react'
import type { JSX } from 'react'
import {
  DEFAULT_CONFIG,
  loadWorkspaceFilesConfig,
  saveWorkspaceFilesConfig,
  syncConfigWithServer,
} from './config.js'
import { getMessages } from './i18n.js'
import { IconCheck, IconChevronRight, IconFolder } from './icons.js'
import { ensureSettingsStyle } from './styles.js'
import type { WorkspaceFilesConfig } from './types.js'

declare const __PLUGIN_VERSION__: string

export function WorkspaceFilesSettingsCard(props?: { view?: string }): JSX.Element {
  const m = getMessages()
  const [open, setOpen] = useState(props?.view === 'page')
  const [config, setConfig] = useState<WorkspaceFilesConfig>(() => loadWorkspaceFilesConfig())
  const [ignoredText, setIgnoredText] = useState(() => loadWorkspaceFilesConfig().customIgnored.join(', '))
  const [savedTick, setSavedTick] = useState(false)

  useEffect(() => {
    ensureSettingsStyle()
    void syncConfigWithServer().then(synced => {
      setConfig(synced)
      setIgnoredText(synced.customIgnored.join(', '))
    })
    const onCfgChange = (e: Event) => {
      const detail = (e as CustomEvent<WorkspaceFilesConfig>).detail
      if (detail) {
        setConfig(detail)
        setIgnoredText(detail.customIgnored.join(', '))
      }
    }
    window.addEventListener('dsh-workspace-files:config-change', onCfgChange)
    return () => window.removeEventListener('dsh-workspace-files:config-change', onCfgChange)
  }, [])

  const updateConfig = (patch: Partial<WorkspaceFilesConfig>) => {
    const next = { ...config, ...patch }
    setConfig(next)
    saveWorkspaceFilesConfig(next)
    setSavedTick(true)
    window.setTimeout(() => setSavedTick(false), 2000)
  }

  const handleDepthInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10)
    if (!isNaN(val) && val >= 1 && val <= 100) {
      updateConfig({ maxDepth: val })
    }
  }

  const handleIgnoredBlur = () => {
    const parsed = ignoredText.split(',').map(s => s.trim()).filter(Boolean)
    updateConfig({ customIgnored: parsed })
  }

  const handleReset = () => {
    const def = { ...DEFAULT_CONFIG }
    setConfig(def)
    setIgnoredText('')
    saveWorkspaceFilesConfig(def)
    setSavedTick(true)
    window.setTimeout(() => setSavedTick(false), 2000)
  }

  return (
    <div className={`dsh-wf-card ${open ? 'dsh-wf-card-open' : ''}`}>
      <button
        type="button"
        className="dsh-wf-header"
        onClick={() => setOpen(!open)}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <IconFolder size={22} />
        </span>
        <div className="dsh-wf-head-text">
          <div className="dsh-wf-name">
            <span>{m.panelTitle}</span>
            <span className="dsh-wf-version">v{__PLUGIN_VERSION__}</span>
          </div>
          <div className="dsh-wf-desc">
            {m.settingsDesc}
          </div>
        </div>
        <span className={`dsh-wf-chevron ${open ? 'dsh-wf-chevron-open' : ''}`}>
          <IconChevronRight size={14} />
        </span>
      </button>

      {open && (
        <div className="dsh-wf-body">
          <div className="dsh-wf-row">
            <div className="dsh-wf-label-box">
              <span className="dsh-wf-label">{m.settingsMaxDepth}</span>
              <span className="dsh-wf-hint">{m.settingsMaxDepthHint}</span>
            </div>
            <div className="dsh-wf-ctrl">
              <div className="dsh-wf-seg">
                {[8, 16, 24, 32].map(d => (
                  <button
                    key={d}
                    type="button"
                    className={`dsh-wf-seg-btn ${config.maxDepth === d ? 'dsh-wf-seg-active' : ''}`}
                    onClick={() => updateConfig({ maxDepth: d })}
                  >
                    {m.settingsLayerUnit(d)}
                  </button>
                ))}
              </div>
              <input
                type="number"
                min={1}
                max={100}
                className="dsh-wf-input"
                value={config.maxDepth}
                onChange={handleDepthInput}
              />
            </div>
          </div>

          <div className="dsh-wf-row">
            <div className="dsh-wf-label-box">
              <span className="dsh-wf-label">{m.settingsShowHidden}</span>
              <span className="dsh-wf-hint">{m.settingsShowHiddenHint}</span>
            </div>
            <div className="dsh-wf-ctrl">
              <label className="dsh-wf-toggle">
                <input
                  type="checkbox"
                  checked={config.showHidden}
                  onChange={() => updateConfig({ showHidden: !config.showHidden })}
                />
                <span className="dsh-wf-toggle-track">
                  <span className="dsh-wf-toggle-thumb" />
                </span>
              </label>
            </div>
          </div>

          <div className="dsh-wf-row">
            <div className="dsh-wf-label-box">
              <span className="dsh-wf-label">{m.settingsCompactFolders}</span>
              <span className="dsh-wf-hint">{m.settingsCompactFoldersHint}</span>
            </div>
            <div className="dsh-wf-ctrl">
              <label className="dsh-wf-toggle">
                <input
                  type="checkbox"
                  checked={config.compactFolders}
                  onChange={() => updateConfig({ compactFolders: !config.compactFolders })}
                />
                <span className="dsh-wf-toggle-track">
                  <span className="dsh-wf-toggle-thumb" />
                </span>
              </label>
            </div>
          </div>

          <div className="dsh-wf-row">
            <div className="dsh-wf-label-box">
              <span className="dsh-wf-label">{m.settingsCustomIgnored}</span>
              <span className="dsh-wf-hint">{m.settingsCustomIgnoredHint}</span>
            </div>
            <div className="dsh-wf-ctrl">
              <input
                type="text"
                className="dsh-wf-input"
                style={{ width: 170, textAlign: 'left' }}
                placeholder={m.settingsCustomIgnoredPlaceholder}
                value={ignoredText}
                onChange={e => setIgnoredText(e.target.value)}
                onBlur={handleIgnoredBlur}
                onKeyDown={e => {
                  if (e.key === 'Enter') handleIgnoredBlur()
                }}
              />
            </div>
          </div>

          <div className="dsh-wf-footer">
            <div>
              {savedTick && (
                <span className="dsh-wf-saved-hint">
                  <IconCheck size={12} />
                  {m.settingsSaved}
                </span>
              )}
            </div>
            <button
              type="button"
              className="dsh-wf-btn-reset"
              onClick={handleReset}
            >
              {m.settingsReset}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
