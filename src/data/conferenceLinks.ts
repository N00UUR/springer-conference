type ConferenceLink = Readonly<{ label: string; href?: string }>

type NavigationGroup = Readonly<{
  title: string
  href?: string
  links: readonly ConferenceLink[]
}>

const home = import.meta.env.BASE_URL

export const homeLink = `${home}#home`
export const aboutHomeLink = `${home}#about`
export const aboutConferenceLink = `${home}#/about/conference`

// Hash route works on Vite, Vercel, and static hosting without server rewrites.
export const scientificTracksLink = `${home}#/about/scientific-tracks`
export const contact = { label: 'Contact Us', href: `${home}#/contact` }
export const registration = { label: 'Registration Fees', href: `${home}#/registration-fees` }
export const paymentRoutes = {
  registration: '#/payment/registration',
  fees: '#/payment/fee-selection',
  summary: '#/payment/order-summary',
  method: '#/payment/payment-method',
  confirmation: '#/payment/confirmation',
  pending: '#/payment/payment-status-pending',
  canceled: '#/payment/payment-canceled',
  success: '#/payment/payment-status-success',
  interrupted: '#/payment/connection-error',
  expired: '#/payment/code-expired',
} as const
export const payment: ConferenceLink = { label: 'Pay Now', href: `${home}${paymentRoutes.registration}` }
export const submitPaper: ConferenceLink = { label: 'Submit Paper', href: `${home}#/submit-paper` }
// Set href to the official conference-specific CMT URL when supplied.
export const cmtSubmission: ConferenceLink = { label: 'Submit on Microsoft CMT' }
export const submissionGuidelinesLink = `${home}#/authors/submission-guidelines`
export const evaluationProcessLink = `${home}#/authors/evaluation-process`
export const paperGuidelines: ConferenceLink = { label: 'Paper Guidelines', href: submissionGuidelinesLink }
export const scientificCommittee: ConferenceLink = { label: 'Scientific Committee', href: `${home}#/about/committee` }
export const discoverConference: ConferenceLink = { label: 'Discover the conference', href: aboutConferenceLink }

const about: ConferenceLink = { label: 'About the Conference', href: aboutConferenceLink }
const partners: ConferenceLink = { label: 'Academic Partners', href: `${home}#/about/partners` }
const evaluationProcess: ConferenceLink = { label: 'Evaluation Process', href: evaluationProcessLink }
const authorLinks: readonly ConferenceLink[] = [
  { label: 'Submission Guidelines', href: paperGuidelines.href },
  evaluationProcess,
]
export const programScheduleLink = `${home}#/program/schedule`
export const programSpeakersLink = `${home}#/program/keynote-speakers`
export const programLocationLink = `${home}#/program/location`

const programLinks: readonly ConferenceLink[] = [
  { label: 'Schedule', href: programScheduleLink },
  { label: 'Keynote Speakers', href: programSpeakersLink },
  { label: 'Location', href: programLocationLink },
]

export const headerNavigation: readonly NavigationGroup[] = [
  {
    title: 'About',
    href: aboutHomeLink,
    links: [
      { label: 'About conference', href: about.href },
      { label: 'Committee', href: scientificCommittee.href },
      { label: 'Partners', href: partners.href },
    ],
  },
  { title: 'Authors', links: authorLinks },
  { title: 'Program', links: programLinks },
]

export const footerNavigation: readonly NavigationGroup[] = [
  { title: 'ABOUT', links: [about, scientificCommittee, partners] },
  { title: 'Author Information', links: [{ label: 'Call For Papers', href: submissionGuidelinesLink }, evaluationProcess] },
  { title: 'Program', links: programLinks },
]
