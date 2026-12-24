/*
  App.jsx   four-screen app with simple state router

  screen === 'home'     → homepage + hero form
  screen === 'ranking'  → ShowRankingPage (full page, scroll to top)
  screen === 'deepdive' → ShowDeepDivePage (full page, scroll to top)
  screen === 'error'    → ErrorPage (server down / network unreachable / 5xx)
*/

import { useState, useEffect } from 'react'
import toast, { Toaster } from 'react-hot-toast'
import ICPForm           from './components/ICPForm'
import ShowRankingPage   from './components/ShowRankingPage'
import ShowDeepDivePage  from './components/ShowDeepDivePage'
import EmailReportModal  from './components/EmailReportModal'
import LoadingOverlay    from './components/LoadingOverlay'
import ErrorPage         from './components/ErrorPage'
import LandingNav        from './components/LandingNav'
import HeroSection       from './components/HeroSection'
import HowItWorks        from './components/HowItWorks'
import StatsRow          from './components/StatsRow'
import SocialProof       from './components/SocialProof'
import FormSection       from './components/FormSection'
import PipelineMachine   from './components/PipelineMachine'
import PrivacyPage       from './components/PrivacyPage'
import TermsPage         from './components/TermsPage'
import PricingPage       from './components/PricingPage'
import FaqPage           from './components/FaqPage'
import ContactPage       from './components/ContactPage'
import ThankYouPage      from './components/ThankYouPage'
import SampleReport      from './components/SampleReport'
import CookieBanner      from './components/CookieBanner'
import NotFoundPage      from './components/NotFoundPage'
import { api }           from './api/client'
import { pushEvent }     from './lib/gtm'
import { CONTACT_URL }   from './lib/contact'
import { motion }        from 'framer-motion'
import { ArrowRight }    from 'lucide-react'
import './App.css'
import './landing.css'

const TOAST_STYLE = {
  style: {
    background: '#FFFFFF',
    color: '#1E2B33',
    border: '1px solid #E4DCCD',
    boxShadow: '0 8px 24px -12px rgba(30,43,51,.18)',
    fontFamily: "'Inter', sans-serif",
  },
}

/* ── Logo Ticker ───────────────────────────────────────────────── */
/* Names come live from /api/stats (biggest upcoming shows in the DB);
   the static list only renders while stats load or if the API is down. */
const FALLBACK_LOGOS = [
  'Dreamforce','Medica','Gartner Symposium','BSMA','CES',
  'Money20/20','Web Summit','AWS re:Invent','HIMSS','Salesforce World Tour',
]

function LogoTicker({ stats }) {
  const names = stats?.top_event_names?.length >= 6
    ? stats.top_event_names
    : FALLBACK_LOGOS
  return (
    <div className="ld-logos" id="shows" aria-label="Events we cover">
      <div className="ld-logos-inner" aria-hidden="true">
        {[...names, ...names].map((name, i) => (
          <span key={i} className="ld-logos-item">
            {name}
            <span className="ld-logos-dot" />
          </span>
        ))}
      </div>
    </div>
  )
}

/* ── Path Cards ─────────────────────────────────────────────────── */
function PathCards({ onScrollToForm }) {
  const paths = [
    {
      cls: 'ld-path-attend',
      chip: 'find',
      tag: 'Attending · hunting meetings',
      h3: 'Sales, BD, founders - book your ICP before you fly out.',
      desc: 'Walk in with a calendar, not a hope. We show you how many of your buyers attend each show and why it fits - then our team books the meetings and briefs you for each one.',
      cta: 'Find my shows',
      ariaLabel: 'Find the trade shows where my buyers attend',
    },
    {
      cls: 'ld-path-exhibit',
      chip: 'meet',
      tag: 'Exhibiting · need booth traffic',
      h3: 'Get 5× the qualified meetings around your booth.',
      desc: 'Stop waiting for walk-ups. We pre-book your target buyers into slots before the floor opens - so day one starts full.',
      cta: 'Boost my booth',
      ariaLabel: 'Pre-book qualified meetings around my booth',
    },
  ]
  return (
    <section className="ld-paths" id="who" aria-label="How we help">
      <div className="ld-paths-inner">
        <div className="ld-paths-header">
          {/* <span className="ds-eyebrow">Two ways to win a show</span> */}
          <h2 className="ds-h2">Walking the floor <em>or holding a booth.</em></h2>
          <p className="ds-sub" style={{ margin: '0 auto' }}>
            The room is the same. What you do with it isn't. We forecast the buyers either way.
          </p>
        </div>
        <div className="ld-path-grid">
          {paths.map((p, i) => (
            <motion.div
              key={p.cls}
              className={`ld-path-card ${p.cls}`}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ delay: i * 0.12, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className={`ds-chip ${p.chip}`}>{p.tag}</span>
              <h3 className="ld-path-h3">{p.h3}</h3>
              <p className="ld-path-desc">{p.desc}</p>
              <button className="ld-path-cta" onClick={onScrollToForm} aria-label={p.ariaLabel}>
                {p.cta} <ArrowRight size={15} aria-hidden="true" />
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ── Footer CTA ─────────────────────────────────────────────────── */
function FooterCTA({ onScrollToForm }) {
  return (
    <section className="ld-footer-cta" id="cta" aria-label="Get started">
      <motion.div
        className="ld-footer-cta-inner"
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* <span className="ds-eyebrow ld-footer-cta-eyebrow">Ready to stop guessing?</span> */}
        <h2 className="ld-footer-cta-h2">
          Right Show. Booked Meetings that Flow.<br />Real Pipeline Growth.
        </h2>
        <p className="ld-footer-cta-sub">
          Tell us your ICP and where you'll travel. We'll tell you which events are worth
          the flight - and what to say when you get there.
        </p>
        <div className="ld-footer-cta-btns">
          <button className="ds-btn-primary ld-cta-invert" onClick={onScrollToForm}>
            Rank my shows - it's free <ArrowRight size={17} aria-hidden="true" />
          </button>
          <a
            className="ds-btn-outline ld-cta-invert-outline"
            href="/contact"
            onClick={() => pushEvent('demo_click', { location: 'footer_cta' })}
          >
            Book a demo
          </a>
        </div>
      </motion.div>
    </section>
  )
}

/* ── Landing Footer ─────────────────────────────────────────────── */
const FOOTER_LINKS = [
  { label: 'Privacy', screen: 'privacy' },
  { label: 'Terms',   screen: 'terms' },
  { label: 'Pricing', screen: 'pricing' },
  { label: 'FAQ',     screen: 'faq' },
  { label: 'Contact',  screen: 'contact' },
]

function LandingFooter({ onNavigate }) {
  return (
    <footer className="ld-footer" id="footer">
      <div className="ld-footer-inner">
        <a
          className="ld-footer-logo ld-footer-powered-by"
          href="https://leadstrategus.com"
          target="_blank"
          rel="noopener noreferrer"
        >
          Powered by LeadStrategus
        </a>
        <div className="ld-footer-tagline">
          Right Show. Booked Meetings that Flow.<br />Real Pipeline Growth.
        </div>
        <nav className="ld-footer-links" aria-label="Footer">
          {FOOTER_LINKS.map(l => l.screen ? (
            <button key={l.label} onClick={() => onNavigate(l.screen)}>
              {l.label}
            </button>
          ) : (
            <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer">
              {l.label}
            </a>
          ))}
        </nav>
        <a
          href={CONTACT_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="ld-footer-copy"
        >
          © 2026 LeadStrategus
        </a>
      </div>
      <div className="ld-footer-address">
        LeadStrategus Private Limited · Registered office: C/o WeWork Zenia, Hiranandani Circle, Thane West, 400607, India
        <br/>
        · Bengaluru office: Brigade Tech Park, near ITPL Main Road, Pattandur Agrahara, Whitefield, Bengaluru, Karnataka 560066, India
      </div>
    </footer>
  )
}

// Static pages that must render correctly on a direct/cold navigation to
// their URL (someone pasting the link, a search engine hit, a page
// refresh) - not just when reached by clicking through the app, where
// goTo() already handles it client-side. Ranking/deep-dive screens are
// intentionally excluded: they depend on in-memory search results that
// don't exist on a cold load, so there's nothing valid to restore there.
const STATIC_SCREEN_PATHS = { '/privacy': 'privacy', '/terms': 'terms', '/pricing': 'pricing', '/faq': 'faq', '/contact': 'contact', '/thank-you': 'thank-you' }

function screenFromPath(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path === '/') return 'home'
  if (STATIC_SCREEN_PATHS[path]) return STATIC_SCREEN_PATHS[path]
  // /show/:slug is a real, intentional route (deep-dive pages) - it just
  // has nothing to restore on a cold load/back-nav since it depends on
  // in-memory search results (see the comment above STATIC_SCREEN_PATHS).
  // That's "gracefully degrade to home", not "this URL doesn't exist" -
  // a 404 here would be wrong for a link someone bookmarked/shared.
  if (path.startsWith('/show/')) return 'home'
  return 'notfound'
}

/* ═══════════════════════════════════════════════════════════════ */
export default function App() {
  const [screen,           setScreen]           = useState(() => screenFromPath(window.location.pathname))
  const [loading,          setLoading]          = useState(false)
  const [results,          setResults]          = useState([])
  const [profileId,        setProfileId]        = useState('')
  const [stats,            setStats]            = useState(null)
  const [dealSizeCategory, setDealSizeCategory] = useState('medium')
  const [lastProfile,      setLastProfile]      = useState(null)
  const [userEmail,        setUserEmail]        = useState('')
  const [reportSent,       setReportSent]       = useState(false)
  const [universeStats,    setUniverseStats]    = useState(null)
  const [emailModalOpen,   setEmailModalOpen]   = useState(false)
  const [regionFallback,   setRegionFallback]   = useState(null)
  const [loadingProfile,   setLoadingProfile]   = useState(null)
  const [allRelevantEvents,setAllRelevantEvents]= useState([])
  const [suggestedGeos,    setSuggestedGeos]    = useState([])
  const [deepDiveEvent,    setDeepDiveEvent]    = useState(null)
  const [deepDiveRank,     setDeepDiveRank]     = useState(null)
  const [fatalError,       setFatalError]       = useState(null)   // { kind: 'network'|'server', detail } - see ErrorPage.jsx
  // Site-wide maintenance kill switch (backend settings.MAINTENANCE_MODE,
  // see main.py's middleware) - null while unchecked (nothing renders
  // differently yet), then { on, message } once the very first check
  // resolves. Checked before anything else so a maintenance window shows
  // one clean screen instead of the app half-loading then erroring on
  // every 503'd call.
  // Build-time maintenance kill switch (VITE_MAINTENANCE_MODE, inlined by
  // Vite at build time — see render.yaml). When "true" the site shows the
  // maintenance screen with no dependency on the backend being reachable.
  const buildTimeMaintenance = import.meta.env.VITE_MAINTENANCE_MODE === 'true'
  const [maintenance,      setMaintenance]       = useState(
    buildTimeMaintenance ? { on: true, message: '' } : null
  )

  useEffect(() => {
    if (buildTimeMaintenance) return   // already showing maintenance, no need to also hit the API
    api.getMaintenanceStatus()
      .then(s => setMaintenance({ on: !!s.maintenance, message: s.message || '' }))
      .catch(() => setMaintenance({ on: false, message: '' }))   // backend unreachable - fall through to the normal ErrorPage flow instead of a false "under maintenance"
  }, [])

  useEffect(() => { api.getStats().then(setStats).catch(() => {}) }, [])

  // Browser back/forward between the static pages (privacy/terms/pricing)
  // and home - goTo() already updates `screen` on click-through navigation,
  // this covers the back button actually returning to the previous one.
  useEffect(() => {
    const onPopState = () => setScreen(screenFromPath(window.location.pathname))
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  // ── Analytics session lifecycle ────────────────────────────────
  // Registers the analytics_sessions row this browser's X-Session-Id
  // header (see api/client.js) points at - without this call the
  // header still gets sent everywhere, but every analytics_* write
  // that references it is an orphaned foreign key with nothing to
  // join to. Heartbeat keeps last_seen_at/total_time_spent_seconds
  // current while the tab is actually visible/foreground.
  useEffect(() => {
    api.analyticsSessionStart(document.referrer || '', window.location.pathname).catch(() => {})
    const HEARTBEAT_SECONDS = 20
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') {
        api.analyticsHeartbeat(HEARTBEAT_SECONDS).catch(() => {})
      }
    }, HEARTBEAT_SECONDS * 1000)
    return () => clearInterval(id)
  }, [])

  // Server-down / network-unreachable / 5xx errors get the full ErrorPage
  // (the user can't do anything useful until the backend is back); normal
  // 4xx validation errors ("no results", bad input) stay as a toast so
  // the app doesn't block a user who can just adjust their search.
  const classifyError = (err) => {
    if (err?.status === undefined) return 'network'
    if (err.status >= 500) return 'server'
    return null
  }

  // /* ── Scroll reveal observer ────────────────────────────────── */
  // useEffect(() => {
  //   const io = new IntersectionObserver(
  //     entries => entries.forEach(e => e.isIntersecting && e.target.classList.add('in-view')),
  //     { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  //   )
  //   document.querySelectorAll('[data-reveal-ld]').forEach(el => io.observe(el))
  //   return () => io.disconnect()
  // }, [])

  const goTo = (s, url = '/') => {
    setScreen(s)
    window.scrollTo({ top: 0, behavior: 'instant' })
    try { window.history.pushState({}, '', url) } catch (_) {}
    // Virtual pageview - GTM's built-in History Change trigger doesn't
    // see pushState calls from outside its own listener setup, so this
    // app has to announce route changes itself for a GA4 page_view tag
    // (or any other page-scoped tag) to fire on client-side navigation.
    pushEvent('virtual_page_view', { page_path: url })
  }

  const scrollToForm = () => {
    if (screen !== 'home') {
      goTo('home')
      setTimeout(() => document.getElementById('icp-form')?.scrollIntoView({ behavior: 'smooth' }), 100)
      return
    }
    document.getElementById('icp-form')?.scrollIntoView({ behavior: 'smooth' })
  }

  const scrollToAnchor = (id) => {
    if (screen !== 'home') {
      goTo('home')
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 100)
      return
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  const onSearch = async (profile, email) => {
    if (profile.avg_deal_size_category) setDealSizeCategory(profile.avg_deal_size_category)
    setLastProfile(profile)
    setLoadingProfile(profile)
    if (email) setUserEmail(email)
    setLoading(true)
    setReportSent(false)
    setRegionFallback(null)
    setSuggestedGeos([])

    try {
      // captcha_token/honeypot/consent are bot-protection/consent fields
      // ICPForm.jsx attaches to the profile object - the backend expects
      // them as siblings of `profile`, not nested inside it.
      const { captcha_token, honeypot, consent, ...profileFields } = email ? { ...profile, email } : profile
      const initial = await api.search({
        profile: profileFields,
        captcha_token: captcha_token || '',
        honeypot: honeypot || '',
        consent: !!consent,
      })
      // Search queue active (REDIS_URL set on the backend) → poll until
      // done; no queue configured → result is already attached inline.
      const res = initial.status === 'queued'
        ? await api.pollSearchStatus(initial.job_id)
        : initial.result
      const events = res.events || []
      setProfileId(res.profile_id || '')
      setResults(events)
      setAllRelevantEvents(res.all_relevant_events || [])
      setSuggestedGeos(res.suggested_geos || [])
      if (res.universe_stats) setUniverseStats(res.universe_stats)
      if (res.region_fallback_note) setRegionFallback(res.region_fallback_note)

      const display = events.filter(e => e.fit_verdict !== 'SKIP')
      if (!display.length) {
        // Previously this just toasted and stayed on the home screen -
        // ShowRankingPage already has a proper "no results" state
        // (rk-empty, with a CTA back to the form) that was never actually
        // reachable because of this early return. Navigate there instead
        // so a genuine no-results search gets a real page, not a toast
        // that vanishes in a few seconds with no other trace.
        toast.error('No matching events found - try a wider geography or different buyer description.')
        goTo('ranking', '/')
        setLoading(false)
        return
      }

      const go = display.filter(e => e.fit_verdict === 'GO').length
      toast.success(`Found ${display.length} events - ${go} strong matches`, { duration: 3500 })

      if (email) _autoSendReport(events, profile, email)

      goTo('ranking', '/')
    } catch (err) {
      const kind = classifyError(err)
      if (kind) {
        // Defense in depth: err.message is whatever the backend put in
        // its error response. It shouldn't ever contain internals (SQL,
        // stack traces, secrets) - but only show it at all in dev, so a
        // future backend regression can't put raw exception text in
        // front of a real user's screen.
        setFatalError({ kind, detail: import.meta.env.DEV ? err.message : '' })
        goTo('error')
      } else if (err.status === 429) {
        toast.error(err.message, { icon: '⏳', duration: 8000 })
      } else {
        toast.error(err.message || 'Search failed - please try again')
      }
    } finally {
      setLoading(false)
    }
  }

  const onSwapGeo = (newGeo) => {
    if (!lastProfile) return
    const updated = { ...lastProfile, target_geographies: [newGeo] }
    onSearch(updated, userEmail)
  }

  const _autoSendReport = async (events, profile, email) => {
    if (!email || !events?.length) return
    if (stats?.resend_enabled === false) {
      toast.error('Email service not configured.', { icon: '⚠️', duration: 5000 })
      return
    }
    try {
      const display = events.filter(e => e.fit_verdict !== 'SKIP')
      await api.emailReport({
        email,
        events: display.map(e => ({
          event_name: e.event_name, date: e.date, place: e.place, event_link: e.event_link,
          what_its_about: e.what_its_about, key_numbers: e.key_numbers, industry: e.industry,
          buyer_persona: e.buyer_persona, pricing: e.pricing, fit_verdict: e.fit_verdict,
          verdict_notes: e.verdict_notes, est_attendees: e.est_attendees, relevance_score: e.relevance_score,
        })),
        profile: {
          company_name: profile?.company_name || '',
          buyer_description: profile?.buyer_description || '',
          target_industries: profile?.target_industries || [], target_personas: profile?.target_personas || [],
          target_geographies: profile?.target_geographies || [], date_from: profile?.date_from || null, date_to: profile?.date_to || null,
        },
        deal_size_category: dealSizeCategory || 'medium',
      })
      setReportSent(true)
      pushEvent('report_download', { deal_size_category: dealSizeCategory || 'medium' })
      toast.success(`📧 Report emailed to ${email}`, { duration: 6000 })
    } catch (err) {
      const msg = err.message || ''
      if (msg.includes('RESEND') || msg.includes('503'))
        toast.error('RESEND_API_KEY not set - add it in Render → Environment Variables.', { duration: 8000, icon: '🔑' })
      else
        toast.error(`Failed to send report: ${msg}`, { duration: 6000 })
    }
  }

  const allDisplay = results.filter(e => e.fit_verdict !== 'SKIP')

  /* ── Site-wide maintenance window - takes priority over every other
     screen, including static pages, so the whole site really is "down"
     from one backend env var flip (settings.MAINTENANCE_MODE). */
  if (maintenance?.on) {
    return (
      <ErrorPage
        kind="maintenance"
        message={maintenance.message}
        onRetry={() => window.location.reload()}
        onGoHome={() => window.location.reload()}
      />
    )
  }

  /* ── Screen: Error (server down / network unreachable / 5xx) ─ */
  if (screen === 'error') {
    return (
      <ErrorPage
        kind={fatalError?.kind || 'server'}
        detail={fatalError?.detail || ''}
        onRetry={() => {
          setFatalError(null)
          if (lastProfile) {
            goTo('home')
            onSearch(lastProfile, userEmail)
          } else {
            window.location.reload()
          }
        }}
        onGoHome={() => {
          setFatalError(null)
          goTo('home')
        }}
      />
    )
  }

  /* ── Screen: Ranking ───────────────────────────────────────── */
  if (screen === 'ranking') {
    return (
      <div className="app">
        <Toaster position="top-right" toastOptions={TOAST_STYLE} />
        <CookieBanner />
        {loading && <LoadingOverlay profile={loadingProfile} stats={stats} />}
        <ShowRankingPage
          events={allDisplay}
          allRelevantEvents={allRelevantEvents}
          profile={lastProfile}
          userEmail={userEmail}
          dealSizeCategory={dealSizeCategory}
          profileId={profileId}
          reportSent={reportSent}
          universeStats={universeStats}
          regionFallbackNote={regionFallback}
          suggestedGeos={suggestedGeos}
          onSwapGeo={onSwapGeo}
          onEmailUnlock={(email) => {
            setUserEmail(email)
            if (!reportSent) _autoSendReport(results, lastProfile, email)
          }}
          onEmailReport={() => setEmailModalOpen(true)}
          onShowClick={(event, rank) => {
            setDeepDiveEvent(event)
            setDeepDiveRank(rank)
            const slug = event.event_name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
            goTo('deepdive', `/show/${slug}`)
          }}
          onBackHome={scrollToForm}
        />
        <EmailReportModal
          isOpen={emailModalOpen}
          onClose={() => setEmailModalOpen(false)}
          events={allDisplay}
          profile={{
            company_name: lastProfile?.company_name || '',
            buyer_description: lastProfile?.buyer_description || '',
            target_industries: lastProfile?.target_industries || [],
            target_personas: lastProfile?.target_personas || [],
            target_geographies: lastProfile?.target_geographies || [],
            deal_size_category: dealSizeCategory,
            date_from: lastProfile?.date_from || null,
            date_to: lastProfile?.date_to || null,
          }}
          dealSizeCategory={dealSizeCategory}
          prefillEmail={userEmail}
        />
      </div>
    )
  }

  /* ── Screen: Deep Dive ─────────────────────────────────────── */
  if (screen === 'deepdive') {
    return (
      <div className="app">
        <Toaster position="top-right" toastOptions={TOAST_STYLE} />
        <CookieBanner />
        <ShowDeepDivePage
          event={deepDiveEvent}
          profile={lastProfile}
          rank={deepDiveRank}
          userEmail={userEmail}
          dealSizeCategory={dealSizeCategory}
          onBack={() => goTo('ranking', '/')}
        />
      </div>
    )
  }

  /* ── Screens: Privacy / Terms / Pricing / FAQ / Contact ──────── */
  if (screen === 'privacy' || screen === 'terms' || screen === 'pricing' || screen === 'faq' || screen === 'contact' || screen === 'thank-you' || screen === 'notfound') {
    return (
      <div className="app">
        <Toaster position="top-right" toastOptions={TOAST_STYLE} />
        <CookieBanner />
        <LandingNav onScrollToForm={scrollToForm} onNavigate={(s) => goTo(s, `/${s}`)} onScrollToAnchor={scrollToAnchor} onGoHome={() => goTo('home')} />
        {screen === 'privacy'    && <PrivacyPage />}
        {screen === 'terms'      && <TermsPage />}
        {screen === 'pricing'    && <PricingPage onScrollToForm={scrollToForm} />}
        {screen === 'faq'        && <FaqPage stats={stats} />}
        {screen === 'contact'    && <ContactPage onSubmitted={() => goTo('thank-you', '/thank-you')} />}
        {screen === 'thank-you'  && <ThankYouPage onGoHome={() => goTo('home')} onContactAgain={() => goTo('contact', '/contact')} />}
        {screen === 'notfound'   && <NotFoundPage onGoHome={() => goTo('home')} onScrollToForm={scrollToForm} onNavigate={(s) => goTo(s, `/${s}`)} />}
        <LandingFooter onNavigate={(s) => goTo(s, `/${s}`)} />
      </div>
    )
  }

  /* ── Screen: Home ──────────────────────────────────────────── */
  return (
    <div className="app">
      <Toaster
        position="top-right"
        toastOptions={{
          ...TOAST_STYLE,
          success: { iconTheme: { primary: '#0E7C6B', secondary: '#FFFFFF' } },
          error:   { iconTheme: { primary: '#C93A2B', secondary: '#FFFFFF' } },
        }}
      />
      <CookieBanner />

      <LandingNav onScrollToForm={scrollToForm} onNavigate={(s) => goTo(s, `/${s}`)} onScrollToAnchor={scrollToAnchor} onGoHome={() => goTo('home')} />
      <HeroSection onScrollToForm={scrollToForm} stats={stats} />
      <LogoTicker stats={stats} />
      <StatsRow stats={stats} />
      <HowItWorks stats={stats} />
      <PipelineMachine stats={stats} />
      <PathCards onScrollToForm={scrollToForm} />
      <SocialProof />
      <SampleReport onScrollToForm={scrollToForm} />
      <FormSection
        onSubmit={onSearch}
        loading={loading}
        stats={stats}
      />
      <FooterCTA onScrollToForm={scrollToForm} />
      <LandingFooter onNavigate={(s) => goTo(s, `/${s}`)} />
      {loading && <LoadingOverlay profile={loadingProfile} stats={stats} />}
    </div>
  )
}
