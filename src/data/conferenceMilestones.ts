import { conferenceDates as dates, formatConferenceDate } from './conferenceDates'

type Milestone = { title: string; iso: string; end?: string; note: string; highlighted?: boolean }

export const milestones: Milestone[] = [
  { title: 'Submission Opens', iso: dates.submissionsOpen, note: 'Portal live for submissions', highlighted: true },
  { title: 'Submission Deadline', iso: dates.submissionDeadline, note: 'Strict deadline for full papers' },
  { title: 'Initial Screening', iso: dates.screeningStart, end: dates.screeningEnd, note: 'Papers checked and reviewers assigned', highlighted: true },
  { title: 'Peer Review', iso: dates.peerReviewStart, end: dates.peerReviewEnd, note: 'Independent expert evaluation' },
  { title: 'Acceptance Notification', iso: dates.decisionNotification, note: 'Peer review outcomes sent', highlighted: true },
  { title: 'Revised Paper Due', iso: dates.revisedPaperDeadline, note: 'Independent expert evaluation' },
  { title: 'Final acceptance', iso: dates.finalAcceptance, note: 'Final decisions confirmed' },
  { title: 'Camera Ready & Reg.', iso: dates.authorRegistrationDeadline, note: 'First revision and payment', highlighted: true },
  { title: 'Final announcement', iso: dates.programAnnouncement, note: 'Full conference schedule published' },
  { title: 'Conference Day', iso: dates.conferenceDay, end: dates.conferenceEndDay, note: 'Inaugurations and sessions', highlighted: true },
]

export function milestoneDate(start: string, end?: string) {
  const first = formatConferenceDate(start, 'short')
  if (!end) return first
  const last = formatConferenceDate(end, 'short')
  if (start.slice(0, 7) === end.slice(0, 7)) return first.split(' ')[0] + '–' + last
  return (start.slice(0, 4) === end.slice(0, 4) ? first.slice(0, -5) : first) + ' – ' + last
}
