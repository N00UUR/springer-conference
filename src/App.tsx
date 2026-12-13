import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import AccountPage from './pages/account/AccountPage'
import { FeeSession } from './hooks/useRegistrationFees'
import PaymentFlow from './pages/payment/PaymentFlow'
import SiteFooter from './components/layout/SiteFooter'
import HomePage from './pages/home/HomePage'
import PartnersPage from './pages/about/PartnersPage'
import CommitteePage from './pages/about/CommitteePage'
import ScientificTracksPage from './pages/about/ScientificTracksPage'
import AboutConferencePage from './pages/about/AboutConferencePage'
import SchedulePage from './pages/program/SchedulePage'
import KeynoteSpeakersPage from './pages/program/KeynoteSpeakersPage'
import LocationPage from './pages/program/LocationPage'

import SubmissionGuidelinesPage from './pages/authors/SubmissionGuidelinesPage'
import EvaluationProcessPage from './pages/authors/EvaluationProcessPage'

import RegistrationFeesPage from './pages/registration/RegistrationFeesPage'

import ContactPage from './pages/contact/ContactPage'
import ConferenceDetailsPage from './pages/authors/ConferenceDetailsPage'
import SubmitPaperPage from './pages/authors/SubmitPaperPage'

const routes = {
  '#/contact': ContactPage,
  '#/submit-paper': SubmitPaperPage,
  '#/registration-fees': RegistrationFeesPage,
  '#/authors/submission-guidelines': SubmissionGuidelinesPage,
  '#/authors/evaluation-process': EvaluationProcessPage,
  '#/about/conference': AboutConferencePage,
  '#/about/scientific-tracks': ScientificTracksPage,
  '#/about/committee': CommitteePage,
  '#/about/partners': PartnersPage,
  '#/program/schedule': SchedulePage,
  '#/program/keynote-speakers': KeynoteSpeakersPage,
  '#/program/location': LocationPage,
}

function subscribeToHash(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

function getHash() { return window.location.hash }

export default function App() {
  const hash = useSyncExternalStore(subscribeToHash, getHash, () => '')
  const [token, setToken] = useState<string | null>(null)
  const returnToFees = useRef(false)
  const Page = routes[hash as keyof typeof routes] ?? HomePage

  useLayoutEffect(() => {
    if (returnToFees.current) {
      returnToFees.current = false
      const section = hash === '#/registration-fees' ? 'registration-fees-title' : 'registration-fees'
      document.getElementById(section)?.scrollIntoView({ behavior: 'instant' })
    } else if (hash === '#our-partners') {
      document.getElementById('our-partners')?.scrollIntoView({ behavior: 'instant' })
    } else if (hash.startsWith('#/') || !hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    } else if (hash.startsWith('#')) {
      document.getElementById(hash.slice(1))?.scrollIntoView()
    }
  }, [hash])

  const conferenceId = /^#\/conferences\/([1-9]\d*)$/.exec(hash)?.[1]
  let content = conferenceId && Number.isSafeInteger(Number(conferenceId))
    ? <ConferenceDetailsPage key={conferenceId} id={Number(conferenceId)} /> : <Page />
  const account = <AccountPage token={token} onTokenChange={setToken} />
  if (hash.startsWith('#/payment/')) content = <PaymentFlow hash={hash} account={account} />
  if (hash === '#/account') content = account
  if (hash === '#/account?returnTo=fees' || hash === '#/account?returnTo=home-fees') {
    content = <AccountPage token={null} onTokenChange={next => {
      if (!next) return
      setToken(next)
      returnToFees.current = true
      window.location.replace(hash === '#/account?returnTo=fees' ? '#/registration-fees' : '#registration-fees')
    }} />
  }
  if (hash === '#/admin/conferences') {
    content = <AccountPage key="conference-admin" conferenceAdmin token={token} onTokenChange={setToken} />
  }
  return <FeeSession.Provider value={{ token, setToken }}>
    {content}
    <SiteFooter />
  </FeeSession.Provider>
}
