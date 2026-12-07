import { fetchDirectory, isProfile, isRecord, isText, type Profile } from './peopleDirectory'

export type CommitteeMember = Readonly<{
  name: string
  affiliation?: string
  role?: string
  country?: string
  qualification?: string
  researchArea?: string
  track?: string
  biography?: string
  fullBiography?: string
  imageUrl?: string
  profiles?: readonly Profile[]
}>

type CommitteeGroup = Readonly<{
  id: string
  title?: string
  description?: string
  members: readonly CommitteeMember[]
}>

export type Committee = Readonly<{
  id: string
  title: string
  description?: string
  layout?: 'featured' | 'grid' | 'list'
  groups: readonly CommitteeGroup[]
}>

function isMember(value: unknown): value is CommitteeMember {
  if (!isRecord(value) || !isText(value.name)) return false

  const details = ['affiliation', 'role', 'country', 'qualification', 'researchArea', 'track', 'biography', 'fullBiography', 'imageUrl']
  return details.every(key => value[key] === undefined || isText(value[key]))
    && (value.profiles === undefined || (Array.isArray(value.profiles) && value.profiles.every(isProfile)))
}

function isGroup(value: unknown): value is CommitteeGroup {
  return isRecord(value) && isText(value.id) && (value.title === undefined || isText(value.title))
    && (value.description === undefined || isText(value.description))
    && Array.isArray(value.members) && value.members.every(isMember)
}

function isCommittee(value: unknown): value is Committee {
  return isRecord(value) && isText(value.id) && isText(value.title)
    && (value.description === undefined || isText(value.description))
    && (value.layout === undefined || value.layout === 'featured' || value.layout === 'grid' || value.layout === 'list')
    && Array.isArray(value.groups) && value.groups.every(isGroup)
}

export function loadConferenceCommittees(signal: AbortSignal) {
  return fetchDirectory('conference-committees.json', isCommittee, signal)
}
