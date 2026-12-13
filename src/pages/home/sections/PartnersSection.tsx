import ActionLink from '../../../components/ui/ActionLink'
import { partners as partnersLink } from '../../../data/conferenceLinks'
import SectionHeading from '../../../components/ui/SectionHeading'
import './PartnersSection.css'

const logos = import.meta.glob<string>('../../../assets/logos/partners/*.png', {
  eager: true, query: '?url', import: 'default',
})

const partners = [
  ['alexandria-university', 'Alexandria University', 'Academic & Organizing Partner'],
  ['matrouh-university', 'Matrouh University', 'Academic & Organizing Partner'],
  ['creativa', 'Creativa Damanhour', 'Innovation & Technology Partner'],
  ['innovation', 'Innovation and Entrepreneurship Sector – Damanhour University', 'Research & Technology Partner'],
  ['gatein', 'GATEIN Technology', 'Industrial & Technology Partner'],
  ['bedo', 'BEDO', 'Industrial & Technology Partner'],
  ['utopia', 'Utopia Marketing', 'Academic / Organizing Partner'],
  ['ruijie', 'Ruijie Networks', 'Academic / Organizing Partner'],
] as const

export default function PartnersSection({ detailed = false }: { detailed?: boolean }) {
  return (
    <section id="our-partners" className={detailed ? 'home-partners home-partners--detailed' : 'page-container home-partners'} aria-labelledby="our-partners-title">
      {detailed ? <h2 id="our-partners-title">Our Partners</h2> : <SectionHeading titleId="our-partners-title" title="Our Partners"
        description="Organizations supporting DICICDI 2027 through academic, technology and media collaboration." />}
      <ul>
        {partners.map(([file, name, caption]) => {
          const src = logos[`../../../assets/logos/partners/${file}.png`]
          return <li key={file}>{src ? <img src={src} alt={name} loading="lazy" /> : name}
            {detailed && <span>{caption}</span>}
          </li>
        })}
      </ul>
      {!detailed && <ActionLink className="partners-link" href={partnersLink.href} label="View All Partners" arrow />}
    </section>
  )
}
