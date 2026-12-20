import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import './styles.css'
import './scenes.css'
import './pages.css'
import './cart.css'
import SitePage from './pages.jsx'

gsap.registerPlugin(ScrollTrigger)
const TerrainScene = lazy(() => import('./scenes/TerrainScene.jsx'))

function LazyScene({ mode }) {
  const host = useRef(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { setReady(true); observer.disconnect() }
    }, { rootMargin: '260px' })
    if (host.current) observer.observe(host.current)
    return () => observer.disconnect()
  }, [])
  return <div ref={host} className={`terrain-scene scene-${mode}`} aria-hidden="true">{ready ? <Suspense fallback={<div className="terrain-css-fallback"/>}><TerrainScene mode={mode}/></Suspense> : <div className="terrain-css-fallback"/>}</div>
}

const listings = [
  { type: 'land', name: 'Prampram', category: 'RESIDENTIAL LAND', title: 'Room to grow, close to the coast.', size: '70 × 100 FT', art: 'prampram' },
  { type: 'land', name: 'Afienya', category: 'RESIDENTIAL LAND', title: 'A calmer pace. A clearer start.', size: '100 × 100 FT', art: 'afienya' },
  { type: 'home', name: 'Accra', category: 'HOMES & DEVELOPMENT', title: 'A place shaped around your life.', size: '3 BEDROOM CONCEPT', art: 'home' },
]
const steps = [
  ['Inspect the land', 'Visit the site and confirm what is physically there.', '⌖'],
  ['Get the site plan', 'Compare the plan with the plot and its boundaries.', '▧'],
  ['Request a Lands Commission search', 'Use the proper channels to check the land records.', '◎'],
  ['Confirm the seller', 'Understand who is selling and what authority they have.', '◉'],
  ['Ask the community', 'Speak with people nearby about the area and its history.', '⌂'],
  ['Use a lawyer', 'Ask an independent lawyer to review the documents.', '⌑'],
  ['Pay in stages', 'Agree a clear payment process and keep your records.', '↗'],
]

function useMotion() {
  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const lenis = reduce ? null : new Lenis({ lerp: 0.085, smoothWheel: true, syncTouch: false })
    const update = time => lenis?.raf(time * 1000)
    if (lenis) { gsap.ticker.add(update); lenis.on('scroll', ScrollTrigger.update) }
    gsap.ticker.lagSmoothing(1000, 16)
    const ctx = gsap.context(() => {
      if (!reduce) {
        gsap.utils.toArray('[data-reveal]').forEach((el, index) => gsap.fromTo(el,
          { y: 26, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.85, ease: 'power3.out', delay: (index % 3) * 0.07,
            scrollTrigger: { trigger: el, start: 'top 86%', once: true } },
        ))
        gsap.to('.journey-list', { '--journey-progress': '100%', ease: 'none', scrollTrigger: {
          trigger: '.journey-list', start: 'top 65%', end: 'bottom 55%', scrub: 0.6,
        } })
        const gallery = document.querySelector('.property-track')
        if (gallery && matchMedia('(min-width: 900px)').matches) {
          const distance = () => Math.max(0, gallery.scrollWidth - gallery.parentElement.clientWidth)
          gsap.to(gallery, { x: () => -distance(), ease: 'none', scrollTrigger: {
            trigger: '.featured', start: 'top top', end: () => `+=${distance() + innerHeight * 0.55}`,
            scrub: 0.8, pin: true, invalidateOnRefresh: true,
          } })
        }
        gsap.utils.toArray('[data-count]').forEach(el => gsap.fromTo(el, { textContent: 0 }, {
          textContent: '—', duration: 0.8, snap: { textContent: 1 }, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        }))
      }
    })
    return () => { ctx.revert(); if (lenis) { lenis.off('scroll', ScrollTrigger.update); gsap.ticker.remove(update); lenis.destroy() } }
  }, [])
}

function Header({ onBook, onNavigate, cartCount }) {
  const [open, setOpen] = useState(false)
  return <header className="site-header">
    <a className="brand" href="#home" aria-label="Rey Lands and Properties home"><span className="brand-mark"><i/><i/><i/></span><span>REY<span className="brand-light">LANDS</span><small>&amp; PROPERTIES</small></span></a>
    <button className="menu-toggle" aria-expanded={open} onClick={() => setOpen(!open)} aria-label="Toggle menu"><span/><span/></button>
    <nav className={open ? 'main-nav open' : 'main-nav'} aria-label="Main navigation" onClick={() => setOpen(false)}><button onClick={()=>onNavigate('properties')}>Land &amp; homes</button><button onClick={()=>{onNavigate('home');setTimeout(()=>document.querySelector('#journey')?.scrollIntoView({behavior:'smooth'}),80)}}>Buy safely</button><button onClick={()=>onNavigate('plans')}>Building plans</button><button onClick={()=>onNavigate('services')}>Services</button></nav>
    <div className="header-actions"><button className="cart-link" onClick={()=>onNavigate('checkout')}>Bag <span>{cartCount}</span></button><button className="header-cta" onClick={onBook}>Let’s talk <span>↗</span></button></div>
  </header>
}

function PropertyCard({ item, onOpen, onToast }) {
  const [saved, setSaved] = useState(false)
  return <article className="property-card" data-reveal>
    <div className={`property-visual art-${item.art}`}><span className="listing-tag"><i/> REVIEW IN PROGRESS</span><span className="visual-label mono">{item.name.toUpperCase()} · GREATER ACCRA</span>
      <button className="save-button" aria-label={`${saved ? 'Unsave' : 'Save'} ${item.name} listing`} aria-pressed={saved} onClick={() => { setSaved(!saved); onToast(saved ? 'Removed from saved items.' : 'Saved on this device.') }}>{saved ? '♥' : '♡'}</button>
      {item.art === 'prampram' && <div className="art-pin">R<span>+</span></div>}{item.art === 'afienya' && <div className="art-parcel"><span>YOUR<br/>PLOT</span></div>}{item.art === 'home' && <div className="house-illustration"><i/><i/><i/><b/></div>}
    </div>
    <div className="property-info"><div><p className="eyebrow">{item.category}</p><h3>{item.title}</h3></div><div className="price mono">GHS <b>—</b></div></div>
    <div className="property-meta mono"><span>{item.size}</span><span>DOCUMENTS UNDER REVIEW</span></div>
    <div className="property-actions"><button className="button button-dark" onClick={() => onOpen(item)}>View details <span>↗</span></button><button className="icon-action" aria-label={`Share ${item.name}`} onClick={() => onToast('Share this page from your browser menu.')}>↗</button></div>
  </article>
}

function BookingDrawer({ drawer, setDrawer, toast, onAddCart }) {
  const [step, setStep] = useState(0)
  const [service, setService] = useState('Consultation')
  const [method, setMethod] = useState('Mobile Money')
  const [date, setDate] = useState(0)
  const [time, setTime] = useState('09:00')
  const [complete, setComplete] = useState(false)
  const days = useMemo(() => Array.from({ length: 4 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i + 1); return d }), [])
  useEffect(() => { if (!drawer) return; setStep(0); setComplete(false); setService(drawer.title||'Consultation'); document.body.classList.add('drawer-open'); return () => document.body.classList.remove('drawer-open') }, [drawer])
  useEffect(() => {
    if (!drawer) return
    const close = e => { if (e.key === 'Escape') setDrawer(null) }
    window.addEventListener('keydown', close); return () => window.removeEventListener('keydown', close)
  }, [drawer, setDrawer])
  if (!drawer) return null
  const detail = drawer.type === 'land' || drawer.type === 'plan'
  return <><button className="drawer-backdrop" aria-label="Close panel" onClick={() => setDrawer(null)}/><aside className="booking-drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
    <button className="drawer-close" aria-label="Close" onClick={() => setDrawer(null)}>×</button><div className="drawer-content">
      <p className="eyebrow">{detail ? drawer.type === 'plan' ? 'BUILDING PLAN · SAMPLE' : 'PROPERTY · SAMPLE DETAILS' : 'BOOK A CONSULTATION'}</p><h2 id="drawer-title">{detail ? drawer.title : drawer.title || 'Let’s talk it through.'}</h2>
      {drawer.type === 'land' && <><div className="detail-visual"><span className="detail-status">DOCUMENTS UNDER REVIEW</span></div><p>Request current location details, a site visit and an update on the document review before making a decision.</p><h3>Verification checklist</h3><ul className="verification-list">{['Site plan','Ownership documents','Lands Commission search','Seller authority'].map(x => <li key={x}>{x}<small>IN PROGRESS</small></li>)}</ul><p className="detail-caveat">A document review is not a guarantee of ownership or title. Ask an independent lawyer to review documents and confirm the property before paying.</p><button className="button button-dark full-button" onClick={() => { setService(`Property enquiry · ${drawer.title}`); setDrawer({ title: 'Ask about this property' }) }}>Ask about this property ↗</button></>}
      {drawer.type === 'plan' && <><div className="detail-visual blueprint-preview"><span className="detail-status">SAMPLE CONCEPT · NOT FOR CONSTRUCTION</span></div><p>A sample starting point for a family home. Ask about a locally reviewed version before building.</p><div className="detail-plan-specs"><span>3 BEDROOMS</span><span>2 BATHROOMS</span><span>PDF · DWG</span></div><h3>What’s in the set</h3><ul className="verification-list">{['Floor plan','Elevations','Foundation & roof drawings','Door and window schedule'].map(x => <li key={x}>{x}<span>Included</span></li>)}</ul><p className="detail-caveat">Plans need local review, adaptation and approval by relevant authorities. Price and availability to confirm.</p><button className="button button-dark full-button" onClick={() => {onAddCart();toast('Courtyard home added to your bag.')}}>Add to bag · GHS —</button><button className="text-link dark-link" onClick={() => setDrawer({ title: 'Plan modification enquiry' })}>Ask about custom modifications →</button></>}
      {!detail && !complete && <><div className="drawer-progress">{[0,1,2,3].map(n => <span className={step >= n ? 'progress-active' : ''} key={n}/>)}</div><div className="drawer-step-label mono">STEP 0{step + 1} OF 04 · {['YOUR DETAILS','PREFERRED TIME','PAYMENT METHOD','REVIEW'][step]}</div>
        {step === 0 && <form className="booking-form" onSubmit={e => { e.preventDefault(); setStep(1) }}><label>Your name<input required autoComplete="name" placeholder="How should we address you?"/></label><label>Email or WhatsApp<input required placeholder="The best way to reach you"/></label><label>Where are you based?<select><option>Ghana · GMT</option><option>United Kingdom · GMT / BST</option><option>North America · Eastern</option></select></label><label>What would you like to discuss?<textarea rows="3" placeholder="Tell us a little about what you have in mind"/></label><button className="button button-gold full-button">Choose a time ↗</button></form>}
        {step === 1 && <div className="booking-stage"><p>Choose a preferred time. Our team confirms availability before your booking is final.</p><div className="date-picker">{days.map((d,i) => <button className={date===i?'date-option selected':'date-option'} key={i} onClick={()=>setDate(i)}><b>{d.toLocaleDateString('en',{weekday:'short'})}</b><strong>{d.getDate()}</strong><small>{d.toLocaleDateString('en',{month:'short'})}</small></button>)}</div><div className="time-options">{['09:00','11:30','14:00','16:30'].map(t=><button className={time===t?'time-option selected':'time-option'} key={t} onClick={()=>setTime(t)}>{t}</button>)}</div><p className="timezone-note">Times shown in Ghana · GMT.</p><button className="button button-gold full-button" onClick={()=>setStep(2)}>Continue to payment ↗</button></div>}
        {step === 2 && <div className="booking-stage"><p>Payment methods are shown for planning. No payment is collected here.</p>{['Mobile Money','Bank transfer'].map(m=><button className={method===m?'payment-option selected':'payment-option'} key={m} onClick={()=>setMethod(m)}><b>{m}</b><small>{m==='Mobile Money'?'MTN MoMo · Telecel Cash · AirtelTigo':'Instructions shared after confirmation'}</small></button>)}<div className="security-note">We’ll confirm the fee and payment details before any transfer.</div><button className="button button-gold full-button" onClick={()=>setStep(3)}>Review booking ↗</button></div>}
        {step === 3 && <div className="booking-stage"><div className="review-summary"><span className="mono">YOUR REQUEST</span><b>{service}</b><span>Preferred time · {days[date].toLocaleDateString()} at {time} (Ghana GMT)</span><span>Fee · to confirm · {method}</span></div><p>We’ll confirm the slot and fee. This request does not charge you.</p><button className="button button-gold full-button" onClick={()=>setComplete(true)}>Request this booking ↗</button></div>}
        <p className="drawer-security">Your details stay with our team. No payment is taken in this demo flow.</p></>}
      {complete && <div className="booking-next"><div className="booking-success">✓</div><h3>Your request is ready for confirmation.</h3><p>We have not charged you. Our team will confirm the time, fee and payment details before the booking is final.</p><button className="button button-dark" onClick={()=>setDrawer(null)}>Back to exploring</button></div>}
      {drawer.type === 'account' && <><div className="account-tabs"><button className="active">Log in</button><button>Create account</button></div><form className="booking-form" onSubmit={e=>{e.preventDefault();toast('Account access will connect in a later build.')}}><label>Email<input type="email" required placeholder="you@example.com"/></label><label>Password<input type="password" required placeholder="Your password"/></label><button className="button button-dark">Continue ↗</button></form><p className="detail-caveat">Bookings, plan orders and downloads will appear here after account services are connected.</p></>}
    </div></aside></>
}

function App() {
  useMotion()
  const [route,setRoute]=useState(location.pathname.replace(/^\//,'')||'home')
  const navigate=page=>{history.pushState({},'',page==='home'?'/':`/${page}`);setRoute(page);scrollTo({top:0,behavior:'smooth'})}
  useEffect(()=>{const pop=()=>setRoute(location.pathname.replace(/^\//,'')||'home');addEventListener('popstate',pop);return()=>removeEventListener('popstate',pop)},[])
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [drawer, setDrawer] = useState(null)
  const [toastText, setToastText] = useState('')
  const [cart,setCart]=useState(()=>localStorage.getItem('rey-plan-cart')==='true')
  const [price, setPrice] = useState(250000)
  const [deposit, setDeposit] = useState(.2)
  const [months, setMonths] = useState(12)
  const [activeStep, setActiveStep] = useState(0)
  const toast = message => { setToastText(message); setTimeout(()=>setToastText(''),2500) }
  const filtered = listings.filter(item => (filter === 'all' || item.type === filter) && item.name.toLowerCase().includes(query.toLowerCase()))
  const money = value => `GHS ${Math.round(value).toLocaleString('en-GH')}`
  const balance = price * (1-deposit)
  useEffect(() => {
    const triggers = steps.map((_,i) => ScrollTrigger.create({ trigger: `.journey-step:nth-child(${i+1})`, start: 'top 58%', end:'bottom 58%', onEnter:()=>setActiveStep(i), onEnterBack:()=>setActiveStep(i) }))
    return () => triggers.forEach(t=>t.kill())
  }, [])
  const addToCart=()=>{setCart(true);localStorage.setItem('rey-plan-cart','true')}
  return <><div className="grain"/><Header onBook={()=>setDrawer({title:'Let’s talk it through.'})} onNavigate={navigate} cartCount={cart?1:0}/>{route!=='home'?<SitePage page={route} cart={cart} onRemoveCart={()=>{setCart(false);localStorage.removeItem('rey-plan-cart')}} onCheckout={()=>navigate('checkout')} onHome={()=>navigate('home')} onBook={title=>setDrawer({type:route==='account'?'account':undefined,title})} onOpen={setDrawer} onToast={toast}/>:<main id="home">
    <section className="hero dark-section"><LazyScene mode="hero"/><div className="hero-copy" data-reveal><p className="eyebrow"><i className="eyebrow-dot"/> GHANA · LAND WITH A CLEARER PATH</p><h1>Own land<br/>you can <em>stand on.</em></h1><p className="hero-sub">Land you can verify. Plans you can build.<br/>Advice you can trust.</p><div className="hero-actions"><a className="button button-gold" href="#properties">Browse verified land <span>↗</span></a><button className="text-link" onClick={()=>setDrawer({title:'Book a consultation'})}>Book a consultation <span>→</span></button></div></div><div className="hero-note mono"><span>05°42′ N · 00°12′ W</span><span>YOUR NEXT CHAPTER STARTS HERE</span></div><form className="search-panel" onSubmit={e=>{e.preventDefault();document.querySelector('#properties').scrollIntoView({behavior:'smooth'})}}><label className="search-field"><span>LOCATION</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="e.g. Prampram"/></label><label className="search-field"><span>BUDGET (GHS)</span><input placeholder="Any budget" inputMode="numeric"/></label><label className="search-field"><span>PLOT SIZE</span><select><option>Any size</option><option>70 × 100 ft</option><option>100 × 100 ft</option></select></label><button className="search-submit">Find your place <span>↗</span></button></form><button className="whatsapp-float" onClick={()=>setDrawer({title:'Talk it through with us.', eyebrow:'CONTACT DETAILS TO CONFIRM'})}><span className="wa-icon">↗</span><span>Have a question?<b>Talk to our team</b></span></button></section>
    <section className="trust-strip"><div className="trust-intro"><span className="stamp"><span className="stamp-ring">CHECKED WITH CARE · CHECKED WITH CARE · </span><b>✓</b></span><div><p className="eyebrow">A CLEARER WAY TO BUY</p><p>Every listing follows a<br/>documented review process.</p></div></div><div className="trust-item"><strong data-count>—</strong><span>Years of experience<small>CLIENT FIGURE PENDING</small></span></div><div className="trust-item"><strong data-count>—</strong><span>Plots placed<small>CLIENT FIGURE PENDING</small></span></div><div className="trust-credential"><span className="mini-seal">R</span><span>Registration &amp; licence details<small>TO BE CONFIRMED BY CLIENT</small></span></div></section>
    <section className="properties section-light featured" id="properties"><div className="section-heading" data-reveal><div><p className="eyebrow">LAND WITH A PAPER TRAIL</p><h2>Find your <em>ground.</em></h2></div><span className="arrow-link">Explore all properties ↗</span></div><div className="plot-reveal-wrap"><LazyScene mode="plot"/><span className="mono plot-reveal-label">TERRAIN → PARCEL GRID · SAMPLE VISUAL</span></div><div className="property-toolbar"><div className="filter-pills">{[['all','All places','03'],['land','Land','02'],['home','Homes','01']].map(([id,label,count])=><button key={id} className={`filter-pill ${filter===id?'active':''}`} onClick={()=>setFilter(id)}>{label} <span>{count}</span></button>)}</div><p className="mono muted">SAMPLE LISTINGS · DETAILS TO BE CONFIRMED</p></div><div className="property-window"><div className="property-track">{filtered.map(item=><PropertyCard key={item.name} item={item} onOpen={item=>setDrawer({type:item.type,title:item.title})} onToast={toast}/>)}</div></div><div className="verification-note"><span className="note-mark">i</span><p><b>What “under review” means</b> — A checklist can include a site plan, ownership documents, a Lands Commission search and seller authority. A review is not a guarantee of title.</p><a href="#journey">How it works ↗</a></div></section>
    <section className="journey dark-section" id="journey"><div className="journey-watermark">VERIFIED</div><div className="journey-heading" data-reveal><p className="eyebrow">GOOD QUESTIONS COME FIRST</p><h2>Seven steps.<br/><em>Clearer ground.</em></h2><p>Take your time. Ask questions. Make each check before you make a commitment.</p></div><div className="journey-list">{steps.map(([title,body,icon],i)=><article key={title} className={`journey-step ${activeStep===i?'active':''}`}><span className="step-number mono">0{i+1}</span><span className="step-symbol">{icon}</span><div><h3>{title}</h3><p>{body}</p></div><span className="step-status">{i===activeStep?'CHECK THIS':'CHECK'}</span></article>)}</div></section>
    <section className="services section-sand" id="services"><div className="section-heading" data-reveal><div><p className="eyebrow">GOOD ADVICE MOVES YOU FORWARD</p><h2>Bring us your <em>big picture.</em></h2></div><p className="heading-aside">Start with a conversation.<br/>Leave with a clearer next step.</p></div><div className="service-grid">{[['LAND BANKING','Make a plan','for your land.','Talk through location, timing and what you hope your investment can do.','45 MIN'],['DEVELOPMENT','Turn an idea','into a direction.','Explore your site, your goals and practical steps towards development.','60 MIN'],['DOCUMENTATION','Know what','you’re looking at.','Get help understanding the documentation and questions to take to your lawyer.','45 MIN']].map(([eyebrow,a,b,copy,duration],i)=><article className={`service-card ${i===1?'featured-service':''}`} key={eyebrow} data-reveal><span className="service-index mono">0{i+1} / {eyebrow}</span><div className={`service-icon service-icon-${i}`}><i/><i/><i/></div><h3>{a}<br/>{b}</h3><p>{copy}</p><div className="service-foot"><span className="mono">{duration} · PRICE TO CONFIRM</span><button className="service-book" onClick={()=>setDrawer({title:['Land banking consultation','Property development consultation','Documentation consultation'][i]})}>Book a conversation <span>↗</span></button></div></article>)}</div></section>
    <section className="plans dark-section" id="plans"><LazyScene mode="house"/><div className="plan-copy" data-reveal><p className="eyebrow">DRAW IT · PLAN IT · BUILD IT</p><h2>Good plans<br/>make room for <em>life.</em></h2><p>Explore thoughtful starting points for your build. Every plan needs local review and adaptation before construction.</p><div className="plan-filters"><label>Bedrooms<select><option>Any</option><option>2 bedrooms</option><option>3 bedrooms</option></select></label><label>Storeys<select><option>Any</option><option>Single storey</option><option>Two storey</option></select></label><label>Style<select><option>Any style</option><option>Contemporary</option><option>Courtyard</option></select></label></div><div className="plan-row"><span className="plan-thumb">R<span>01</span></span><div><p className="eyebrow">SAMPLE PLAN · 3 BED · SINGLE STOREY</p><h3>Courtyard home</h3><p className="mono small-muted">PDF · DWG · PRICE TO CONFIRM</p></div><button className="button button-outline" onClick={()=>setDrawer({type:'plan',title:'Courtyard home · 3 bedroom'})}>Explore plan ↗</button></div><a className="text-link plan-more" href="#plans">Browse building plans →</a></div></section>
    <section className="calculator section-light"><div className="calculator-intro" data-reveal><p className="eyebrow">PLAN YOUR NEXT STEP</p><h2>Make the numbers<br/>feel <em>possible.</em></h2><p>Explore a deposit and timeframe. Example only; final terms depend on the property and written agreement.</p><a href="#services" className="arrow-link">Talk through a payment plan ↗</a></div><div className="calculator-card" data-reveal><div className="calc-top"><span className="mono">PAYMENT PLAN EXPLORER</span><span className="calc-live">● LIVE ESTIMATE</span></div><label className="range-label"><span>Property price</span><output>{money(price)}</output></label><input type="range" min="50000" max="1000000" step="10000" value={price} onChange={e=>setPrice(+e.target.value)}/><div className="range-endpoints mono"><span>GHS 50K</span><span>GHS 1M</span></div><div className="calc-controls"><label>Deposit<select value={deposit} onChange={e=>setDeposit(+e.target.value)}>{[.2,.3,.4,.5].map(x=><option key={x} value={x}>{x*100}%</option>)}</select></label><label>Months<select value={months} onChange={e=>setMonths(+e.target.value)}>{[6,12,18,24].map(x=><option key={x}>{x}</option>)}</select></label></div><div className="calc-result"><div className="donut" style={{'--deposit':`${deposit*100}%`}}><span>MONTHLY<b>{money(balance/months)}</b></span></div><div className="calc-breakdown"><span>ESTIMATED DEPOSIT <b>{money(price*deposit)}</b></span><span>ESTIMATED BALANCE <b>{money(balance)}</b></span><small>Excludes fees, interest and other charges. Confirm terms with the seller.</small></div></div></div></section>
    <section className="testimonials dark-section"><div className="section-heading" data-reveal><div><p className="eyebrow">GOOD WORK TRAVELS BY WORD OF MOUTH</p><h2>People, then <em>places.</em></h2></div><span className="mono quote-note">TESTIMONIALS PENDING CLIENT APPROVAL</span></div><div className="quote-grid"><article className="quote-card" data-reveal><span className="quote-mark">“</span><p>Real client stories will live here once they have given permission.</p><div className="quote-person"><span className="quote-avatar">R</span><span><b>CLIENT STORY PENDING</b><small>NAME &amp; DETAILS TO BE CONFIRMED</small></span></div></article><div className="video-slot" data-reveal><button className="play-button">▷</button><span className="mono">VIDEO TESTIMONIAL · COMING SOON</span></div></div></section>
    <section className="learn section-sand"><div className="section-heading" data-reveal><div><p className="eyebrow">A LITTLE MORE KNOW-HOW</p><h2>Read the <em>landscape.</em></h2></div><span className="arrow-link">Visit the journal ↗</span></div><div className="learn-grid">{[['BUYING WELL · 06 MIN READ','Before you buy a plot: questions worth asking.','learn-map'],['PLANNING A BUILD · 04 MIN READ','From idea to site plan: a calmer first step.','learn-sun'],['BUILDING PLANS · 05 MIN READ','What a building plan set can tell you.','learn-lines']].map(([cat,title,art],i)=><a className="learn-card" key={cat} href={i===0?'#journey':i===1?'#payments':'#plans'} data-reveal><span className={`learn-art ${art}`}><i/><b>0{i+1}</b></span><span className="mono learn-category">{cat}</span><h3>{title}</h3><span className="learn-arrow">Read the guide ↗</span></a>)}</div></section>
    <section className="final-cta"><div className="cta-contours"/><p className="eyebrow">LET’S START WITH A GOOD QUESTION</p><h2>Your next chapter<br/>needs <em>good ground.</em></h2><button className="button button-ink" onClick={()=>setDrawer({title:'Let’s talk it through.'})}>Find your next step ↗</button><span className="cta-watermark">REY</span></section>
  </main>}<footer className="site-footer dark-section"><div className="footer-top"><a className="footer-brand" href="#home" onClick={e=>{e.preventDefault();navigate('home')}}>REY<span>LANDS</span><small>&amp; PROPERTIES</small></a><div className="footer-message"><p className="eyebrow">GROUNDING GOOD IDEAS</p><p>Land you can verify.<br/>Plans you can build.<br/>Advice you can trust.</p></div><div className="footer-links"><div><span className="mono">EXPLORE</span><button onClick={()=>navigate('properties')}>Land &amp; homes</button><button onClick={()=>navigate('plans')}>Building plans</button><button onClick={()=>navigate('services')}>Consultations</button><button onClick={()=>navigate('account')}>Your account</button></div><div><span className="mono">SAY HELLO</span><a href="https://www.tiktok.com/">TikTok ↗</a><a href="https://www.instagram.com/">Instagram ↗</a><button onClick={()=>navigate('contact')}>Contact the team</button></div><div><span className="mono">THE DETAILS</span><button onClick={()=>navigate('privacy')}>Privacy policy · draft</button><button onClick={()=>navigate('terms')}>Terms · draft</button><button onClick={()=>navigate('admin')}>Team concept</button></div></div></div><div className="footer-bottom" id="footer-note"><span>© 2026 REY LANDS &amp; PROPERTIES</span><span>MADE WITH CARE IN GHANA</span><a href="#home" onClick={e=>{e.preventDefault();navigate('home')}}>BACK TO TOP ↑</a></div></footer>
    <BookingDrawer drawer={drawer} setDrawer={setDrawer} toast={toast} onAddCart={addToCart}/>{toastText&&<div className="toast" role="status">{toastText}</div>}
  </>
}

createRoot(document.getElementById('root')).render(<App />)
