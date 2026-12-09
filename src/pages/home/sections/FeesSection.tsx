import SectionHeading from '../../../components/ui/SectionHeading'
import RegistrationFeesTable from '../../../components/conference/RegistrationFeesTable'
import useRegistrationFees from '../../../hooks/useRegistrationFees'
import './FeesSection.css'

export default function FeesSection() {
  const rates = useRegistrationFees()
  return (
    <section id="registration-fees" className="page-container fees-section" aria-labelledby="fees-title">
      <SectionHeading
        className="fees-heading"
        titleId="fees-title"
        title="Registration Fees"
        description="Conference fees for Egyptian and international participants."
      />
      <RegistrationFeesTable labelledBy="fees-title" rates={rates} returnTo="home-fees" />
    </section>
  )
}
