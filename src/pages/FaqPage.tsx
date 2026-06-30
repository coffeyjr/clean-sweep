import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PublicHeader } from '../components/PublicHeader';
import { PublicFooter } from '../components/PublicFooter';
import { Reveal } from '../components/Reveal';

const faqs = [
  {
    q: 'How does the request process work?',
    a: 'Submit your request online and we will follow up within one business day. We confirm details, complete any needed onsite evaluation, and then lock in your cleaning date.'
  },
  {
    q: 'How is my service scope confirmed?',
    a: 'We review your request and confirm service details after review and onsite evaluation when needed.'
  },
  {
    q: 'When is onsite evaluation required?',
    a: 'Onsite evaluation may be required for first-time or one-time requests, and may be skipped for established recurring clients. If needed, we will schedule it directly with you.'
  },
  {
    q: 'Why do I need to approve and sign before service?',
    a: 'Final approval and signature confirms scope, scheduling, and service terms before we proceed. This protects both you and the owner.'
  },
  {
    q: 'Can I reschedule after I approve and sign?',
    a: 'Once final approval is signed, date/time changes are locked in the manage link. If you need a change after signing, contact us directly.'
  },
  {
    q: 'How do I reschedule or cancel before approval?',
    a: 'Use your Manage Booking link to reschedule, add notes, or cancel. We ask for at least 24 hours notice for cancellations.'
  },
  {
    q: 'Will I receive status updates?',
    a: 'Yes. You will receive email updates as your request moves through each stage, including approval, confirmation, in-progress, and completion.'
  },
  {
    q: 'Do you offer recurring cleanings?',
    a: 'Yes. You can request weekly, bi-weekly, monthly, bi-monthly, or quarterly recurring service.'
  },
  {
    q: 'What payment methods do you accept?',
    a: 'Most clients pay by cash or check at the time of service.'
  },
  {
    q: 'Do you service both Greene and Washington County?',
    a: 'Yes. We prioritize Greene County and also service Washington County communities by request.'
  },
  {
    q: 'When can I request service?',
    a: 'Requests are scheduled Monday through Friday, 8:00 AM to 5:00 PM. New requests require at least 72 hours notice.'
  },
  {
    q: 'Do I need to be home during the cleaning?',
    a: 'Not necessarily. Many clients provide a lockbox or entry code. We confirm access instructions before the appointment.'
  },
  {
    q: 'What supplies do you bring?',
    a: 'We bring supplies and can note product sensitivities and pet details in your request so your service is tailored to your home.'
  }
];

export const FaqPage = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <PublicHeader />
      <main className="home-page flex-1 pb-20 md:pb-0">

        {/* ── Hero ───────────────────────────────────────────────── */}
        <section className="home-section">
          <div className="home-shell mx-auto max-w-6xl px-6 pt-12 pb-16">
            <Reveal>
              <div className="home-about-card">
                <div className="home-about-copy">
                  <p className="home-kicker">FAQ</p>
                  <h1 className="home-section-title text-4xl font-semibold text-ink md:text-5xl">
                    Answers to common questions
                  </h1>
                  <p className="home-section-text mt-4 text-lg text-slate-600">
                    Everything you need to know about scheduling, supplies, and what to expect before,
                    during, and after your visit.
                  </p>
                  <div className="mt-8 flex flex-wrap gap-4">
                    <Link to="/book" className="button">
                      Request a cleaning
                    </Link>
                    <a href="tel:+14234701429" className="button-outline">
                      Call us
                    </a>
                  </div>
                </div>
                <div className="home-about-image max-h-72">
                  <img
                    src="/cleaning-pictures/623175908_122109863589206845_3046129577679144930_n.jpg"
                    alt="Bedroom refreshed and cared for after cleaning"
                    className="h-72 w-full object-cover"
                    loading="eager"
                  />
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── FAQ accordion ──────────────────────────────────────── */}
        <section className="home-section">
          <div className="home-shell mx-auto max-w-6xl px-6 py-10">
            <div className="home-faq-layout">
              <Reveal className="home-faq-sticky">
                <div className="home-faq-intro">
                  <p className="home-kicker">FAQs</p>
                  <h2 className="home-section-title text-3xl font-semibold text-ink">
                    Common questions
                  </h2>
                  <div className="home-contact-card">
                    <p>Have a question not answered here?</p>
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
                    <Reveal key={item.q} delay={index * 40}>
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
                  <p className="home-kicker">Ready to get started?</p>
                  <h2 className="home-section-title text-3xl font-semibold text-ink">
                    Let&apos;s make your home shine
                  </h2>
                  <p className="mt-4 text-base leading-7 text-slate-700">
                    Submit your request in minutes. We&apos;ll follow up within one business day to
                    confirm details, scope, and scheduling.
                  </p>
                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    {[
                      'Simple online request',
                      'Fast follow-up',
                      'Tailored to your home',
                      'Recurring or one-time'
                    ].map((item) => (
                      <div key={item} className="home-quote-chip">{item}</div>
                    ))}
                  </div>
                  <Link to="/book" className="button mt-7">
                    Request a Cleaning
                  </Link>
                  <p className="mt-4 text-sm text-slate-500">
                    Or call/text{' '}
                    <a href="tel:+14234701429" className="font-medium text-brand-700 hover:underline">
                      (423) 470-1429
                    </a>
                  </p>
                </div>
              </Reveal>
              <Reveal delay={80} className="home-quote-image">
                <img
                  src="/cleaning-pictures/619536859_122109863397206845_4754482213750700177_n.jpg"
                  alt="Bright kitchen counters after cleaning"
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
