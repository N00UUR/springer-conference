import { submissionGuidelinesLink, submitPaper } from '../../data/conferenceLinks'
import ActionLink from '../ui/ActionLink'
import './PaperActions.css'

export default function PaperActions({ variant = 'hero' }: Readonly<{ variant?: 'hero' | 'banner' }>) {
  return (
    <div className={`paper-actions paper-actions--${variant}`}>
      <ActionLink label="Call For Papers" href={submissionGuidelinesLink} />
      <ActionLink {...submitPaper} variant="outline" className="paper-actions__submit" arrow />
    </div>
  )
}
