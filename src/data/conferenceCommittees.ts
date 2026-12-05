type Profile = Readonly<{ label: string; url: string }>

export type CommitteeMember = Readonly<{
  name: string
  affiliation: string
  role?: string
  country?: string
  qualification?: string
  researchArea?: string
  biography?: string
  imageUrl?: string
  profiles?: readonly Profile[]
}>

type CommitteeGroup = Readonly<{
  id: string
  title?: string
  members: readonly CommitteeMember[]
}>

export type Committee = Readonly<{
  id: string
  title: string
  description?: string
  layout?: 'featured' | 'grid'
  groups: readonly CommitteeGroup[]
}>

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function isProfile(value: unknown): value is Profile {
  return isRecord(value) && isText(value.label) && isText(value.url) && /^https:\/\//i.test(value.url)
}

function isMember(value: unknown): value is CommitteeMember {
  if (!isRecord(value) || !isText(value.name) || !isText(value.affiliation)) return false

  const details = ['role', 'country', 'qualification', 'researchArea', 'biography', 'imageUrl']
  return details.every(key => value[key] === undefined || isText(value[key]))
    && (value.profiles === undefined || (Array.isArray(value.profiles) && value.profiles.every(isProfile)))
}

function isGroup(value: unknown): value is CommitteeGroup {
  return isRecord(value) && isText(value.id) && (value.title === undefined || isText(value.title))
    && Array.isArray(value.members) && value.members.every(isMember)
}

function isCommittee(value: unknown): value is Committee {
  return isRecord(value) && isText(value.id) && isText(value.title)
    && (value.description === undefined || isText(value.description))
    && (value.layout === undefined || value.layout === 'featured' || value.layout === 'grid')
    && Array.isArray(value.groups) && value.groups.every(isGroup)
}

export async function loadConferenceCommittees(signal: AbortSignal): Promise<readonly Committee[]> {
  const response = await fetch(`${import.meta.env.BASE_URL}data/conference-committees.json`, { signal })
  if (!response.ok) throw new Error('Could not load the committee directory.')

  const directory: unknown = await response.json()
  if (!Array.isArray(directory) || !directory.every(isCommittee)) {
    throw new Error('Invalid committee directory.')
  }
  return directory
}
