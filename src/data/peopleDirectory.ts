export type Profile = Readonly<{ label: string; url: string }>

export function preferredAcademicProfile(profiles: readonly Profile[] = []) {
  return profiles.find(profile => profile.label === 'Scopus')
    ?? profiles.find(profile => profile.label === 'Google Scholar')
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export function isText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

export function isProfile(value: unknown): value is Profile {
  return isRecord(value) && isText(value.label) && isText(value.url) && /^https:\/\//i.test(value.url)
}

export async function fetchDirectory<T>(
  filename: string,
  isEntry: (value: unknown) => value is T,
  signal: AbortSignal,
): Promise<readonly T[]> {
  const response = await fetch(`${import.meta.env.BASE_URL}data/${filename}`, { signal, cache: 'no-cache' })
  if (!response.ok) throw new Error(`Could not load ${filename}.`)
  const entries: unknown = await response.json()
  if (!Array.isArray(entries) || !entries.every(isEntry)) {
    throw new Error(`Invalid directory data in ${filename}.`)
  }

  return entries
}
