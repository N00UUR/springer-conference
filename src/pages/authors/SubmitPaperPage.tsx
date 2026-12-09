import { Clock3, CloudUpload } from 'lucide-react'
import ProgramHeader from '../../components/program/ProgramHeader'
import PaperRequirements from '../../components/authors/PaperRequirements'
import ActionLink from '../../components/ui/ActionLink'
import SectionHeading from '../../components/ui/SectionHeading'
import { currentConference, loadConferences, submissionUrl } from '../../data/conferences'
import useDirectory from '../../hooks/useDirectory'
import { conferenceDates, formatConferenceDate } from '../../data/conferenceDates'
import './SubmitPaperPage.css'

// Optional Figma artwork: the fallback keeps the build working before export.
const uploadArtwork = import.meta.glob<string>('../../assets/icons/authors/upload-paper.svg', {
  eager: true, query: '?url', import: 'default',
})['../../assets/icons/authors/upload-paper.svg']

export default function SubmitPaperPage() {
  const { directory, retry } = useDirectory(loadConferences)
  const conference = directory.status === 'ready' ? currentConference(directory.records) : undefined
  const href = submissionUrl(conference?.cmtSubmissionLink)
  const unavailableLabel = directory.status === 'loading' ? 'Loading…' : 'Link unavailable'
  const statusIcon = !href && <Clock3 size={17} aria-hidden="true" />
  let message = 'Please follow the submission guidelines, then submit your paper on Microsoft CMT.'
  if (directory.status === 'loading') message = 'Loading the submission link…'
  else if (directory.status === 'error') message = 'We couldn’t load the submission link.'
  else if (!href) message = 'The submission link for DICICDI is not available yet.'

  return (
    <main className="submit-paper-page" lang="en" dir="ltr">
      <ProgramHeader activeGroup={null} title="Submit Your Paper" description={`Ready to submit? Make sure your paper is original, anonymized, and matches one of our eight tracks, then submit before ${formatConferenceDate(conferenceDates.submissionDeadline)}.`} />
      <section className="page-container submit-paper-page__upload" aria-labelledby="submit-upload-title">
        <div className="submit-paper-page__panel">
          <svg className="submit-paper-page__border" aria-hidden="true" focusable="false">
            <rect x="1" y="1" rx="7" />
          </svg>
          <div className="submit-paper-page__panel-content">
            <div className="submit-paper-page__panel-intro">
              <span className="submit-paper-page__icon">{uploadArtwork ? <img src={uploadArtwork} alt="" width={48} height={48} /> : <CloudUpload size={48} strokeWidth={1.5} aria-hidden="true" />}</span>
              <h2 id="submit-upload-title">Upload research paper</h2>
              <p role="status">{message}</p>
              {conference && <a href={`#/conferences/${conference.id}`}>View conference details</a>}
            </div>
            {directory.status === 'error'
              ? <ActionLink label="Try again" onClick={retry} className="submit-paper-page__cmt" />
              : <ActionLink label={href ? 'Submit on Microsoft CMT' : unavailableLabel} href={href}
                openInNewTab arrow={!!href} leadingIcon={statusIcon} className="submit-paper-page__cmt" />}
          </div>
        </div>
      </section>
      <section className="submit-paper-page__guidelines" aria-labelledby="submit-guidelines-title">
        <div className="page-container submit-paper-page__guidelines-inner">
          <SectionHeading titleId="submit-guidelines-title" title="Paper Guidelines" description="Follow these requirements before you submit." />
          <PaperRequirements />
          <ActionLink label={href ? 'Submit Paper' : unavailableLabel} href={href}
            openInNewTab arrow={!!href} leadingIcon={statusIcon} className="submit-paper-page__submit" />
        </div>
      </section>
    </main>
  )
}
