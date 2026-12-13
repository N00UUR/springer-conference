import creativaLogo from '../assets/logos/creativa-damanhour.png'

const universityLogo = import.meta.glob<string>('../assets/logos/damanhour-university.png', {
  eager: true, query: '?url', import: 'default',
})

export const venueDetails = {
  affiliation: 'Damanhour University, Egypt',
  locations: [
    { name: 'Creativa Damanhour', logoUrl: creativaLogo },
    { name: 'Faculty of Medicine', logoUrl: Object.values(universityLogo)[0], mapUrl: 'https://maps.app.goo.gl/KL6m97hcUnuKBgwHA?g_st=iw' },
  ].map(venue => ({
    ...venue,
    mapUrl: venue.mapUrl ?? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(venue.name + ', Damanhour University, Egypt'),
  })),
  activities: [
    { id: 'keynote', title: 'Keynote talks', detail: 'from academic and industry speakers' },
    { id: 'research', title: 'Research sessions', detail: 'where accepted papers are presented and discussed' },
    { id: 'workshops', title: 'Workshops and tutorials', detail: 'on practical topics such as explainable AI, cybersecurity, and cloud and IoT' },
    { id: 'panel', title: 'Panel discussions', detail: 'on AI adoption, sustainability, and university-industry collaboration' },
    { id: 'poster', title: 'Poster and student sessions', detail: 'for emerging researchers' },
  ],
} as const

export const attendanceOptions = [
  { id: 'in-person', title: 'In person', description: 'Be part of the conference on site, attend sessions, and meet researchers and industry professionals face to face.' },
  { id: 'hybrid', title: 'Hybrid', description: 'Combine on-site and online attendance. Join selected sessions in person and follow or take part in others online.' },
  { id: 'remote', title: 'Remote', description: 'Can’t travel? Join from anywhere and present in a live video meeting session with the evaluators.' },
] as const

export type AttendanceMode = (typeof attendanceOptions)[number]['id']

export const accommodation = 'Damanhour University will provide accommodation at a university hotel for participants traveling from other cities. Booking details will be announced.'
export const registrationAccommodationDescription = 'Accommodation details will be announced.'
