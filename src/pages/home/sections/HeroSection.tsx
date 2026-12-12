import { useEffect, useState } from 'react'
import { programLocationLink } from '../../../data/conferenceLinks'
import { conferenceDates, conferenceDateRange, formatConferenceDate } from '../../../data/conferenceDates'
import { conferenceVenue } from '../../../data/conferenceContacts'
import calendarIcon from '../../../assets/icons/calendar.svg'
import locationIcon from '../../../assets/icons/location.svg'
import clockIcon from '../../../assets/icons/deadline-clock.svg'
import PaperActions from '../../../components/conference/PaperActions'
import './HeroSection.css'

const deadline = Date.parse(`${conferenceDates.submissionDeadline}T23:59:59+02:00`)

function secondsLeft() {
  return Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
}

export default function HeroSection() {
  const [remaining, setRemaining] = useState(secondsLeft)
  useEffect(() => {
    const timer = window.setInterval(() => {
      const seconds = secondsLeft()
      setRemaining(seconds)
      if (!seconds) window.clearInterval(timer)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  const countdown = [
    { label: 'Days', value: Math.floor(remaining / 86400) },
    { label: 'Hours', value: Math.floor(remaining / 3600) % 24 },
    { label: 'Mins', value: Math.floor(remaining / 60) % 60 },
    { label: 'Secs', value: remaining % 60 },
  ]

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div>
        <h1 className="hero-title" id="hero-title">
          1’st Damanhour International Conference on Intelligent Computing
          and Digital Innovation
        </h1>

        <p className="hero-description">
          {`Join researchers, students, and industry experts at Damanhour University on ${conferenceDateRange} to share original research across eight computing tracks.`}
        </p>
      </div>

      <div className="hero-badges">
        <span className="hero-badge">
          <img src={calendarIcon} alt="" />
          <time dateTime={conferenceDates.conferenceDay}>{conferenceDateRange}</time>
        </span>

        <a className="hero-badge" id="venue-location" href={programLocationLink}>
          <img src={locationIcon} alt="" />
          {conferenceVenue}
        </a>
      </div>

      <PaperActions />

      <div className="hero-countdown">
        <p className="hero-deadline">
          <img src={clockIcon} alt="" />
          SUBMISSION DEADLINE: {formatConferenceDate(conferenceDates.submissionDeadline)}
        </p>

        <dl className="hero-countdown-grid">
          {countdown.map(({ label, value }) => (
            <div key={label} className="hero-countdown-cell">
              <dt>{label}</dt>
              <dd>{String(value).padStart(2, '0')}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}