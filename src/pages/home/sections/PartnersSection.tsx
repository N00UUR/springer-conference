import SectionHeading from '../../../components/ui/SectionHeading'
import './PartnersSection.css'

const logos = import.meta.glob<string>('../../../assets/logos/partners/*.png', {
  eager: true, query: '?url', import: 'default',
})

const partners = [
  ['alexandria-university', 'Alexandria University'],
  ['matrouh-university', 'Matrouh University'],
  ['creativa', 'Creativa Damanhour'],
  ['innovation', 'Innovation and Entrepreneurship Sector – Damanhour University'],
  ['gatein', 'GATEIN Technology'],
  ['bedo', 'BEDO'],
  ['utopia', 'Utopia Marketing'],
  ['ruijie', 'Ruijie Networks'],
] as const

export default function PartnersSection() {
  return (
    <section id="our-partners" className="page-container home-partners" aria-labelledby="partners-title">
      <SectionHeading titleId="partners-title" title="Our Partners"
        description="Organizations supporting DICICDI 2027 through academic, technology and media collaboration." />
      <ul>
        {partners.map(([file, name]) => {
          const src = logos[`../../../assets/logos/partners/${file}.png`]
          return <li key={file}>{src ? <img src={src} alt={name} loading="lazy" /> : name}</li>
        })}
      </ul>
    </section>
  )
}
