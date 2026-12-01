import type { Participant, ResearchPaperDetails } from './paymentFlow'

export const previewFees = ['publication', 'participation']
export const previewPaperDetails: ResearchPaperDetails = {
  paperId: 'DICICDI-2027-042',
  paperTitle: 'AI-Driven Predictive Analytics for Smart Healthcare',
  scientificTrackId: 'ai',
  correspondingAuthorEmail: 'author@example.edu',
}
export const previewParticipant: Participant = {
  fullName: 'Dr. Salma Hassan',
  email: 'participant@example.com',
  phone: '+20 100 000 0000',
  university: 'Damanhour University',
  country: 'EG',
  nationality: 'Egyptian',
  attendanceMode: 'in-person',
  needsAccommodation: false,
}
