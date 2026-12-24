export function ensureSettingsStyle(): void {
  if (typeof document === 'undefined') return
  const id = 'dsh-workspace-files-settings-style'
  if (document.getElementById(id)) return
  const style = document.createElement('style')
  style.id = id
  style.textContent = `
.dsh-wf-card {
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-2);
  border-radius: 14px;
  list-style: none;
  transition: border-color 0.16s ease, background 0.16s ease;
  box-sizing: border-box;
  overflow: hidden;
}
.dsh-wf-card-open {
  border-color: var(--dsw-alias-border-l4);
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
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  display: flex;
  transition: background 0.14s ease;
}
.dsh-wf-header:hover {
  background: color-mix(in srgb, var(--dsw-alias-interactive-bg-hover) 55%, transparent);
}
.dsh-wf-icon-box {
  display: inline-grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 9px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 5%, var(--dsw-alias-bg-layer-3));
  color: var(--dsw-alias-label-secondary);
  flex-shrink: 0;
}
.dsh-wf-head-text {
  flex-direction: column;
  flex: 1;
  gap: 2px;
  min-width: 0;
  display: flex;
}
.dsh-wf-name {
  color: var(--dsw-alias-label-primary);
  font-family: var(--dsw-font-family);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: -0.01em;
  line-height: 1.35;
  display: flex;
  align-items: center;
  gap: 8px;
}
.dsh-wf-version {
  font-size: 11px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-3);
  color: var(--dsw-alias-label-tertiary);
}
.dsh-wf-desc {
  color: var(--dsw-alias-label-tertiary);
  font-size: 12.5px;
  line-height: 1.45;
}
.dsh-wf-chevron {
  color: var(--dsw-alias-label-tertiary);
  flex: none;
  display: inline-flex;
  transition: transform 0.18s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.dsh-wf-chevron-open {
  transform: rotate(90deg);
}
.dsh-wf-body {
  border-top: 1px solid var(--dsw-alias-border-l2);
  padding: 4px 16px 14px;
  background: var(--dsw-alias-bg-layer-1);
}
.dsh-wf-row {
  align-items: center;
  gap: 18px;
  padding: 13px 0;
  display: flex;
  justify-content: space-between;
}
.dsh-wf-row + .dsh-wf-row {
  border-top: 1px solid var(--dsw-alias-border-l2);
}
.dsh-wf-label-box {
  flex-direction: column;
  flex: 1;
  gap: 2px;
  min-width: 0;
  display: flex;
}
.dsh-wf-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--dsw-alias-label-primary);
}
.dsh-wf-hint {
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  line-height: 1.45;
}
.dsh-wf-ctrl {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}
.dsh-wf-seg {
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 9px;
  gap: 2px;
  padding: 3px;
  display: inline-flex;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 5%, var(--dsw-alias-bg-layer-2));
}
.dsh-wf-seg-btn {
  font: inherit;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 6px;
  padding: 4px 9px;
  font-size: 12px;
  font-weight: 500;
  transition: background 0.14s ease, color 0.14s ease, box-shadow 0.14s ease;
}
.dsh-wf-seg-btn:hover:not(.dsh-wf-seg-active) {
  color: var(--dsw-alias-label-primary);
}
.dsh-wf-seg-active {
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font-weight: 600;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1), 0 0 0 1px var(--dsw-alias-border-l2);
}
.dsh-wf-input {
  box-sizing: border-box;
  border: 1px solid var(--dsw-alias-border-l4);
  background: var(--dsw-alias-bg-layer-2);
  width: 60px;
  height: 32px;
  text-align: center;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-variant-numeric: tabular-nums;
  border-radius: 8px;
  padding: 0 8px;
  font-size: 12.5px;
  outline: none;
  transition: border-color 0.14s ease, background 0.14s ease;
}
.dsh-wf-input-wide {
  width: 196px;
  text-align: left;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12px;
}
.dsh-wf-input:focus {
  border-color: var(--dsw-alias-state-business-primary, #4176e6);
  background: var(--dsw-alias-bg-layer-1);
}
.dsh-wf-toggle {
  position: relative;
  display: inline-block;
  width: 34px;
  height: 19px;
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
  inset: 0;
  background-color: var(--dsw-alias-bg-layer-3);
  border: 1px solid var(--dsw-alias-border-l4);
  transition: background-color 0.18s ease, border-color 0.18s ease;
  border-radius: 999px;
}
.dsh-wf-toggle input:checked + .dsh-wf-toggle-track {
  background-color: var(--dsw-alias-state-business-primary, #4176e6);
  border-color: transparent;
}
.dsh-wf-toggle-thumb {
  position: absolute;
  height: 13px;
  width: 13px;
  left: 2px;
  bottom: 2px;
  background-color: var(--dsw-alias-switch-thumb, #ffffff);
  transition: transform 0.18s cubic-bezier(0.2, 0.8, 0.2, 1);
  border-radius: 50%;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.22);
}
.dsh-wf-toggle input:checked + .dsh-wf-toggle-track .dsh-wf-toggle-thumb {
  transform: translateX(15px);
}
.dsh-wf-footer {
  margin-top: 4px;
  padding-top: 11px;
  border-top: 1px solid var(--dsw-alias-border-l2);
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.dsh-wf-saved-hint {
  font-size: 12px;
  font-weight: 500;
  color: var(--dsw-alias-state-success-primary, #16a34a);
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.dsh-wf-btn-reset {
  height: 28px;
  background: var(--dsw-alias-bg-layer-2);
  border: 1px solid var(--dsw-alias-border-l4);
  border-radius: 7px;
  padding: 0 11px;
  font: inherit;
  font-size: 12px;
  font-weight: 500;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  transition: background 0.12s ease, color 0.12s ease;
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
  const id = 'dsh-workspace-files-core-style-v3'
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
  line-height: 1.45;
  overflow: hidden;
  position: relative;
  outline: none;
  -webkit-font-smoothing: antialiased;
}

/* ── Compact Refined Header ── */
.dsh-files-header {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 12px 7px;
  background: transparent;
}
.dsh-files-header-info {
  flex: 1;
  min-width: 0;
}
.dsh-files-title-row {
  display: flex;
  align-items: center;
  gap: 7px;
}
.dsh-files-title {
  font-weight: 600;
  font-size: 13px;
  letter-spacing: -0.01em;
  color: var(--dsw-alias-label-primary);
}
.dsh-files-stats-badge {
  font-size: 10.5px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-tertiary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent);
  padding: 1px 6px;
  border-radius: 999px;
  white-space: nowrap;
}
.dsh-files-root-path {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 10.5px;
  color: var(--dsw-alias-label-tertiary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-top: 2px;
  opacity: 0.85;
}

/* ── Minimal Search Toolbar (fixed clipped focus ring) ── */
.dsh-files-toolbar {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 4px 12px 8px;
  border-bottom: 1px solid var(--dsw-alias-border-l2);
  background: transparent;
  flex-shrink: 0;
}
.dsh-files-search-wrap {
  box-sizing: border-box;
  position: relative;
  flex: 1;
  min-width: 0;
  height: 30px;
  display: flex;
  align-items: center;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 3.5%, transparent);
  transition: border-color 0.14s ease, background 0.14s ease;
}
.dsh-files-search-wrap:focus-within {
  border-color: var(--dsw-alias-state-business-primary, #4176e6);
  background: var(--dsw-alias-bg-layer-1);
}
.dsh-files-search-icon {
  position: absolute;
  left: 9px;
  color: var(--dsw-alias-label-tertiary);
  pointer-events: none;
  display: flex;
}
.dsh-files-search-input {
  box-sizing: border-box;
  flex: 1;
  min-width: 0;
  width: 100%;
  height: 100%;
  padding: 0 4px 0 28px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 12px;
  outline: none;
  box-shadow: none;
}
.dsh-files-search-input::placeholder {
  color: var(--dsw-alias-label-tertiary);
}
.dsh-files-search-input:focus,
.dsh-files-search-input:focus-visible {
  outline: none;
  box-shadow: none;
}
.dsh-files-search-suffix {
  display: flex;
  align-items: center;
  gap: 3px;
  padding-right: 4px;
  flex-shrink: 0;
}
.dsh-files-clear-btn {
  border: 0;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  cursor: pointer;
  width: 20px;
  height: 20px;
  padding: 0;
  display: inline-grid;
  place-items: center;
  border-radius: 50%;
  transition: background 0.12s ease, color 0.12s ease;
}
.dsh-files-clear-btn:hover {
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-interactive-bg-hover);
}
.dsh-files-content-toggle {
  height: 21px;
  padding: 0 6px;
  border: 1px solid transparent;
  border-radius: 5px;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  font: inherit;
  font-size: 10.5px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.14s ease, color 0.14s ease, border-color 0.14s ease;
}
.dsh-files-content-toggle:hover:not(.is-active) {
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-interactive-bg-hover);
}
.dsh-files-content-toggle.is-active {
  color: var(--dsw-alias-state-business-primary, #4176e6);
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 13%, transparent);
  border-color: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 30%, transparent);
  font-weight: 600;
}
.dsh-files-toolbar-btns {
  display: flex;
  align-items: center;
  gap: 1px;
  flex-shrink: 0;
}
.dsh-files-tool-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  cursor: pointer;
  transition: background 0.12s ease, color 0.12s ease, transform 0.1s ease;
}
.dsh-files-tool-btn:hover:not(:disabled) {
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-interactive-bg-hover);
}
.dsh-files-tool-btn:active:not(:disabled) {
  transform: scale(0.93);
}
.dsh-files-tool-btn.is-active {
  color: var(--dsw-alias-state-business-primary, #4176e6);
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 12%, transparent);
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
  padding-top: 4px;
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
  padding-bottom: 44px;
}

/* ── IDE-Grade Indent Guides ── */
.dsh-files-indent-guide {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 1px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 9%, transparent);
  pointer-events: none;
  transition: background 0.12s ease;
}
.dsh-files-dir-row:hover .dsh-files-indent-guide,
.dsh-files-row:hover .dsh-files-indent-guide {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 16%, transparent);
}

/* ── Directory & File Rows (No Layout Jump on Hover) ── */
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
  border-radius: 6px;
  margin: 0 5px;
  box-sizing: border-box;
  transition: background 0.1s ease;
}
.dsh-files-dir-row:hover,
.dsh-files-row:hover {
  background: var(--dsw-alias-interactive-bg-hover);
}
.dsh-files-dir-row.is-focused,
.dsh-files-row.is-focused,
.dsh-files-flat-row.is-focused {
  outline: 1px solid color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 50%, transparent);
  outline-offset: -1px;
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 7%, transparent);
}
.dsh-files-dir-row.is-selected,
.dsh-files-row.is-selected,
.dsh-files-flat-row.is-selected {
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 11%, transparent);
}
.dsh-files-dir-row.is-selected::before,
.dsh-files-row.is-selected::before,
.dsh-files-flat-row.is-selected::before {
  content: "";
  position: absolute;
  left: 0;
  top: 5px;
  bottom: 5px;
  width: 2px;
  border-radius: 2px;
  background: var(--dsw-alias-state-business-primary, #4176e6);
}
.dsh-files-row.is-selected .dsh-files-name,
.dsh-files-flat-row.is-selected .dsh-files-flat-name {
  color: var(--dsw-alias-state-business-primary, #4176e6);
  font-weight: 600;
}
.dsh-files-chevron-wrap {
  width: 12px;
  height: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--dsw-alias-label-tertiary);
  transition: transform 0.16s cubic-bezier(0.2, 0.8, 0.2, 1);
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
  font-weight: 500;
  font-size: 12.5px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-files-count-badge {
  font-size: 10px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  padding: 0 5px;
  border-radius: 999px;
  color: var(--dsw-alias-label-tertiary);
  opacity: 0.72;
  flex-shrink: 0;
  transition: opacity 0.12s ease;
}
.dsh-files-file-glyph {
  margin-left: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.dsh-files-name {
  flex: 1;
  min-width: 0;
  font-size: 12.5px;
  color: var(--dsw-alias-label-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-files-size {
  font-size: 10px;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-tertiary);
  opacity: 0.72;
  flex-shrink: 0;
  transition: opacity 0.12s ease;
}

/* ── Minimal Floating Hover Action (1–2 core actions, rest in context menu) ── */
.dsh-files-row-actions {
  position: absolute;
  right: 5px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 2px;
  border-radius: 6px;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1, #ffffff) 90%, transparent);
  backdrop-filter: blur(8px);
  border: 1px solid color-mix(in srgb, var(--dsw-alias-border-l2) 85%, transparent);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.12s ease;
  z-index: 2;
}
.dsh-files-row:hover .dsh-files-row-actions,
.dsh-files-row:focus-within .dsh-files-row-actions,
.dsh-files-dir-row:hover .dsh-files-row-actions,
.dsh-files-dir-row:focus-within .dsh-files-row-actions,
.dsh-files-flat-row:hover .dsh-files-row-actions,
.dsh-files-flat-row:focus-within .dsh-files-row-actions {
  opacity: 1;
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
  width: 20px;
  height: 19px;
  padding: 0;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  transition: background 0.12s ease, color 0.12s ease;
}
.dsh-files-action-btn:hover {
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-interactive-bg-hover);
}
.dsh-files-action-at {
  color: var(--dsw-alias-state-business-primary, #4176e6);
}
.dsh-files-action-at:hover {
  color: var(--dsw-alias-label-primary-foreground, #ffffff);
  background: var(--dsw-alias-state-business-primary, #4176e6);
}
.dsh-files-action-locate {
  color: var(--dsw-alias-state-business-primary, #4176e6);
}
.dsh-files-action-locate:hover {
  color: var(--dsw-alias-label-primary-foreground, #ffffff);
  background: var(--dsw-alias-state-business-primary, #4176e6);
}
@keyframes dsh-files-locate-pulse {
  0% { background: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 28%, transparent); }
  100% { background: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 11%, transparent); }
}
.dsh-files-dir-row.is-located,
.dsh-files-row.is-located {
  animation: dsh-files-locate-pulse 1.3s ease-out;
}

/* ── Search Header & Flat List ── */
.dsh-files-search-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 5px 12px;
  font-size: 11px;
  color: var(--dsw-alias-label-tertiary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 3%, transparent);
  border-bottom: 1px solid var(--dsw-alias-border-l2);
  flex-shrink: 0;
}
.dsh-files-search-count {
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}
.dsh-files-view-toggle-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  font-size: 10.5px;
  font-weight: 500;
  padding: 2px 7px;
  border-radius: 6px;
  transition: background 0.12s ease, color 0.12s ease, border-color 0.12s ease;
}
.dsh-files-view-toggle-btn:hover {
  color: var(--dsw-alias-label-primary);
  border-color: var(--dsw-alias-border-l4);
}
.dsh-files-flat-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 5px;
  padding: 0 10px;
  border-radius: 6px;
  height: 42px;
  box-sizing: border-box;
  cursor: pointer;
  user-select: none;
  position: relative;
  transition: background 0.1s ease;
}
.dsh-files-flat-row:hover {
  background: var(--dsw-alias-interactive-bg-hover);
}
.dsh-files-flat-row.is-directory:hover {
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 7%, transparent);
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
  font-size: 12.5px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-files-flat-parent {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 10.5px;
  color: var(--dsw-alias-label-tertiary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-files-jump-hint {
  font-size: 10px;
  color: var(--dsw-alias-label-tertiary);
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
  padding: 5px;
  border-radius: 11px;
  border: 1px solid var(--dsw-alias-border-l4);
  background: var(--dsw-alias-bg-overlay, var(--dsw-alias-bg-layer-1, #ffffff));
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.2), 0 2px 6px rgba(0, 0, 0, 0.06);
  backdrop-filter: blur(14px);
  display: flex;
  flex-direction: column;
  gap: 1px;
  animation: dsh-files-ctx-pop 0.12s cubic-bezier(0.2, 0.8, 0.2, 1);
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
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 12.5px;
  text-align: left;
  cursor: pointer;
  transition: background 0.1s ease;
}
.dsh-files-ctx-item:hover {
  background: var(--dsw-alias-interactive-bg-hover);
}
.dsh-files-ctx-item.is-primary {
  color: var(--dsw-alias-state-business-primary, #4176e6);
  font-weight: 550;
}
.dsh-files-ctx-sep {
  height: 1px;
  margin: 4px 6px;
  background: var(--dsw-alias-border-l2);
}

/* ── Highlight & Toast ── */
.dsh-files-highlight {
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 18%, transparent);
  color: var(--dsw-alias-state-business-primary, #4176e6);
  font-weight: 600;
  border-radius: 3px;
  padding: 0 1px;
}
.dsh-files-toast {
  position: absolute;
  bottom: 14px;
  left: 50%;
  transform: translateX(-50%);
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 13px;
  background: var(--dsw-alias-toast-bg, var(--dsw-alias-bg-overlay, #18181b));
  color: var(--dsw-alias-toast-label, #ffffff);
  font-size: 11.5px;
  font-weight: 500;
  border-radius: 999px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.22);
  animation: dsh-files-fade-in 0.16s cubic-bezier(0.2, 0.8, 0.2, 1);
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

/* ── Empty, Loading & Banners ── */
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
  width: 17px;
  height: 17px;
  border: 2px solid var(--dsw-alias-border-l2);
  border-top-color: var(--dsw-alias-state-business-primary, #4176e6);
  border-radius: 50%;
  animation: dsh-files-spin 0.75s linear infinite;
}
@keyframes dsh-files-spin {
  to { transform: rotate(360deg); }
}
.dsh-files-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 16px;
  text-align: center;
  color: var(--dsw-alias-label-secondary);
}
.dsh-files-empty-icon {
  margin-bottom: 8px;
  opacity: 0.55;
}
.dsh-files-empty-title {
  font-weight: 600;
  font-size: 13px;
  margin-bottom: 4px;
}
.dsh-files-empty-detail {
  font-size: 12px;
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
  border-bottom: 1px solid var(--dsw-alias-border-l2);
}
.dsh-files-banner-warn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 5px 12px;
  font-size: 11px;
  color: var(--dsw-alias-label-secondary);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 8%, transparent);
  border-bottom: 1px solid var(--dsw-alias-border-l2);
  flex-shrink: 0;
}
.dsh-files-banner-close {
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
}
.dsh-files-inline-prompt {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 10px;
  border-bottom: 1px solid var(--dsw-alias-border-l2);
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 6%, transparent);
  flex-shrink: 0;
}
.dsh-files-inline-label {
  font-size: 11px;
  font-weight: 600;
  color: var(--dsw-alias-state-business-primary, #4176e6);
  white-space: nowrap;
}
.dsh-files-inline-input {
  flex: 1;
  min-width: 0;
  height: 26px;
  padding: 0 8px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 55%, var(--dsw-alias-border-l4));
  border-radius: 7px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12px;
  outline: none;
}
.dsh-files-inline-btn {
  height: 26px;
  padding: 0 9px;
  border: 1px solid var(--dsw-alias-border-l4);
  border-radius: 7px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  font-size: 11.5px;
  font-weight: 500;
  cursor: pointer;
}
.dsh-files-inline-btn.is-primary {
  background: var(--dsw-alias-button-primary-fill, var(--dsw-alias-state-business-primary, #4176e6));
  border-color: transparent;
  color: var(--dsw-alias-label-primary-foreground, #ffffff);
}

/* ── Content Search Results Section ── */
.dsh-files-content-section {
  border-top: 1px solid var(--dsw-alias-border-l2);
  padding-bottom: 24px;
}
.dsh-files-content-head {
  padding: 6px 12px;
  font-size: 11px;
  font-weight: 500;
  color: var(--dsw-alias-label-tertiary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 3%, transparent);
  border-bottom: 1px solid var(--dsw-alias-border-l2);
}
.dsh-files-content-loading {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.dsh-files-mini-spinner {
  width: 11px;
  height: 11px;
  border: 1.5px solid var(--dsw-alias-border-l2);
  border-top-color: var(--dsw-alias-state-business-primary, #4176e6);
  border-radius: 50%;
  animation: dsh-files-spin 0.7s linear infinite;
}
.dsh-files-line-badge {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 10px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-state-business-primary, #4176e6);
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 11%, transparent);
  padding: 0 5px;
  border-radius: 4px;
  flex-shrink: 0;
}
.dsh-files-content-preview {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 10.5px;
  color: var(--dsw-alias-label-tertiary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ── Document Preview Floating Find Bar (Ctrl+F) ── */
::highlight(dsh-doc-find) {
  background-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 32%, transparent);
  color: inherit;
}
::highlight(dsh-doc-find-active) {
  background-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 78%, transparent);
  color: var(--dsw-alias-label-primary, #111827);
}
.dsh-doc-find-bar {
  position: fixed;
  z-index: 9500;
  display: none;
  flex-wrap: wrap;
  align-items: center;
  gap: 3px;
  padding: 4px 6px;
  border-radius: 9px;
  border: 1px solid var(--dsw-alias-border-l4);
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 92%, transparent);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 8px 24px color-mix(in srgb, #000000 14%, transparent);
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
}
.dsh-doc-find-bar.is-open {
  display: flex;
}
.dsh-doc-find-input {
  width: 168px;
  max-width: 52vw;
  height: 24px;
  padding: 0 6px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  font-size: 12px;
  line-height: 24px;
  outline: none;
}
.dsh-doc-find-input:focus {
  border-color: var(--dsw-alias-state-business-primary, #4176e6);
}
.dsh-doc-find-count {
  min-width: 36px;
  padding: 0 4px;
  text-align: center;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-tertiary);
  user-select: none;
}
.dsh-doc-find-count.is-empty {
  color: var(--dsw-alias-state-error-primary, #ef4444);
}
.dsh-doc-find-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  height: 22px;
  padding: 0 4px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  transition: background 0.12s ease, color 0.12s ease;
}
.dsh-doc-find-btn:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
  color: var(--dsw-alias-label-primary);
}
.dsh-doc-find-case {
  font-size: 11px;
  font-weight: 600;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}
.dsh-doc-find-case.is-active {
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 15%, transparent);
  color: var(--dsw-alias-state-business-primary, #4176e6);
}
.dsh-doc-find-hint {
  flex-basis: 100%;
  padding: 1px 4px 0;
  font-size: 10.5px;
  color: var(--dsw-alias-label-tertiary);
}

/* ── Toolbar Overflow Menu (⋯) ── */
.dsh-files-more-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
}
.dsh-files-more-menu {
  position: absolute;
  top: calc(100% + 5px);
  right: 0;
  min-width: 176px;
  z-index: 9400;
}
.dsh-files-more-menu .dsh-files-ctx-item {
  white-space: nowrap;
}
.dsh-files-more-menu .dsh-files-ctx-item:disabled {
  opacity: 0.4;
  cursor: default;
}
.dsh-files-more-menu .dsh-files-ctx-item:disabled:hover {
  background: transparent;
}
.dsh-files-ctx-check {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  color: var(--dsw-alias-state-business-primary, #4176e6);
}
`
  document.head.appendChild(style)
}
