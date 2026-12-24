export interface FileItem {
  name: string
  path: string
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

export interface WorkspaceFilesConfig {
  maxDepth: number
  showHidden: boolean
  compactFolders: boolean
  customIgnored: string[]
}

export interface VisibleFlatRow {
  readonly id: string
  readonly name: string
  readonly displayName: string
  readonly path: string
  readonly parentPath: string
  readonly isDirectory: boolean
  readonly depth: number
  readonly isExpanded: boolean
  readonly hasChildren: boolean
  readonly childCount: number
  readonly size?: number
  readonly item: FileItem
}

export interface FlatSearchHit {
  readonly item: FileItem
  readonly parentDir: string
  readonly score: number
  readonly nameMatches: ReadonlyArray<readonly [number, number]>
}

export interface ContextMenuState {
  x: number
  y: number
  item: FileItem
}

export interface InlinePromptState {
  mode: 'createFile' | 'createDir' | 'rename'
  targetPath: string
  initialValue: string
}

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
