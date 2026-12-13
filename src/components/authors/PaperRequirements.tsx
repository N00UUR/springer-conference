import { desktopGuidelines, mobileGuidelines } from '../../data/submissionGuidelines'
import checkIcon from '../../assets/icons/authors/paper-check.svg'
import './PaperRequirements.css'

export default function PaperRequirements() {
  return (
    Object.entries({ desktop: desktopGuidelines, mobile: mobileGuidelines }).map(([layout, items]) => (
      <ul key={layout} className={`submission-list submission-list--${layout}`}>
        {items.map(([label, text]) => (
          <li key={label}>
            <img src={checkIcon} alt="" width={24} height={24} />
            <span><strong>{label}:</strong> {text}</span>
          </li>
        ))}
      </ul>
    ))
  )
}
