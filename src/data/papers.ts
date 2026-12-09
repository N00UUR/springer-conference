import { requestApi } from './api'
import { isRecord, isText } from './peopleDirectory'

export type PaperInput = {
  cmt_paper_id: string
  paper_title: string
  scientific_track_name?: string | null
}

export type Paper = PaperInput & {
  paper_id: number
  acceptance_status: string
}

function isPaper(value: unknown): value is Paper {
  return isRecord(value) && typeof value.paper_id === 'number' && Number.isSafeInteger(value.paper_id)
    && value.paper_id > 0 && isText(value.paper_title) && isText(value.cmt_paper_id)
    && isText(value.acceptance_status)
    && (value.scientific_track_name == null || typeof value.scientific_track_name === 'string')
}

export async function loadPapers(token: string, signal: AbortSignal): Promise<readonly Paper[]> {
  const { papers } = await requestApi('/api/papers', { signal }, token)
  if (!Array.isArray(papers) || !papers.every(isPaper)) throw new Error('Unexpected paper list.')
  return papers
}

export async function loadPaper(id: number, token: string, signal: AbortSignal): Promise<Paper> {
  const { paper } = await requestApi(`/api/papers/${id}`, { signal }, token)
  if (!isPaper(paper) || paper.paper_id !== id) throw new Error('Unexpected paper details.')
  return paper
}

export async function registerPaper(data: PaperInput, token: string, signal: AbortSignal) {
  await requestApi('/api/papers', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), signal,
  }, token)
}
