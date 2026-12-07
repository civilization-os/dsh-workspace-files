export function ensureSettingsStyle(): void {
  if (typeof document === 'undefined') return
  const id = 'dsh-workspace-files-settings-style'
  if (document.getElementById(id)) return
  const style = document.createElement('style')
  style.id = id
  style.textContent = `
.dsh-wf-card {
  border: 0.5px solid var(--dsw-alias-settings-card-stroke, var(--dsw-alias-border-l4));
  background: var(--dsw-alias-settings-card-fill, var(--dsw-alias-bg-layer-2));
  border-radius: var(--dsw-radius-md, 12px);
  list-style: none;
  transition: border-color 0.16s, background 0.16s;
  box-sizing: border-box;
}
.dsh-wf-card-open {
  background: var(--dsw-alias-settings-card-fill, var(--dsw-alias-bg-layer-2));
  border-color: var(--dsw-alias-state-business-primary);
}
.dsh-wf-header {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  font: inherit;
  color: inherit;
  text-align: left;
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: var(--dsw-radius-md, 12px);
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  display: flex;
}
.dsh-wf-head-text {
  flex-direction: column;
  flex: 1;
  gap: 3px;
  min-width: 0;
  display: flex;
}
.dsh-wf-name {
  color: var(--dsw-alias-label-primary);
  font-family: var(--dsw-font-family);
  font-size: 14px;
  font-weight: 600;
  line-height: 1.4;
  display: flex;
  align-items: center;
  gap: 8px;
}
.dsh-wf-version {
  font-size: 11px;
  font-weight: 400;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-wf-desc {
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 1.5;
}
.dsh-wf-chevron {
  color: var(--dsw-alias-label-tertiary);
  flex: none;
  display: inline-flex;
  transition: transform 0.18s cubic-bezier(0.16, 1, 0.3, 1);
}
.dsh-wf-chevron-open {
  transform: rotate(90deg);
}
.dsh-wf-body {
  border-top: 0.5px solid var(--dsw-alias-border-l2);
  margin: 0 14px;
  padding: 8px 0 12px;
}
.dsh-wf-row {
  align-items: center;
  gap: 16px;
  padding: 10px 0;
  display: flex;
  justify-content: space-between;
}
.dsh-wf-row + .dsh-wf-row {
  border-top: 0.5px solid var(--dsw-alias-border-l2);
}
.dsh-wf-label-box {
  flex-direction: column;
  flex: 1;
  gap: 3px;
  min-width: 0;
  display: flex;
}
.dsh-wf-label {
  font-size: 13px;
  font-weight: 550;
  color: var(--dsw-alias-label-primary);
}
.dsh-wf-hint {
  color: var(--dsw-alias-label-tertiary);
  font-size: 11.5px;
  line-height: 16px;
}
.dsh-wf-ctrl {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}
.dsh-wf-seg {
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-sm, 8px);
  gap: 2px;
  padding: 2px;
  display: inline-flex;
  background: var(--dsw-alias-bg-module-platform, var(--dsw-alias-bg-layer-1));
}
.dsh-wf-seg-btn {
  font: inherit;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  background: transparent;
  border: none;
  border-radius: var(--dsw-radius-xs, 4px);
  padding: 3px 8px;
  font-size: 11.5px;
  transition: all 0.15s cubic-bezier(0.16, 1, 0.3, 1);
}
.dsh-wf-seg-btn:hover {
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-interactive-bg-hover);
}
.dsh-wf-seg-active {
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 14%, transparent);
  color: var(--dsw-alias-state-business-primary);
  font-weight: 600;
}
.dsh-wf-input {
  box-sizing: border-box;
  border: 0.5px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-module-platform, var(--dsw-alias-bg-layer-1));
  width: 58px;
  text-align: center;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  border-radius: var(--dsw-radius-xs, 4px);
  padding: 3px 6px;
  font-size: 12px;
  outline: none;
  transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;
}
.dsh-wf-input:focus {
  border-color: var(--dsw-alias-state-business-primary);
  background: var(--dsw-alias-bg-base);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-state-business-primary) 18%, transparent);
}
.dsh-wf-toggle {
  position: relative;
  display: inline-block;
  width: 36px;
  height: 20px;
  cursor: pointer;
}
.dsh-wf-toggle input {
  opacity: 0;
  width: 0;
  height: 0;
  position: absolute;
}
.dsh-wf-toggle-track {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background-color: var(--dsw-alias-border-l2);
  transition: 0.18s cubic-bezier(0.16, 1, 0.3, 1);
  border-radius: 20px;
}
.dsh-wf-toggle input:checked + .dsh-wf-toggle-track {
  background-color: var(--dsw-alias-state-business-primary);
}
.dsh-wf-toggle-thumb {
  position: absolute;
  height: 14px;
  width: 14px;
  left: 3px;
  bottom: 3px;
  background-color: var(--dsw-alias-switch-thumb, #ffffff);
  transition: 0.18s cubic-bezier(0.16, 1, 0.3, 1);
  border-radius: 50%;
  box-shadow: 0 1px 2px rgba(0,0,0,0.18);
}
.dsh-wf-toggle input:checked + .dsh-wf-toggle-track .dsh-wf-toggle-thumb {
  transform: translateX(16px);
}
.dsh-wf-footer {
  margin-top: 6px;
  padding-top: 8px;
  border-top: 0.5px solid var(--dsw-alias-border-l2);
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.dsh-wf-saved-hint {
  font-size: 11px;
  color: var(--dsw-alias-state-business-primary);
  display: flex;
  align-items: center;
  gap: 4px;
}
.dsh-wf-btn-reset {
  background: transparent;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-xs, 4px);
  padding: 3px 8px;
  font-size: 11px;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  transition: all 0.12s;
}
.dsh-wf-btn-reset:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}
`
  document.head.appendChild(style)
}

export function ensureFilesStyle(): void {
  if (typeof document === 'undefined') return
  const id = 'dsh-workspace-files-core-style-v2'
  if (document.getElementById(id)) return

  const style = document.createElement('style')
  style.id = id
  style.textContent = `
.dsh-files-root {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  box-sizing: border-box;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font-family: var(--dsw-font-family, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif);
  font-size: var(--dsh-content-font-size-secondary, 12px);
  line-height: 1.5;
  overflow: hidden;
  position: relative;
  outline: none;
}

/* ── Header ── */
.dsh-files-header {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 12px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l3);
  background: transparent;
}
.dsh-files-header-info {
  flex: 1;
  min-width: 0;
}
.dsh-files-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
}
.dsh-files-title {
  font-weight: 600;
  font-size: 13px;
  color: var(--dsw-alias-label-primary);
}
.dsh-files-stats-badge {
  font-size: 10px;
  font-weight: 500;
  color: var(--dsw-alias-label-tertiary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
  padding: 1px 7px;
  border-radius: 99px;
  white-space: nowrap;
}
.dsh-files-root-path {
  font-size: 11px;
  color: var(--dsw-alias-label-tertiary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-top: 2px;
}

/* ── Toolbar ── */
.dsh-files-toolbar {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l2);
  background: transparent;
  flex-shrink: 0;
}
.dsh-files-search-wrap {
  position: relative;
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
}
.dsh-files-search-icon {
  position: absolute;
  left: 8px;
  color: var(--dsw-alias-label-tertiary);
  pointer-events: none;
  display: flex;
}
.dsh-files-search-input {
  box-sizing: border-box;
  width: 100%;
  height: 28px;
  padding: 0 24px 0 28px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-sm, 8px);
  background: var(--dsw-alias-bg-module-platform, var(--dsw-alias-bg-layer-2));
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 11.5px;
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
}
.dsh-files-search-input::placeholder {
  color: var(--dsw-alias-label-tertiary);
}
.dsh-files-search-input:focus {
  border-color: var(--dsw-alias-state-business-primary);
  background: var(--dsw-alias-bg-base);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-state-business-primary) 18%, transparent);
}
.dsh-files-clear-btn {
  position: absolute;
  right: 6px;
  border: none;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  cursor: pointer;
  padding: 2px;
  display: flex;
  border-radius: 50%;
  transition: all 0.12s ease;
}
.dsh-files-clear-btn:hover {
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-interactive-bg-hover);
}
.dsh-files-toolbar-btns {
  display: flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
}
.dsh-files-tool-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border: none;
  border-radius: var(--dsw-radius-xs, 4px);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  transition: all 0.15s cubic-bezier(0.16, 1, 0.3, 1);
}
.dsh-files-tool-btn:hover:not(:disabled) {
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-interactive-bg-hover);
}
.dsh-files-tool-btn:active:not(:disabled) {
  transform: scale(0.94);
}
.dsh-files-tool-btn.is-active {
  color: var(--dsw-alias-state-business-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 14%, transparent);
}
.dsh-files-tool-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

/* ── Tree Body & Virtual Scroll Container ── */
.dsh-files-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-gutter: stable;
  position: relative;
}
.dsh-files-virtual-spacer {
  position: relative;
  width: 100%;
  min-height: 100%;
}
.dsh-files-virtual-window {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  padding-bottom: 40px;
}

/* ── Directory & File Rows (Full-Width Name, Floating Actions) ── */
.dsh-files-dir-row,
.dsh-files-row {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 26px;
  padding-right: 10px;
  cursor: pointer;
  user-select: none;
  position: relative;
  color: var(--dsw-alias-label-primary);
  border-radius: var(--dsw-radius-xs, 4px);
  margin: 0 4px;
  box-sizing: border-box;
  transition: background 0.1s ease;
}
.dsh-files-dir-row:hover,
.dsh-files-row:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  padding-right: 124px;
}
.dsh-files-dir-row.is-focused,
.dsh-files-row.is-focused,
.dsh-files-flat-row.is-focused {
  outline: 1px solid color-mix(in srgb, var(--dsw-alias-state-business-primary) 55%, transparent);
  outline-offset: -1px;
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 8%, transparent);
}
.dsh-files-dir-row.is-selected,
.dsh-files-row.is-selected,
.dsh-files-flat-row.is-selected {
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 13%, transparent);
}
.dsh-files-row.is-selected .dsh-files-name,
.dsh-files-flat-row.is-selected .dsh-files-flat-name {
  color: var(--dsw-alias-state-business-primary);
  font-weight: 600;
}
.dsh-files-chevron-wrap {
  width: 12px;
  height: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--dsw-alias-label-tertiary);
  transition: transform 0.18s cubic-bezier(0.16, 1, 0.3, 1);
  flex-shrink: 0;
}
.dsh-files-chevron-wrap.is-expanded {
  transform: rotate(90deg);
}
.dsh-files-folder-icon {
  display: flex;
  flex-shrink: 0;
}
.dsh-files-folder-name {
  flex: 1;
  min-width: 0;
  font-weight: 550;
  font-size: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-files-count-badge {
  font-size: 10px;
  font-weight: 600;
  padding: 0 5px;
  border-radius: 99px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
  color: var(--dsw-alias-label-tertiary);
  flex-shrink: 0;
}
.dsh-files-file-glyph {
  margin-left: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.dsh-files-name {
  flex: 1;
  min-width: 0;
  font-size: 12px;
  color: var(--dsw-alias-label-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-files-size {
  font-size: 10px;
  color: var(--dsw-alias-label-tertiary);
  flex-shrink: 0;
}

/* ── Zero-Layout-Impact Floating Hover Actions (Transparent-Theme Safe) ── */
.dsh-files-row-actions {
  position: absolute;
  right: 6px;
  top: 50%;
  transform: translateY(-50%) translateX(4px);
  display: flex;
  align-items: center;
  gap: 2px;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.14s cubic-bezier(0.16, 1, 0.3, 1), transform 0.14s cubic-bezier(0.16, 1, 0.3, 1);
  z-index: 2;
}
.dsh-files-row:hover .dsh-files-row-actions,
.dsh-files-dir-row:hover .dsh-files-row-actions,
.dsh-files-flat-row:hover .dsh-files-row-actions {
  opacity: 1;
  transform: translateY(-50%) translateX(0);
  pointer-events: auto;
}
.dsh-files-row:hover .dsh-files-size,
.dsh-files-dir-row:hover .dsh-files-count-badge,
.dsh-files-flat-row:hover .dsh-files-size,
.dsh-files-flat-row:hover .dsh-files-jump-hint {
  opacity: 0;
}
.dsh-files-action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 3px;
  height: 20px;
  padding: 0 5px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-xs, 4px);
  background: var(--dsw-alias-bg-layer-2, var(--dsw-alias-bg-module-platform));
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  transition: all 0.12s cubic-bezier(0.16, 1, 0.3, 1);
}
.dsh-files-action-btn:hover {
  color: var(--dsw-alias-label-primary);
  border-color: var(--dsw-alias-state-business-primary);
  background: var(--dsw-alias-interactive-bg-hover);
}
.dsh-files-action-btn:active {
  transform: scale(0.92);
}
.dsh-files-action-at {
  color: var(--dsw-alias-state-business-primary);
  border-color: color-mix(in srgb, var(--dsw-alias-state-business-primary) 35%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 10%, transparent);
}
.dsh-files-action-at:hover {
  color: var(--dsw-alias-label-primary-inverted, #ffffff);
  background: var(--dsw-alias-state-business-primary);
  border-color: var(--dsw-alias-state-business-primary);
}
.dsh-files-action-at-text {
  font-size: 10px;
  font-weight: 600;
}

/* ── Search Header & Flat List ── */
.dsh-files-search-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 12px;
  font-size: 11px;
  color: var(--dsw-alias-label-tertiary);
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 6%, transparent);
  border-bottom: 0.5px solid var(--dsw-alias-border-l2);
  flex-shrink: 0;
}
.dsh-files-search-count {
  font-weight: 500;
}
.dsh-files-view-toggle-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-module-platform, var(--dsw-alias-bg-layer-2));
  color: var(--dsw-alias-state-business-primary);
  cursor: pointer;
  font-size: 10.5px;
  font-weight: 500;
  padding: 2px 7px;
  border-radius: var(--dsw-radius-xs, 4px);
  transition: all 0.12s cubic-bezier(0.16, 1, 0.3, 1);
}
.dsh-files-view-toggle-btn:hover {
  background: var(--dsw-alias-state-business-primary);
  color: var(--dsw-alias-label-primary-inverted, #ffffff);
  border-color: var(--dsw-alias-state-business-primary);
}
.dsh-files-flat-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 12px;
  height: 42px;
  box-sizing: border-box;
  cursor: pointer;
  user-select: none;
  position: relative;
  transition: background 0.1s ease;
}
.dsh-files-flat-row:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  padding-right: 128px;
}
.dsh-files-flat-row.is-directory:hover {
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 8%, transparent);
  padding-right: 128px;
}
.dsh-files-flat-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.dsh-files-flat-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.dsh-files-flat-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
.dsh-files-flat-name {
  font-size: 12px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-files-flat-parent {
  font-size: 10.5px;
  color: var(--dsw-alias-label-tertiary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-files-jump-hint {
  font-size: 10px;
  color: var(--dsw-alias-state-business-primary);
  opacity: 0;
  transition: opacity 0.12s ease;
  font-weight: 500;
  white-space: nowrap;
  flex-shrink: 0;
}

/* ── Context Menu ── */
.dsh-files-ctx-backdrop {
  position: fixed;
  inset: 0;
  z-index: 9998;
}
.dsh-files-ctx-menu {
  position: fixed;
  z-index: 9999;
  min-width: 196px;
  padding: 4px;
  border-radius: var(--dsw-radius-md, 10px);
  border: 0.5px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-overlay, var(--dsw-alias-bg-layer-2, #ffffff));
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.22), 0 1px 4px rgba(0, 0, 0, 0.08);
  backdrop-filter: blur(12px);
  display: flex;
  flex-direction: column;
  gap: 1px;
  animation: dsh-files-ctx-pop 0.12s cubic-bezier(0.16, 1, 0.3, 1);
}
@keyframes dsh-files-ctx-pop {
  from { opacity: 0; transform: scale(0.96); }
  to { opacity: 1; transform: scale(1); }
}
.dsh-files-ctx-item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 6px 10px;
  border: none;
  border-radius: var(--dsw-radius-xs, 6px);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 12px;
  text-align: left;
  cursor: pointer;
  transition: background 0.1s ease;
}
.dsh-files-ctx-item:hover {
  background: var(--dsw-alias-interactive-bg-hover);
}
.dsh-files-ctx-item.is-primary {
  color: var(--dsw-alias-state-business-primary);
  font-weight: 550;
}
.dsh-files-ctx-sep {
  height: 0.5px;
  margin: 3px 6px;
  background: var(--dsw-alias-border-l2);
}

/* ── Highlight, Truncated Notice & Toast ── */
.dsh-files-highlight {
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 22%, transparent);
  color: var(--dsw-alias-state-business-primary);
  font-weight: 600;
  border-radius: 2px;
  padding: 0 1px;
}
.dsh-files-toast {
  position: absolute;
  bottom: 12px;
  left: 50%;
  transform: translateX(-50%);
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  background: var(--dsw-alias-toast-bg, var(--dsw-alias-bg-overlay));
  color: var(--dsw-alias-toast-label, var(--dsw-alias-label-primary-inverted, #ffffff));
  font-size: 11.5px;
  font-weight: 500;
  border-radius: 99px;
  box-shadow: 0 4px 16px rgba(0,0,0,0.22);
  animation: dsh-files-fade-in 0.16s cubic-bezier(0.16, 1, 0.3, 1);
  z-index: 100;
  pointer-events: none;
  white-space: nowrap;
  max-width: calc(100% - 24px);
  overflow: hidden;
  text-overflow: ellipsis;
}
@keyframes dsh-files-fade-in {
  from { opacity: 0; transform: translate(-50%, 6px); }
  to { opacity: 1; transform: translate(-50%, 0); }
}

/* ── Empty & Centered & Banners ── */
.dsh-files-centered {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 180px;
  gap: 10px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-files-spinner {
  width: 18px;
  height: 18px;
  border: 2px solid var(--dsw-alias-border-l1);
  border-top-color: var(--dsw-alias-state-business-primary);
  border-radius: 50%;
  animation: dsh-files-spin 0.8s linear infinite;
}
@keyframes dsh-files-spin {
  to { transform: rotate(360deg); }
}
.dsh-files-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 36px 16px;
  text-align: center;
  color: var(--dsw-alias-label-secondary);
}
.dsh-files-empty-icon {
  margin-bottom: 8px;
  opacity: 0.6;
}
.dsh-files-empty-title {
  font-weight: 600;
  font-size: 13px;
  margin-bottom: 4px;
}
.dsh-files-empty-detail {
  font-size: 11.5px;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-files-banner-error {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 12px;
  font-size: 11.5px;
  color: var(--dsw-alias-state-error-primary, #ef4444);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #ef4444) 10%, transparent);
  border-bottom: 0.5px solid var(--dsw-alias-border-l2);
}
.dsh-files-banner-warn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 4px 12px;
  font-size: 10.5px;
  color: var(--dsw-alias-label-secondary);
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 7%, transparent);
  border-bottom: 0.5px solid var(--dsw-alias-border-l2);
  flex-shrink: 0;
}
.dsh-files-banner-close {
  border: none;
  background: transparent;
  color: inherit;
  cursor: pointer;
}
.dsh-files-inline-prompt {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l2);
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 7%, transparent);
  flex-shrink: 0;
}
.dsh-files-inline-label {
  font-size: 11px;
  font-weight: 600;
  color: var(--dsw-alias-state-business-primary);
  white-space: nowrap;
}
.dsh-files-inline-input {
  flex: 1;
  min-width: 0;
  height: 24px;
  padding: 0 8px;
  border: 0.5px solid var(--dsw-alias-state-business-primary);
  border-radius: var(--dsw-radius-xs, 4px);
  background: var(--dsw-alias-bg-base, #ffffff);
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 11.5px;
  outline: none;
}
.dsh-files-inline-btn {
  height: 24px;
  padding: 0 8px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-xs, 4px);
  background: var(--dsw-alias-bg-module-platform, var(--dsw-alias-bg-layer-2));
  color: var(--dsw-alias-label-primary);
  font-size: 11px;
  cursor: pointer;
}
.dsh-files-inline-btn.is-primary {
  background: var(--dsw-alias-state-business-primary);
  border-color: var(--dsw-alias-state-business-primary);
  color: var(--dsw-alias-label-primary-inverted, #ffffff);
}
`
  document.head.appendChild(style)
}
