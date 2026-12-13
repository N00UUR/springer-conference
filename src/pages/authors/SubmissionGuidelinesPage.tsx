import AuthorsLayout from '../../components/authors/AuthorsLayout'
import AuthorMilestoneTimeline from '../../components/authors/AuthorMilestoneTimeline'
import ActionLink from '../../components/ui/ActionLink'
import check from '../../assets/icons/authors/paper-check.svg'
import notice from '../../assets/icons/publication/important-notice.svg'
import { conferenceContacts } from '../../data/conferenceContacts'
import { conferenceDates, formatConferenceDate } from '../../data/conferenceDates'
import { reviewCriteria, submissionDescription, submissionMilestones, submissionSteps } from '../../data/authorInformation'
import { submitPaper } from '../../data/conferenceLinks'
import PaperRequirements from '../../components/authors/PaperRequirements'
import './SubmissionGuidelinesPage.css'

export default function SubmissionGuidelinesPage() {
  return (
    <AuthorsLayout title="Call For Papers" description={submissionDescription}>
      <div className="page-container authors-page__content call-papers">
        <AuthorMilestoneTimeline highlightEven title="TimeLines and Milestones" milestones={submissionMilestones} />
        <section aria-labelledby="paper-guidelines-title">
          <h2 className="authors-section-title" id="paper-guidelines-title">Paper Guidelines</h2>
          <p className="authors-section-intro">Papers must follow the official conference template. Use the Word or LaTeX template available on the Submission page.</p>
          <PaperRequirements />
          <ActionLink {...submitPaper} arrow className="submission-guidelines__submit" />
        </section>
        <section aria-labelledby="submission-steps-title">
          <h2 className="authors-section-title" id="submission-steps-title">Submission steps</h2>
          <p className="authors-section-intro">Here is what to expect, from submitting your paper on Microsoft CMT to presenting it at the conference</p>
          <ol className="submission-guidelines__steps">
            {submissionSteps.map(([label, text], index) => (
              <li key={label}>
                <span className="authors-page__number" aria-hidden="true">{String(index + 1).padStart(2, '0')}–</span>
                <span><strong>{label}:</strong> {text}</span>
              </li>
            ))}
          </ol>
        </section>
        <ReviewAndPublication />
      </div>
    </AuthorsLayout>
  )
}

function ReviewAndPublication() {
  const email = conferenceContacts.find(contact => contact.icon === 'email')
  return (
    <div className="paper-policies">
      <section className="paper-review">
        <div>
          <h2 className="authors-section-title">Review Process</h2>
          <p className="authors-section-intro">Peer review is managed in Microsoft CMT. Each paper is reviewed by at least three independent reviewers from the International Technical Program Committee, according to the following criteria:</p>
        </div>
        <ul>
          {reviewCriteria.map(item => <li key={item}><img src={check} alt="" width={24} height={24} />{item}</li>)}
        </ul>
        <aside>
          <h3><img src={notice} alt="" width={24} height={24} />Notice</h3>
          <p>Program Committee members receive invitations to review in CMT. For committee access, contact: <a href={email?.href}>{email?.text}</a></p>
        </aside>
      </section>
      <section className="paper-publication">
        <h2 className="authors-section-title">Publication Policy</h2>
        <p className="authors-section-intro">
          <img src={notice} alt="" width={24} height={24} />
          Only original research contributions that have not been previously published or simultaneously submitted elsewhere are eligible. Accepted and presented papers will be included in the conference proceedings. Publication details will be announced on the conference website once finalized.
        </p>
        <div className="paper-camera">
          <h3>Camera-Ready</h3>
          <p>Accepted authors submit the final PDF and source files by <strong>{formatConferenceDate(conferenceDates.authorRegistrationDeadline)}</strong>. At least one author must register before this deadline for the paper to be included in the proceedings.</p>
        </div>
        <small>The Microsoft CMT service was used for managing the peer-reviewing process for this conference. This service was provided for free by Microsoft and they bore all expenses, including costs for Azure cloud services as well as for software development and support.</small>
      </section>
    </div>
  )
}
