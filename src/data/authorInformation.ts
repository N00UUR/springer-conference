import { conferenceDates as dates, conferenceDateRange, formatConferenceDate } from './conferenceDates'

export type AuthorMilestone = Readonly<{
  id: string
  start: string
  end?: string
  month?: 'short' | 'long'
  label: string
}>

const decision = { id: 'decision', start: dates.decisionNotification, label: 'Decisions\nAnnounced' }
const revision = { id: 'revision', start: dates.revisedPaperDeadline, label: 'Revised Paper\nDeadline' }
const cameraReady = { id: 'camera-ready', start: dates.authorRegistrationDeadline, label: 'Camera Ready &\nRegistration' }

export const submissionMilestones: readonly AuthorMilestone[] = [
  { id: 'submission', start: dates.submissionDeadline, label: 'Submission\nDeadline' },
  decision, revision, cameraReady,
]

export const evaluationMilestones: readonly AuthorMilestone[] = [
  { id: 'screening', start: dates.screeningStart, end: dates.screeningEnd, label: 'Screening and\nreviewer assignment' },
  { id: 'review', start: dates.peerReviewStart, end: dates.peerReviewEnd, label: 'Peer\nreview' },
  { ...decision, label: 'Decisions\nannounced' }, { ...revision, label: 'Revised paper\ndeadline' },
  { id: 'acceptance', start: dates.finalAcceptance, label: 'Final\nacceptance' },
  { ...cameraReady, label: 'Camera-ready and\nregistration' },
]

export function formatMilestoneDate({ start, end, month = 'short' }: AuthorMilestone) {
  if (!end) return formatConferenceDate(start, month)
  if (start.slice(0, 7) === end.slice(0, 7)) return `${Number(start.slice(-2))}–${formatConferenceDate(end, 'short')}`
  const startLabel = formatConferenceDate(start, 'short')
  return `${start.slice(0, 4) === end.slice(0, 4) ? startLabel.replace(/ \d{4}$/, '') : startLabel} – ${formatConferenceDate(end, 'short')}`
}

export const submissionDescription = `DICDI 2027 welcomes original and unpublished research on Artificial Intelligence, Machine Learning, Data Science, Cybersecurity, Blockchain, Cloud Computing, the Internet of Things, Networks and Communications, Software Engineering, Medical Informatics, Digital Transformation, and Emerging and Educational Technologies. Submission deadline: ${formatConferenceDate(dates.submissionDeadline)}.`
export const evaluationDescription = 'How your paper is evaluated. Every submission goes through a structured single-blind peer review before a decision is made.'

export const submissionSteps = [
  ['Download Template', 'Download the official Word or LaTeX template.'],
  ['Format Manuscript', 'Format your manuscript according to the template and guidelines.'],
  ['Submit Paper', 'Create a Microsoft CMT account and submit your paper as a PDF.'],
  ['Follow Reviews', 'Follow the reviews and the decision in CMT.'],
  ['Upload Camera-Ready', 'If accepted, upload the final camera-ready PDF and source files in CMT.'],
  ['Register and Present', 'Register for the conference and present your work at DICDI 2027.'],
] as const

export const reviewCriteria = [
  'Originality and novelty', 'Technical quality', 'Scientific contribution',
  'Relevance to conference topics', 'Clarity of presentation',
] as const

export const evaluationStages = [
  { id: 'screening', title: 'Initial screening', description: 'Scope, formatting, originality, integrity, ethics, and anonymization.' },
  { id: 'review', title: 'Independent review', description: 'At least two independent reviews per eligible paper.' },
  { id: 'criteria', title: 'Assessment criteria', description: 'The same criteria for every paper.' },
  { id: 'conflicts', title: 'Conflict management', description: 'Conflicts of interest are declared and handled.' },
  { id: 'decision', title: 'Decisions and revisions', description: 'Decision with feedback, then revisions checked.' },
] as const

export const singleBlindCriteria = [
  { id: 'reviewers', title: 'Reviewers see author names', description: 'Reviewers know who wrote each paper. This keeps the review transparent and helps them judge the work in the context of the authors’ research.' },
  { id: 'authors', title: 'Authors see reviewer names', description: 'Authors know who reviewed their paper. This makes reviewers accountable and encourages respectful feedback.' },
  { id: 'anonymize', title: 'Anonymize your paper', description: 'Remove author names, affiliations, and identifying details. Add them in the camera-ready version after acceptance.' },
] as const

export const reviewerCriteria = ['Research question', 'Methodology', 'Technical contribution', 'Evidence', 'Clarity', 'Limitations', 'Ethical considerations'] as const
export const afterAcceptance = `Accepted papers are presented in their track session on ${conferenceDateRange}, with 10 minutes per paper. Present in person, or remotely through a live video meeting session.`
export const evaluationCtaDescription = `Submit your anonymized paper by ${formatConferenceDate(dates.submissionDeadline)}.`
