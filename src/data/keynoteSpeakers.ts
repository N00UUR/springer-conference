import { fetchDirectory, isProfile, isRecord, isText, type Profile } from './peopleDirectory'

export type KeynoteSpeaker = Readonly<{
  id: string
  name: string
  role: string
  affiliation: string
  talkTitle: string
  imageUrl?: string
  bio: readonly string[]
  profiles: readonly Profile[]
}>

function isSpeaker(value: unknown): value is KeynoteSpeaker {
  return isRecord(value)
    && isText(value.id) && isText(value.name) && isText(value.role) && isText(value.affiliation)
    && isText(value.talkTitle)
    && (value.imageUrl === undefined || isText(value.imageUrl))
    && Array.isArray(value.bio) && value.bio.every(isText)
    && Array.isArray(value.profiles) && value.profiles.every(isProfile)
}

export function loadKeynoteSpeakers(signal: AbortSignal) {
  return fetchDirectory('keynote-speakers.json', isSpeaker, signal)
}
