import { useId } from 'react'
import { accommodation, registrationAccommodationDescription } from '../../data/programLocation'
import accommodationIcon from '../../assets/icons/program/accommodation.svg'
import './AccommodationInfo.css'

type NoticeProps = Readonly<{ variant?: 'notice' }>
type SelectionProps = Readonly<{
  variant: 'selection'
  checked: boolean
  onChange: (checked: boolean) => void
}>

export default function AccommodationInfo(props: NoticeProps | SelectionProps) {
  const headingId = useId()

  if (props.variant === 'selection') {
    return (
      <label className="accommodation-info accommodation-info--selection">
        <input
          type="checkbox"
          name="needsAccommodation"
          checked={props.checked}
          onChange={event => props.onChange(event.target.checked)}
        />
        <span className="accommodation-info__copy">
          <span className="accommodation-info__title">I need accommodation at the university hotel.</span>
          <span className="accommodation-info__description">{registrationAccommodationDescription}</span>
        </span>
      </label>
    )
  }

  return (
    <aside className="accommodation-info accommodation-info--notice" aria-labelledby={headingId}>
      <h3 id={headingId}>
        <img src={accommodationIcon} alt="" width={24} height={24} />
        Accommodation
      </h3>
      <p>{accommodation}</p>
    </aside>
  )
}
