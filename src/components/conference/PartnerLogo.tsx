import { useState } from 'react'
import './PartnerLogo.css'

type PartnerLogoProps = Readonly<{ name: string; href: string; logoUrl?: string }>

export default function PartnerLogo({ name, href, logoUrl }: PartnerLogoProps) {
  const [brokenLogo, setBrokenLogo] = useState<string>()

  return (
    <li className="partner-logo">
      <a href={href}>
        {logoUrl && brokenLogo !== logoUrl ? (
          <img src={logoUrl} alt={name} loading="lazy" onError={() => setBrokenLogo(logoUrl)} />
        ) : name}
      </a>
    </li>
  )
}
