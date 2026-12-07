import { fetchDirectory, isRecord, isText } from './peopleDirectory'

type Sponsor = Readonly<{ id: string; name: string; website: string; support: string; logoPath?: string }>

function isSponsor(value: unknown): value is Sponsor {
  return isRecord(value) && isText(value.id) && isText(value.name) && isText(value.support)
    && isText(value.website) && /^https:\/\//i.test(value.website)
    && (value.logoPath === undefined || (isText(value.logoPath) && value.logoPath.startsWith('images/sponsors/')))
}

export function loadConferenceSponsors(signal: AbortSignal) {
  return fetchDirectory('conference-sponsors.json', isSponsor, signal)
}
