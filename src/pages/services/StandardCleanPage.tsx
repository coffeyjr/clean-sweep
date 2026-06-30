import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PublicHeader } from '../../components/PublicHeader';
import { PublicFooter } from '../../components/PublicFooter';
import { Reveal } from '../../components/Reveal';

const faqs = [
  {
    q: 'How often should I schedule a standard clean?',
    a: 'Most recurring clients schedule weekly or bi-weekly visits to keep the home consistently maintained between visits.'
  },
  {
    q: 'Do I need to be home during the cleaning?',
    a: 'Not required. You can provide entry instructions ahead of time and we\'ll follow your access notes exactly.'
  },
  {
    q: 'Can I add inside oven or fridge cleaning?',
    a: 'Yes — those are available as add-ons and can be included when we review your service request.'
  }
];

export const StandardCleanPage = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <PublicHeader />
      <main className="home-page flex-1 pb-20 md:pb-0">

        {/* ── Hero ───────────────────────────────────────────────── */}
        <section className="home-section">
          <div className="home-shell mx-auto max-w-6xl px-6 pt-12 pb-52">
            <Reveal>
              <div className="home-about-card">
                <div className="home-about-copy">
                  <p className="home-kicker">Standard Clean</p>
                  <div className="mb-5 inline-flex">
                    <span className="rounded-full border border-amber-200 bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-amber-800">
                      Most Popular
                    </span>
                  </div>
                  <h1 className="home-section-title text-4xl font-semibold text-ink md:text-5xl">
                    Reliable upkeep for busy schedules
                  </h1>
                  <p className="home-section-text mt-4 text-lg text-slate-600">
                    Designed for routine upkeep. We keep kitchens, baths, and living areas consistently refreshed between
                    visits — so your home always feels cared for.
                  </p>
                  <div className="mt-8 flex flex-wrap gap-4">
                    <Link to="/book?service=Standard%20Clean" className="button">
                      Request a cleaning
                    </Link>
                    <Link to="/services" className="button-outline">
                      Compare services
                    </Link>
                  </div>
                </div>
                <div className="home-about-image max-h-72">
                  <img
                    src="/cleaning-pictures/622586180_122109863535206845_4916570674263455330_n.jpg"
                    alt="Kitchen surfaces cleaned during standard service"
                    className="h-72 w-full object-cover"
                    loading="lazy"
                  />
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── What's included (why-band) ─────────────────────────── */}
        <section className="home-section home-section--why">
          <div className="home-shell home-shell--wide mx-auto py-12">
            <div className="home-why-band">
              <Reveal>
                <div className="home-why-head">
                  <p className="home-kicker home-kicker--light">What&apos;s included</p>
                  <h2 className="home-why-title">Every room, every time</h2>
                </div>
              </Reveal>
              <div className="home-feature-grid home-feature-grid--band">
                {[
                  {
                    title: 'Bedrooms & living areas',
                    copy: 'All surfaces dusted, furniture wiped, floors vacuumed throughout.',
                    icon: '/Website Icons/icons8-sofa-96.png'
                  },
                  {
                    title: 'Bathrooms',
                    copy: 'Toilet, shower/tub, sinks, mirrors, and floors — sanitized and detailed.',
                    icon: '/Website Icons/icons8-inspection-96.png'
                  },
                  {
                    title: 'Kitchen',
                    copy: 'Counters wiped, appliance exteriors cleaned, floors vacuumed and mopped.',
                    icon: '/Website Icons/icons8-home-96.png'
                  },
                  {
                    title: 'Tailored to you',
                    copy: 'Pet counts, product sensitivities, and access notes captured before every visit.',
                    icon: '/Website Icons/icons8-person-96.png'
                  }
                ].map((item, index) => (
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
                  ['2–3 hrs', 'Typical visit length'],
                  ['Weekly / Bi-weekly', 'Most common schedule'],
                  ['72 hrs', 'Typical scheduling notice'],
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

        {/* ── Add-ons ────────────────────────────────────────────── */}
        <section className="home-section">
          <div className="home-shell mx-auto max-w-6xl px-6 py-14">
            <div className="grid gap-8 md:grid-cols-2">
              <Reveal>
                <div>
                  <p className="home-kicker">Optional add-ons</p>
                  <h2 className="home-section-title text-2xl font-semibold text-ink">
                    Customize your visit
                  </h2>
                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    Add any of these extras when you submit your request and we&apos;ll include them in your confirmed scope.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {['Inside Oven', 'Inside Fridge', 'Interior Windows', 'Laundry Fold', 'Pet Hair Treatment'].map((addon) => (
                      <span
                        key={addon}
                        className="rounded-full border border-brand-200 bg-white px-4 py-1.5 text-sm font-medium text-brand-700 shadow-sm"
                      >
                        {addon}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
              <Reveal delay={100}>
                <div>
                  <p className="home-kicker">Before you book</p>
                  <h2 className="home-section-title text-2xl font-semibold text-ink">
                    A few things to have ready
                  </h2>
                  <ul className="mt-5 space-y-4">
                    {[
                      { text: 'Share pet counts and home access notes', icon: '/Website Icons/icons8-person-96.png' },
                      { text: 'Note any product sensitivities', icon: '/Website Icons/icons8-eco-96.png' },
                      { text: 'Choose your preferred day and time window', icon: '/Website Icons/icons8-calendar-96.png' }
                    ].map((item, index, arr) => (
                      <li key={item.text} className="relative flex items-start gap-3">
                        {index !== arr.length - 1 ? (
                          <span className="absolute left-4 top-10 h-7 w-px bg-brand-200" aria-hidden="true" />
                        ) : null}
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-700/10">
                          <img src={item.icon} alt="" className="h-4 w-4" />
                        </span>
                        <span className="pt-1 text-sm text-slate-700">{item.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ── Testimonial ────────────────────────────────────────── */}
        <section className="home-section">
          <div className="home-shell mx-auto max-w-6xl px-6 pb-14">
            <Reveal>
              <div className="home-review-card home-review-card--large p-8 shadow-soft">
                <p className="text-3xl font-semibold leading-none text-ink">&ldquo;</p>
                <p className="home-review-text mt-4 text-base text-slate-700">
                  Our home stays fresh week to week, and the kitchen and bathrooms always look spotless. Having the same
                  team who knows our preferences makes a huge difference.
                </p>
                <div className="home-review-meta mt-6">
                  <p className="text-sm tracking-[0.2em] text-[#86AA60]">★★★★★</p>
                  <p className="home-review-name mt-1 text-sm font-semibold uppercase tracking-[0.06em] text-ink">
                    Standard Clean Client
                  </p>
                  <p className="home-review-town text-xs text-slate-500">Greeneville, TN</p>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── FAQ ────────────────────────────────────────────────── */}
        <section className="home-section">
          <div className="home-shell mx-auto max-w-6xl px-6 py-10">
            <div className="home-faq-layout">
              <Reveal>
                <div className="home-faq-intro">
                  <p className="home-kicker">FAQs</p>
                  <h2 className="home-section-title text-3xl font-semibold text-ink">Common questions</h2>
                  <div className="home-contact-card">
                    <p>Ready to get started with recurring service?</p>
                    <a href="tel:+14234701429" className="home-contact-pill">
                      <span className="home-contact-pill__icon" aria-hidden="true">
                        <img src="/Website Icons/icons8-call-96.png" alt="" />
                      </span>
                      (423) 470-1429
                    </a>
                  </div>
                </div>
              </Reveal>
              <div className="home-faq-list">
                {faqs.map((item, index) => {
                  const isOpen = openFaq === index;
                  return (
                    <Reveal key={item.q} delay={index * 70}>
                      <div className={`home-faq-item ${isOpen ? 'home-faq-item--open' : ''}`}>
                        <button
                          type="button"
                          className="home-faq-trigger"
                          onClick={() => setOpenFaq(isOpen ? null : index)}
                          aria-expanded={isOpen}
                        >
                          <span>{item.q}</span>
                          <span className="home-faq-plus" aria-hidden="true">
                            <img
                              src="/Website Icons/icons8-plus-96.png"
                              alt=""
                              className="home-faq-plus__img home-faq-plus__img--default"
                            />
                            <img
                              src="/Website Icons/icons8-plus-active-96.png"
                              alt=""
                              className="home-faq-plus__img home-faq-plus__img--active"
                            />
                          </span>
                        </button>
                        <div className={`home-faq-answer ${isOpen ? 'home-faq-answer--open' : ''}`}>
                          <p>{item.a}</p>
                        </div>
                      </div>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ── CTA ────────────────────────────────────────────────── */}
        <section className="home-section">
          <div className="home-shell mx-auto max-w-6xl px-6 py-14">
            <div className="home-quote-layout">
              <Reveal>
                <div className="home-quote-card">
                  <p className="home-kicker">Request service</p>
                  <h2 className="home-section-title text-3xl font-semibold text-ink">
                    Ready for a consistently clean home?
                  </h2>
                  <p className="mt-4 text-base leading-7 text-slate-700">
                    Submit your request in minutes. We&apos;ll follow up within one business day to confirm your schedule,
                    scope, and preferences.
                  </p>
                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    {[
                      'Weekly or bi-weekly visits',
                      'Eco-friendly supplies included',
                      'Preferences saved visit to visit',
                      'Same dependable team'
                    ].map((item) => (
                      <div key={item} className="home-quote-chip">{item}</div>
                    ))}
                  </div>
                  <Link to="/book?service=Standard%20Clean" className="button mt-7">
                    Request a Cleaning
                  </Link>
                </div>
              </Reveal>
              <Reveal delay={80} className="home-quote-image">
                <img
                  src="/cleaning-pictures/619536859_122109863397206845_4754482213750700177_n.jpg"
                  alt="Kitchen after standard cleaning service"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="home-guarantee-card">
                  <h3>
                    <span className="home-guarantee-card__icon" aria-hidden="true">
                      <img src="/Website Icons/icons8-check-96.png" alt="" />
                    </span>
                    <span>100% satisfaction guarantee</span>
                  </h3>
                  <p>Your satisfaction is our top priority. We stand behind every visit with dependable, detail-driven service.</p>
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
