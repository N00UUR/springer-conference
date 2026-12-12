import { CloudUpload } from 'lucide-react'
import ProgramHeader from '../../components/program/ProgramHeader'
import { desktopGuidelines, mobileGuidelines } from '../../data/submissionGuidelines'
import checkIcon from '../../assets/icons/authors/paper-check.svg'
import noticeIcon from '../../assets/icons/publication/important-notice.svg'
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
  const { directory } = useDirectory(loadConferences)
  const conference = directory.status === 'ready' ? currentConference(directory.records) : undefined
  const href = submissionUrl(conference?.cmtSubmissionLink)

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
              <p>Please follow the submission guidelines. Further instructions will be provided soon.</p>
            </div>
            <ActionLink label="Submit on Microsoft CMT" href={href} openInNewTab arrow className="submit-paper-page__cmt" />
          </div>
        </div>
      </section>
      <section className="submit-paper-page__guidelines" aria-labelledby="submit-guidelines-title">
        <div className="page-container submit-paper-page__guidelines-inner">
          <SectionHeading titleId="submit-guidelines-title" title="Paper Guidelines" description="Papers must follow the official conference template. Use the Word or LaTeX template available on the Submission page." />
          {Object.entries({ desktop: desktopGuidelines, mobile: mobileGuidelines }).map(([layout, items]) => (
            <ul key={layout} className={`submission-list submission-list--${layout}`}>
              {items.map(([label, text]) => (
                <li key={label}>
                  <img src={checkIcon} alt="" width={24} height={24} />
                  <span><strong>{label}:</strong> {text}</span>
                </li>
              ))}
            </ul>
          ))}
          <aside className="submission-notice">
            <h3><img src={noticeIcon} alt="" width={24} height={24} />Microsoft CMT Acknowledgment</h3>
            <p>The Microsoft CMT service was used for managing the peer-reviewing process for this conference. This service was provided for free by Microsoft and they bore all expenses, including costs for Azure cloud services as well as for software development and support.</p>
          </aside>
        </div>
      </section>
    </main>
  )
}
