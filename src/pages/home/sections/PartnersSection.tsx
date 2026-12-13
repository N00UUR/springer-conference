import crest from "../../../assets/logos/damanhour-university.png"
import ActionLink from '../../../components/ui/ActionLink'
import { partners as partnersLink } from '../../../data/conferenceLinks'
import SectionHeading from '../../../components/ui/SectionHeading'
import './PartnersSection.css'

const logos = import.meta.glob<string>('../../../assets/logos/partners/*.png', {
  eager: true, query: '?url', import: 'default',
})

const names = {
  'alexandria-university': 'Faculty of Computer and Information, Alexandria University',
  'matrouh-university': 'Faculty of Computer and Information, Matrouh University',
  'damanhour-university-full': 'International Scientific Publishing Committee, Damanhour University',
  innovation: 'Innovation and Entrepreneurship Sector – Damanhour University',
  gatein: 'GATEIN TECHNOLOGY',
  bedo: 'BEDO Innovation Education',
  creativa: 'Creativa Damanhour',
  utopia: 'Utopia Market',
  ruijie: 'Ruijie Networks',
}

type Partner = keyof typeof names
const featured: Partner[] = [
  'alexandria-university', 'matrouh-university', 'creativa', 'innovation',
  'gatein', 'bedo', 'utopia', 'ruijie',
]
const groups: [string, Partner[]][] = [
  ['Academic & Organizing Partner', ['alexandria-university', 'matrouh-university']],
  ['Innovation, Research & Technology Partner', ['damanhour-university-full', 'innovation']],
  ['Industrial & Technology Partner', ['gatein', 'bedo', 'creativa']],
  ['Academic / Organizing Partner', ['utopia', 'ruijie']],
]

function PartnerLogo({ id, captioned = false }: { id: Partner; captioned?: boolean }) {
  const src = logos[`../../../assets/logos/partners/${id}.png`]
  if (src) return <img src={src} alt={captioned ? '' : names[id]} loading="lazy" />
  if (id !== 'damanhour-university-full') return captioned ? null : names[id]
  return (
    <div className="partner-university">
      <div><span lang="ar" dir="rtl">جامعة دمنهور</span>Damanhour University</div>
      <img src={crest} alt="" />
    </div>
  )
}

export default function PartnersSection({ detailed = false }: { detailed?: boolean }) {
  if (detailed) return (
    <section id="our-partners" className="partner-directory" aria-labelledby="our-partners-title">
      <h2 id="our-partners-title">Our Partners</h2>
      {groups.map(([title, ids]) => (
        <div key={title}>
          <h3>{title}</h3>
          <ul>
            {ids.map(id => (
              <li key={id}>
                <div className="partner-mark"><PartnerLogo id={id} captioned /></div>
                <span>{names[id]}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  )

  return (
    <section id="our-partners" className="page-container home-partners" aria-labelledby="our-partners-title">
      <SectionHeading titleId="our-partners-title" title="Our Partners"
        description="Organizations supporting DICICDI 2027 through academic, technology and media collaboration." />
      <ul>
        {featured.map(id => <li key={id}><PartnerLogo id={id} /></li>)}
      </ul>
      <ActionLink className="partners-link" href={partnersLink.href} label="View All Partners" arrow />
    </section>
  )
}
