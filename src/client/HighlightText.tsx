import React from 'react'
import type { JSX } from 'react'

export function HighlightText({
  text,
  query,
  ranges,
}: {
  text: string
  query?: string
  ranges?: ReadonlyArray<readonly [number, number]>
}): JSX.Element {
  if (ranges && ranges.length > 0) {
    const parts: React.ReactNode[] = []
    let cursor = 0
    for (let i = 0; i < ranges.length; i++) {
      const [start, end] = ranges[i]
      if (start > cursor) {
        parts.push(text.slice(cursor, start))
      }
      parts.push(
        <mark key={i} className="dsh-files-highlight">
          {text.slice(start, end)}
        </mark>,
      )
      cursor = end
    }
    if (cursor < text.length) {
      parts.push(text.slice(cursor))
    }
    return <span>{parts}</span>
  }

  if (!query) return <span>{text}</span>

  const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  if (tokens.length === 0) return <span>{text}</span>

  const lower = text.toLowerCase()
  const found: Array<[number, number]> = []
  for (const tok of tokens) {
    const idx = lower.indexOf(tok)
    if (idx !== -1) found.push([idx, idx + tok.length])
  }
  if (found.length === 0) return <span>{text}</span>

  found.sort((a, b) => a[0] - b[0])
  const merged: Array<[number, number]> = []
  for (const r of found) {
    const prev = merged[merged.length - 1]
    if (prev && r[0] <= prev[1]) {
      prev[1] = Math.max(prev[1], r[1])
    } else {
      merged.push([r[0], r[1]])
    }
  }

  return <HighlightText text={text} ranges={merged} />
}
