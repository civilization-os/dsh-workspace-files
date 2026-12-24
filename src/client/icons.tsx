import type { JSX } from 'react'

export function IconFolder({ size = 15, open = false }: { size?: number; open?: boolean }): JSX.Element {
  if (open) {
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, color: 'var(--dsw-alias-brand-primary, #4b70e2)' }}>
        <path d="M1.5 3.5A1.5 1.5 0 013 2h3l1.5 2H13a1.5 1.5 0 011.5 1.5v1H2.5l-1 7.5A1.5 1.5 0 003 15h10.5a1.5 1.5 0 001.5-1.5L14 6.5H2.5" fill="currentColor" fillOpacity="0.18" />
      </svg>
    )
  }
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, color: 'var(--dsw-alias-brand-primary, #4b70e2)' }}>
      <path d="M1.75 1A1.75 1.75 0 000 2.75v10.5C0 14.216.784 15 1.75 15h12.5A1.75 1.75 0 0016 13.25v-8.5A1.75 1.75 0 0014.25 3H7.5a.25.25 0 01-.2-.1l-.9-1.2C6.07 1.26 5.55 1 5 1H1.75z" />
    </svg>
  )
}

export function IconSearch({ size = 13 }: { size?: number }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="7" cy="7" r="5" />
      <line x1="11" y1="11" x2="14.5" y2="14.5" />
    </svg>
  )
}

export function IconAt({ size = 13 }: { size?: number }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}>
      <path fillRule="evenodd" d="M8 1a7 7 0 106.914 8.093.75.75 0 00-1.488-.186A5.5 5.5 0 1113.5 8c0 .64-.207 1.2-.6 1.597-.39.395-.94.653-1.65.653-.61 0-1.156-.25-1.5-.67-.344.42-.89.67-1.5.67A2.25 2.25 0 016 8a2.25 2.25 0 012.25-2.25c.61 0 1.156.25 1.5.67.344-.42.89-.67 1.5-.67.71 0 1.26.258 1.65.653.393.397.6 1.057.6 1.847A7.001 7.001 0 018 1zm0 5.75A1.25 1.25 0 108 9.25 1.25 1.25 0 008 6.75z" />
    </svg>
  )
}

export function IconCopy({ size = 13 }: { size?: number }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}>
      <path d="M0 6.75C0 5.784.784 5 1.75 5h1.5a.75.75 0 010 1.5h-1.5a.25.25 0 00-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 00.25-.25v-1.5a.75.75 0 011.5 0v1.5A1.75 1.75 0 019.25 16h-7.5A1.75 1.75 0 010 14.25v-7.5z" />
      <path d="M5 1.75C5 .784 5.784 0 6.75 0h7.5C15.216 0 16 .784 16 1.75v7.5A1.75 1.75 0 0114.25 11h-7.5A1.75 1.75 0 015 9.25v-7.5zm1.75-.25a.25.25 0 00-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 00.25-.25v-7.5a.25.25 0 00-.25-.25h-7.5z" />
    </svg>
  )
}

export function IconExpandAll({ size = 13 }: { size?: number }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="4 2 8 6 12 2" />
      <polyline points="4 8 8 12 12 8" />
    </svg>
  )
}

export function IconCollapseAll({ size = 13 }: { size?: number }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="4 6 8 2 12 6" />
      <polyline points="4 12 8 8 12 12" />
    </svg>
  )
}

export function IconRefresh({ size = 13 }: { size?: number }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}>
      <path d="M13.5 8a5.5 5.5 0 11-1.6-3.9L13.5 5.7" />
      <polyline points="13.5 2.5 13.5 5.7 10.3 5.7" />
    </svg>
  )
}

export function IconClose({ size = 12 }: { size?: number }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}>
      <path d="M3.72 3.72a.75.75 0 011.06 0L8 6.94l3.22-3.22a.75.75 0 111.06 1.06L9.06 8l3.22 3.22a.75.75 0 11-1.06 1.06L8 9.06l-3.22 3.22a.75.75 0 01-1.06-1.06L6.94 8 3.72 4.78a.75.75 0 010-1.06z" />
    </svg>
  )
}

export function IconCheck({ size = 12 }: { size?: number }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}>
      <path fillRule="evenodd" d="M13.78 4.22a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 01-1.06 0L2.22 9.28a.75.75 0 011.06-1.06L6 10.94l6.72-6.72a.75.75 0 011.06 0z" />
    </svg>
  )
}

export function FileGlyphIcon({ filename, size = 14 }: { filename: string; size?: number }): JSX.Element {
  const ext = filename.split('.').pop()?.toLowerCase() || ''

  // Color tokens
  let color = 'var(--dsw-alias-label-tertiary, #8c9ba5)'
  let badge = ''

  if (ext === 'ts' || ext === 'tsx') {
    color = '#3178c6'
    badge = ext === 'tsx' ? 'TSX' : 'TS'
  } else if (ext === 'js' || ext === 'jsx' || ext === 'mjs' || ext === 'cjs') {
    color = '#f7df1e'
    badge = 'JS'
  } else if (ext === 'json') {
    color = '#cbcb41'
    badge = '{}'
  } else if (ext === 'md' || ext === 'markdown') {
    color = '#42a5f5'
    badge = 'M↓'
  } else if (ext === 'drawio' || ext === 'dio') {
    color = '#f08705'
    badge = 'D'
  } else if (ext === 'css' || ext === 'scss' || ext === 'less') {
    color = '#42a5f5'
    badge = '#'
  } else if (ext === 'html' || ext === 'htm') {
    color = '#e44d26'
    badge = '<>'
  } else if (ext === 'py') {
    color = '#3776ab'
    badge = 'PY'
  } else if (ext === 'png' || ext === 'jpg' || ext === 'jpeg' || ext === 'svg' || ext === 'gif' || ext === 'webp') {
    color = '#26a69a'
    badge = 'IMG'
  } else if (ext === 'yml' || ext === 'yaml') {
    color = '#cb171e'
    badge = 'Y'
  } else if (ext === 'rs') {
    color = '#dea584'
    badge = 'RS'
  } else if (ext === 'go') {
    color = '#00add8'
    badge = 'GO'
  } else if (ext === 'vue') {
    color = '#41b883'
    badge = 'V'
  } else if (ext === 'svelte') {
    color = '#ff3e00'
    badge = 'S'
  } else if (ext === 'toml') {
    color = '#9c4121'
    badge = 'T'
  } else if (ext === 'sql') {
    color = '#e38c00'
    badge = 'SQL'
  } else if (ext === 'sh' || ext === 'bash' || ext === 'zsh' || ext === 'ps1' || ext === 'bat' || ext === 'cmd') {
    color = '#4eaa25'
    badge = '>_'
  } else if (ext === 'lock') {
    color = 'var(--dsw-alias-label-tertiary, #8c9ba5)'
    badge = '🔒'
  }

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        fontSize: 9,
        fontWeight: 700,
        fontFamily: 'monospace',
        color,
        flexShrink: 0,
      }}
      title={filename}
    >
      {badge || '•'}
    </span>
  )
}

export function IconList({ size = 13 }: { size?: number }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor">
      <path fillRule="evenodd" d="M2.5 12a.5.5 0 01.5-.5h10a.5.5 0 010 1H3a.5.5 0 01-.5-.5zm0-4a.5.5 0 01.5-.5h10a.5.5 0 010 1H3a.5.5 0 01-.5-.5zm0-4a.5.5 0 01.5-.5h10a.5.5 0 010 1H3a.5.5 0 01-.5-.5z" />
    </svg>
  )
}

export function IconTree({ size = 13 }: { size?: number }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3h4v4H2zM10 9h4v4h-4zM4 7v6h6" />
    </svg>
  )
}

export function IconChevronRight({ size = 11, className, style }: { size?: number; className?: string; style?: React.CSSProperties }): JSX.Element {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      className={className}
      style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, ...style }}
    >
      <path fillRule="evenodd" d="M6.22 3.22a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.751.751 0 0 1-1.042-.018.751.751 0 0 1-.018-1.042L9.94 8 6.22 4.28a.75.75 0 0 1 0-1.06z" />
    </svg>
  )
}

export function IconChevronDown({ size = 14 }: { size?: number }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}>
      <polyline points="4 6 8 10 12 6" />
    </svg>
  )
}

export function IconExplorer({ size = 12 }: { size?: number }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}>
      <path d="M1.75 2A1.75 1.75 0 000 3.75v8.5C0 13.216.784 14 1.75 14h12.5A1.75 1.75 0 0016 12.25v-6.5A1.75 1.75 0 0014.25 4H7.5a.25.25 0 01-.2-.1l-.9-1.2C6.07 2.26 5.55 2 5 2H1.75zM1.5 5.5h13v6.75a.25.25 0 01-.25.25H1.75a.25.25 0 01-.25-.25V5.5z" />
    </svg>
  )
}

export function IconExternalApp({ size = 12 }: { size?: number }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}>
      <path d="M12.5 9.5v3.25a1.25 1.25 0 01-1.25 1.25H3.25A1.25 1.25 0 012 12.75V4.75A1.25 1.25 0 013.25 3.5H6.5" />
      <polyline points="10 2 14 2 14 6" />
      <line x1="6.5" y1="9.5" x2="13.5" y2="2.5" />
    </svg>
  )
}

export function IconTarget({ size = 13 }: { size?: number }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}>
      <circle cx="8" cy="8" r="5" />
      <circle cx="8" cy="8" r="1.5" fill="currentColor" />
      <line x1="8" y1="1.5" x2="8" y2="3" />
      <line x1="8" y1="13" x2="8" y2="14.5" />
      <line x1="1.5" y1="8" x2="3" y2="8" />
      <line x1="13" y1="8" x2="14.5" y2="8" />
    </svg>
  )
}

export function IconNewFile({ size = 13 }: { size?: number }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}>
      <path d="M9.5 1.5H4a1.5 1.5 0 00-1.5 1.5v10A1.5 1.5 0 004 14.5h8a1.5 1.5 0 001.5-1.5V5.5L9.5 1.5z" />
      <polyline points="9.5 1.5 9.5 5.5 13.5 5.5" />
      <line x1="8" y1="8" x2="8" y2="12" />
      <line x1="6" y1="10" x2="10" y2="10" />
    </svg>
  )
}

export function IconNewFolder({ size = 13 }: { size?: number }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}>
      <path d="M1.5 3.5A1.5 1.5 0 013 2h3l1.5 2H13a1.5 1.5 0 011.5 1.5v7A1.5 1.5 0 0113 14H3a1.5 1.5 0 01-1.5-1.5v-9z" />
      <line x1="8" y1="6.8" x2="8" y2="10.8" />
      <line x1="6" y1="8.8" x2="10" y2="8.8" />
    </svg>
  )
}

export function IconEdit({ size = 13 }: { size?: number }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}>
      <path d="M11.5 2.5a1.5 1.5 0 012.12 2.12L5.5 12.74l-3 .76.76-3L11.5 2.5z" />
    </svg>
  )
}

export function IconEye({ size = 13 }: { size?: number }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}>
      <path d="M1.5 8s2.4-4.5 6.5-4.5S14.5 8 14.5 8s-2.4 4.5-6.5 4.5S1.5 8 1.5 8z" />
      <circle cx="8" cy="8" r="2" />
    </svg>
  )
}

export function IconEyeOff({ size = 13 }: { size?: number }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}>
      <path d="M6.4 3.7A6.7 6.7 0 018 3.5c4.1 0 6.5 4.5 6.5 4.5a11.3 11.3 0 01-2.1 2.7" />
      <path d="M9.6 12.3A6.7 6.7 0 018 12.5C3.9 12.5 1.5 8 1.5 8a11.3 11.3 0 012.6-3.1" />
      <line x1="2.2" y1="2.2" x2="13.8" y2="13.8" />
    </svg>
  )
}

export function IconMore({ size = 14 }: { size?: number }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}>
      <circle cx="3.2" cy="8" r="1.25" />
      <circle cx="8" cy="8" r="1.25" />
      <circle cx="12.8" cy="8" r="1.25" />
    </svg>
  )
}


