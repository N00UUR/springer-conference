import type { ReactNode } from 'react'
import SiteHeader from '../layout/SiteHeader'
import { conferenceDates, formatConferenceDate } from '../../data/conferenceDates'
import PaymentStepper from './PaymentStepper'
import './PaymentLayout.css'

export default function PaymentLayout({ step, title, description, children, statusOnly = false, online = false }: Readonly<{ step: number; title?: string; description?: string; children: ReactNode; statusOnly?: boolean; online?: boolean }>) {
  return <main className={online ? 'payment-flow payment-flow--online' : 'payment-flow'} lang="en" dir="ltr">
    <div className="payment-header">
      <div className="page-container payment-header__inner">
        <SiteHeader activeGroup="Registration Fees" />
        <PaymentStepper step={step} />
      </div>
    </div>
    <div className={`page-container payment-main${statusOnly ? ' payment-main--status' : ''}`}>
      {!statusOnly && <header className="payment-title">
        <p className="payment-title__date">DICICDI 2027 • {formatConferenceDate(conferenceDates.conferenceDay).toUpperCase()}</p>
        <h1>{title}</h1>
        <p className="payment-title__description">{description}</p>
      </header>}
      {children}
    </div>
  </main>
}
