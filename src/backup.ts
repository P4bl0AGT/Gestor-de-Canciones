export type UUID = string

export type SectionLine = {
  kind: 'chords' | 'lyrics' | 'mixed'
  chords?: string
  lyrics?: string
}

export type Section = { id: UUID; name: string; lines: SectionLine[] }

export type Song = {
  id: UUID
  title: string
  artist?: string
  key: string
  preferSharps: boolean
  sections: Section[]
}

export type SetlistItem = { songId: UUID; transpose: number }
export type Setlist = { id: UUID; name: string; items: SetlistItem[] }
export type Settings = { theme: 'light' | 'dark' | 'system'; preferSharpsGlobal: boolean }
type Backup = { songs?: Song[]; setlists?: Setlist[]; settings?: Settings }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isOptionalText(value: unknown): boolean {
  return value === undefined || typeof value === 'string'
}

function hasId(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function isSectionLine(value: unknown): value is SectionLine {
  return isRecord(value)
    && (value.kind === 'chords' || value.kind === 'lyrics' || value.kind === 'mixed')
    && isOptionalText(value.chords)
    && isOptionalText(value.lyrics)
}

function isSection(value: unknown): value is Section {
  return isRecord(value) && hasId(value.id) && typeof value.name === 'string'
    && Array.isArray(value.lines) && value.lines.every(isSectionLine)
}

function hasDistinctIds<T extends { id: UUID }>(values: T[]): boolean {
  return new Set(values.map(value => value.id)).size === values.length
}

function isSong(value: unknown): value is Song {
  return isRecord(value) && hasId(value.id) && typeof value.title === 'string'
    && isOptionalText(value.artist) && typeof value.key === 'string'
    && typeof value.preferSharps === 'boolean'
    && Array.isArray(value.sections) && value.sections.every(isSection)
    && hasDistinctIds(value.sections)
}

function isSetlistItem(value: unknown): value is SetlistItem {
  return isRecord(value) && hasId(value.songId)
    && typeof value.transpose === 'number' && Number.isSafeInteger(value.transpose)
}

function isSetlist(value: unknown): value is Setlist {
  return isRecord(value) && hasId(value.id) && typeof value.name === 'string'
    && Array.isArray(value.items) && value.items.every(isSetlistItem)
}

function isSettings(value: unknown): value is Settings {
  return isRecord(value)
    && (value.theme === 'light' || value.theme === 'dark' || value.theme === 'system')
    && typeof value.preferSharpsGlobal === 'boolean'
}

export function isBackup(value: unknown): value is Backup {
  if (!isRecord(value)) return false

  const { songs, setlists, settings } = value
  return (songs !== undefined || setlists !== undefined || settings !== undefined)
    && (songs === undefined || (Array.isArray(songs) && songs.every(isSong) && hasDistinctIds(songs)))
    && (setlists === undefined || (Array.isArray(setlists) && setlists.every(isSetlist) && hasDistinctIds(setlists)))
    && (settings === undefined || isSettings(settings))
}

export function replaceSong(current: Song, data: unknown): Song | null {
  if (!isRecord(data) || !['title', 'artist', 'key', 'preferSharps', 'sections'].some(key => key in data)) {
    return null
  }
  const candidate = { ...current, ...data, id: current.id }
  return isSong(candidate) ? candidate : null
}

export function replaceSetlist(current: Setlist, data: unknown): Setlist | null {
  if (!isRecord(data) || !('name' in data || 'items' in data)) return null
  const candidate = { ...current, ...data, id: current.id }
  return isSetlist(candidate) ? candidate : null
}

export function downloadJSON(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 0)
}

export function pickJSONFile(): Promise<unknown> {
  return new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json,application/json'
    input.addEventListener('cancel', () => resolve(undefined), { once: true })
    input.addEventListener('change', async () => {
      const file = input.files?.[0]
      if (!file) {
        resolve(undefined)
        return
      }

      try {
        resolve(JSON.parse(await file.text()))
      } catch {
        window.alert('No se pudo leer el archivo JSON.')
        resolve(undefined)
      }
    }, { once: true })
    input.click()
  })
}
