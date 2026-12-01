import type { AttendanceMode } from '../../data/programLocation'
import { attendanceOptions } from '../../data/programLocation'
import inPersonIcon from '../../assets/icons/program/in-person.svg'
import hybridIcon from '../../assets/icons/program/hybrid.svg'
import remoteIcon from '../../assets/icons/program/remote.svg'
import './AttendanceOptions.css'

const attendanceIcons: Record<AttendanceMode, string> = {
  'in-person': inPersonIcon,
  hybrid: hybridIcon,
  remote: remoteIcon,
}

type DisplayProps = Readonly<{ variant?: 'display' }>
type SelectProps = Readonly<{
  variant: 'select'
  value: AttendanceMode | ''
  onChange: (value: AttendanceMode) => void
}>

type Props = DisplayProps | SelectProps

export default function AttendanceOptions(props: Props) {
  if (props.variant === 'select') {
    return (
      <ul className="attendance-options attendance-options--select">
        {attendanceOptions.map(option => (
          <li key={option.id}>
            <label className="attendance-option attendance-option--select" data-selected={props.value === option.id}>
              <span className="attendance-option__top">
                <img className="attendance-option__icon" src={attendanceIcons[option.id]} alt="" width={50} height={50} />
                <input
                  className="attendance-option__input"
                  type="radio"
                  name="attendanceMode"
                  value={option.id}
                  checked={props.value === option.id}
                  onChange={() => props.onChange(option.id)}
                  required
                />
              </span>
              <span className="attendance-option__copy">
                <span className="attendance-option__title">{option.title}</span>
                <span className="attendance-option__description">{option.description}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <ul className="attendance-options attendance-options--display">
      {attendanceOptions.map(option => (
        <li key={option.id}>
          <article className="attendance-option attendance-option--display">
            <img className="attendance-option__icon" src={attendanceIcons[option.id]} alt="" width={50} height={50} />
            <h3 className="attendance-option__title">{option.title}</h3>
            <p className="attendance-option__description">{option.description}</p>
          </article>
        </li>
      ))}
    </ul>
  )
}
