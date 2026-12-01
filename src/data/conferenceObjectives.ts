import keynoteIcon from '../assets/icons/program/keynote.svg'
import researchersIcon from '../assets/icons/about/governance/scientific-committee.svg'
import researchIcon from '../assets/icons/program/research.svg'
import practiceIcon from '../assets/icons/program/workshops.svg'
import technologyIcon from '../assets/icons/tracks/cybersecurity.svg'
import partnershipsIcon from '../assets/icons/program/discussions.svg'

const originalIcons = new Set(Object.keys(import.meta.glob('/public/icons/objectives/*.svg')))
function objectiveImage(name: string, fallback: string) {
  const path = `icons/objectives/${name}.svg`
  return originalIcons.has('/public/' + path) ? import.meta.env.BASE_URL + path : fallback
}

export const conferenceObjectives = [
  {
    icon: objectiveImage('keynote', keynoteIcon),
    title: 'Keynote Presentations',
    description: 'Present and discuss research across eight tracks.',
  },
  {
    icon: objectiveImage('young-researchers', researchersIcon),
    title: 'Support Young Researchers',
    description: 'Support postgraduate students and early-career researchers.',
  },
  {
    icon: objectiveImage('share-research', researchIcon),
    title: 'Share Research',
    description: 'Build collaboration among universities, research centers, industry, and public institutions.',
  },
  {
    icon: objectiveImage('apply-in-practice', practiceIcon),
    title: 'Apply in Practice',
    description: 'Share practical approaches to digital applications in healthcare, education, public services, environment, and industry.',
  },
  {
    icon: objectiveImage('responsible-tech', technologyIcon),
    title: 'Advance Responsible Tech',
    description: 'Advance discussion on security, privacy, accessibility, responsible AI, and sustainability.',
  },
  {
    icon: objectiveImage('partnerships', partnershipsIcon),
    title: 'Open New Partnerships',
    description: 'Create opportunities for joint research and academic partnerships.',
  },
]
