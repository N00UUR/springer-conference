export const conferenceDates = {
  submissionsOpen: '2027-01-15',
  submissionDeadline: '2027-02-11',
  screeningStart: '2027-02-01',
  screeningEnd: '2027-02-03',
  peerReviewStart: '2027-02-04',
  peerReviewEnd: '2027-03-09',
  revisedPaperDeadline: '2027-03-20',
  finalAcceptance: '2027-03-25',
  decisionNotification: '2027-03-15',
  authorRegistrationDeadline: '2027-03-29',
  programAnnouncement: '2027-05-10',
  conferenceDay: '2027-05-24',
  conferenceEndDay: '2027-05-25',
} as const

export function formatConferenceDate(isoDate: string, month: 'short' | 'long' = 'long') {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month,
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(isoDate + 'T00:00:00Z'))
}

export const conferenceDateRange = conferenceDates.conferenceDay.slice(0, 7) === conferenceDates.conferenceEndDay.slice(0, 7)
  ? `${Number(conferenceDates.conferenceDay.slice(-2))} – ${formatConferenceDate(conferenceDates.conferenceEndDay)}`
  : `${formatConferenceDate(conferenceDates.conferenceDay)} – ${formatConferenceDate(conferenceDates.conferenceEndDay)}`
