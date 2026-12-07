import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PublicHeader } from '../components/PublicHeader';
import { PublicFooter } from '../components/PublicFooter';
import { Reveal } from '../components/Reveal';
import { PageSEO } from '../components/PageSEO';

const serviceCards = [
  {
    title: 'Standard Clean',
    copy: 'Consistent weekly or bi-weekly upkeep for busy homes.',
    link: '/services/standard-clean',
    image: '/cleaning-pictures/622413855_122109863439206845_4595286165246643990_n.jpg',
    icon: '/Website Icons/icons8-home-96.png',
    badge: 'Most popular'
  },
  {
    title: 'Deep Clean',
    copy: 'Top-to-bottom reset for buildup and high-detail areas.',
    link: '/services/deep-clean',
    image: '/cleaning-pictures/623175908_122109863589206845_3046129577679144930_n.jpg',
    icon: '/Website Icons/icons8-sofa-96.png',
    badge: null
  },
  {
    title: 'Move In/Out',
    copy: 'Handoff-ready cleaning for transitions and turnovers.',
    link: '/services/move-in-out',
    image: '/cleaning-pictures/624574362_122109863673206845_2934742125102456133_n.jpg',
    icon: '/Website Icons/icons8-vacuum-96.png',
    badge: null
  },
  {
    title: 'Office Refresh',
    copy: 'Professional upkeep that keeps workspaces polished and ready.',
    link: '/services/office-refresh',
    image: '/cleaning-pictures/622716550_122109863481206845_8420345369354552748_n.jpg',
    icon: '/Website Icons/icons8-office-96.png',
    badge: null
  }
];

const addOns = ['Inside Oven', 'Inside Fridge', 'Interior Windows', 'Laundry Fold', 'Pet Hair Treatment'];

const alwaysIncluded = [
  {
    title: 'Eco-friendly supplies',
    copy: 'We bring everything needed. Product sensitivities and pet notes are captured before every visit.',
    icon: '/Website Icons/icons8-eco-96.png'
  },
  {
    title: 'Confirmed arrival window',
    copy: 'We lock in your time window upfront and send status updates so you always know when to expect us.',
    icon: '/Website Icons/icons8-calendar-96.png'
  },
  {
    title: 'Tailored to your home',
    copy: 'Your preferences, priorities, and home notes carry over visit to visit for consistent, personal care.',
    icon: '/Website Icons/icons8-person-96.png'
  },
  {
    title: 'Respectful care',
    copy: 'Pets, belongings, and your space are treated with the same care and attention every single time.',
    icon: '/Website Icons/icons8-security-shield-96.png'
  }
];

export const ServicesPage = () => {
  const mobileServicesRef = useRef<HTMLDivElement>(null);
  const [activeMobileService, setActiveMobileService] = useState(0);

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <PageSEO
        title="Cleaning Services"
        description="Standard, deep, move-in/out, and office cleaning in Greene County, TN. Every visit includes eco-friendly supplies, confirmed arrival windows, and care tailored to your home."
        path="/services"
      />
      <PublicHeader />
      <main id="main-content" className="home-page flex-1 pb-20 md:pb-0">

        {/* ── Hero ───────────────────────────────────────────────── */}
        <section className="home-section">
          <div className="home-shell mx-auto max-w-6xl px-6 pt-12 pb-16">
            <Reveal>
              <div className="home-about-card">
                <div className="home-about-copy">
                  <p className="home-kicker">Services</p>
                  <h1 className="home-section-title text-4xl font-semibold text-ink md:text-5xl">
                    Cleaning built around your home
                  </h1>
                  <p className="home-section-text mt-4 text-lg text-slate-600">
                    From recurring upkeep to deep resets and move-out refreshes, every visit is tailored to your
                    space and schedule.
                  </p>
                  <div className="mt-8 flex flex-wrap gap-4">
                    <Link to="/book" className="button">
                      Request a cleaning
                    </Link>
                    <a href="#services" className="button-outline">
                      View services
                    </a>
                  </div>
                </div>
                <div className="home-about-image max-h-72">
                  <img
                    src="/cleaning-pictures/622586180_122109863535206845_4916570674263455330_n.jpg"
                    alt="Kitchen surfaces wiped down and polished after a cleaning"
                    className="h-72 w-full object-cover"
                    loading="eager"
                  />
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── Service tiles ──────────────────────────────────────── */}
        <section id="services" className="home-section">
          <div className="home-shell mx-auto max-w-6xl px-6 pb-14">
            <Reveal>
              <div className="home-services-top">
                <p className="home-kicker">What we offer</p>
                <h2 className="home-section-title mt-2 text-3xl font-medium text-ink">
                  Four services, one dependable team
                </h2>
              </div>
            </Reveal>
            <div
              ref={mobileServicesRef}
              className="home-services-grid home-services-grid--tiles"
              onScroll={(event) => {
                const el = event.currentTarget;
                if (window.innerWidth > 900) return;
                const index = Math.round(el.scrollLeft / (el.clientWidth || 1));
                if (index !== activeMobileService) setActiveMobileService(index);
              }}
            >
              {serviceCards.map((item, index) => (
                <Reveal key={item.title} delay={index * 80}>
                  <Link to={item.link} className="home-service-tile">
                    <div className="home-service-media">
                      <img src={item.image} alt={item.title} className="h-full w-full object-cover" loading="lazy" decoding="async" />
                      <span className="home-service-media__badge" aria-hidden="true">
                        <img src={item.icon} alt="" className="home-service-media__badge-icon" />
                      </span>
                      {item.badge ? (
                        <span className="absolute bottom-3 left-3 rounded-full border border-accent-200 bg-accent-50/95 px-2.5 py-1 text-[11px] font-semibold text-accent-deep shadow-sm">
                          {item.badge}
                        </span>
                      ) : null}
                    </div>
                    <div className="home-service-body">
                      <h3 className="home-service-title font-medium leading-tight text-ink">{item.title}</h3>
                      <p className="mt-1 text-sm text-slate-500">{item.copy}</p>
                    </div>
                    <div className="home-service-link">
                      <span>Learn more</span>
                      <span className="home-service-link-arrow" aria-hidden="true">
                        <img
                          src="/Website Icons/icons8-arrow-96.png"
                          alt=""
                          className="home-service-link-arrow__img home-service-link-arrow__img--default"
                        />
                        <img
                          src="/Website Icons/icons8-arrow-hover-96.png"
                          alt=""
                          className="home-service-link-arrow__img home-service-link-arrow__img--hover"
                        />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
            <div className="home-services-dots" aria-label="Service cards">
              {serviceCards.map((item, index) => (
                <button
                  key={`dot-${item.title}`}
                  type="button"
                  onClick={() => {
                    const container = mobileServicesRef.current;
                    if (!container || window.innerWidth > 900) return;
                    container.scrollTo({ left: container.clientWidth * index, behavior: 'smooth' });
                  }}
                  className={`home-services-dot ${activeMobileService === index ? 'home-services-dot--active' : ''}`}
                  aria-label={`Show service ${index + 1}`}
                />
              ))}
            </div>

            {/* Add-ons strip */}
            <Reveal delay={120}>
              <div className="mt-8 rounded-2xl border border-brand-200 bg-gradient-to-r from-brand-700/[0.04] to-[#86AA60]/[0.08] p-5 shadow-soft">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-brand-300 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-brand-700">
                    Optional Add-ons
                  </span>
                  {addOns.map((addon) => (
                    <span
                      key={addon}
                      className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700"
                    >
                      {addon}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── What's always included ─────────────────────────────── */}
        <section className="home-section home-section--why">
          <div className="home-shell home-shell--wide mx-auto py-12">
            <div className="home-why-band">
              <Reveal>
                <div className="home-why-head">
                  <p className="home-kicker home-kicker--light">Every visit</p>
                  <h2 className="home-why-title">What you can count on every time</h2>
                </div>
              </Reveal>
              <div className="home-feature-grid home-feature-grid--band">
                {alwaysIncluded.map((item, index) => (
                  <Reveal key={item.title} delay={index * 80}>
                    <div className="home-feature-card home-feature-card--light">
                      <div className="home-feature-badge">
                        <img src={item.icon} alt="" className="home-feature-badge__image" />
                      </div>
                      <p className="text-lg font-semibold text-ink">{item.title}</p>
                      <p className="mt-3 text-sm leading-7 text-slate-600">{item.copy}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
              <div className="home-why-stats">
                {[
                  ['72 hrs', 'Typical notice for new requests'],
                  ['Mon–Fri', '8 AM – 5 PM service windows'],
                  ['1 day', 'Average follow-up time'],
                  ['5.0 ★', 'Customer rating']
                ].map(([value, label]) => (
                  <div key={label} className="home-why-stat">
                    <strong>{value}</strong>
                    <span>{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── CTA ───────────────────────────────────────────────── */}
        <section className="home-section">
          <div className="home-shell mx-auto max-w-6xl px-6 py-14">
            <div className="home-quote-layout">
              <Reveal>
                <div className="home-quote-card">
                  <p className="home-kicker">Ready to get started?</p>
                  <h2 className="home-section-title text-3xl font-semibold text-ink">
                    Request a cleaning today
                  </h2>
                  <p className="mt-4 text-base leading-7 text-slate-700">
                    Send your request in minutes and we&apos;ll follow up within one business day to confirm details,
                    scope, and scheduling.
                  </p>
                  <ul className="home-quote-checklist">
                    {[
                      'Simple online request',
                      'Fast follow-up',
                      'Tailored to your home',
                      'Recurring or one-time'
                    ].map((item) => (
                      <li key={item}>
                        <img src="/Website Icons/icons8-check-96.png" alt="" aria-hidden="true" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <Link to="/book" className="button mt-7">
                    Request a cleaning
                  </Link>
                  <p className="mt-4 text-sm text-slate-500">Or call/text <a href="tel:+14234701429" className="font-medium text-brand-700 hover:underline">(423) 470-1429</a>.</p>
                </div>
              </Reveal>
              <Reveal delay={80} className="home-quote-image">
                <img
                  src="/cleaning-pictures/622355956_122109863631206845_32578564772782742_n.jpg"
                  alt="Rise and Shine team cleaning a bright home"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="home-guarantee-card">
                  <h3>
                    <span className="home-guarantee-card__icon" aria-hidden="true">
                      <img src="/Website Icons/icons8-check-96.png" alt="" />
                    </span>
                    <span>100% satisfaction guarantee</span>
                  </h3>
                  <p>Not satisfied? Let us know within 24 hours and we'll come back to make it right — at no charge.</p>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

      </main>
      <PublicFooter />
    </div>
  );
};
