import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { PublicHeader } from '../components/PublicHeader';
import { PublicFooter } from '../components/PublicFooter';
import { Reveal } from '../components/Reveal';

const testimonials = [
  {
    name: 'Rehea Hensley',
    quote:
      'I am thankful to have a godly, Christian woman who is trustworthy to come into my home and clean when I simply don’t have the time. Pricing is competitive, and my house looks amazing!'
  },
  {
    name: 'Amanda Wright',
    quote:
      'Absolutely the best experience. Dependable and trustworthy. We have 4 dogs and 8 cats, and Clean Sweep treated them like family. Reasonable prices for excellent work. Highly recommend. Get your appointment today. I am already scheduled every two weeks for cleaning. Clean Sweep will book up fast!'
  }
];

export const HomePage = () => {
  const [showScrollTop, setShowScrollTop] = useState(false);
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 420);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PublicHeader />
      <main className="flex-1">
        <section id="top" className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-brand-50 via-white to-brand-100" />
          <div className="relative mx-auto grid max-w-6xl gap-10 px-6 py-20 md:grid-cols-[1.2fr_0.8fr]">
            <Reveal>
              <p className="mb-4 inline-flex items-center rounded-full border border-brand-100 bg-white/80 px-4 py-1 text-xs font-semibold text-brand-700">
                <span className="mr-2 inline-flex h-2 w-2 rounded-full bg-brand-500" />
                Locally owned | Fully insured
              </p>
              <h1 className="font-display text-4xl text-ink md:text-5xl">
                A refreshingly clean home, without the hassle.
              </h1>
              <p className="mt-3 font-display text-2xl text-brand-700">
                Dust Bunnies Don&apos;t Have A Prayer
              </p>
              <p className="mt-4 text-lg text-slate-600">
                Christian-owned and faith-driven, we provide dependable house cleaning with integrity, care, and
                excellence. We treat every home as a blessing and every client with respect.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link to="/book" className="button">
                  Book a Cleaning
                </Link>
                <Link to="/services" className="button-outline">
                  View Services
                </Link>
              </div>
              <div className="mt-8 flex flex-wrap gap-6 text-sm text-slate-600">
                <div>
                  <p className="text-2xl font-semibold text-ink">250+</p>
                  <p>Homes cleaned monthly</p>
                </div>
                <div>
                  <p className="text-2xl font-semibold text-ink">4.9★</p>
                  <p>Average customer rating</p>
                </div>
                <div>
                  <p className="text-2xl font-semibold text-ink">48hr</p>
                  <p>Fast booking turnaround</p>
                </div>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <div className="card p-6 md:p-8">
                <h2 className="text-xl font-semibold text-ink">Today&apos;s featured checklist</h2>
                <ul className="mt-4 space-y-3 text-sm text-slate-600">
                  <li>Kitchen appliance wipe-down + stovetop polish</li>
                  <li>Bathroom disinfect + mirror shine</li>
                  <li>Floors vacuumed &amp; mopped</li>
                  <li>Dusting on all reachable surfaces</li>
                  <li>Fresh linen folding</li>
                </ul>
                <div className="mt-6 rounded-xl bg-brand-700 p-4 text-sm text-white">
                  Recurring clients get priority scheduling and 10% off.
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="relative overflow-hidden bg-white">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(134,170,96,0.18),_transparent_60%)]" />
          <div className="absolute -right-24 top-6 h-48 w-48 rounded-full bg-brand-50 blur-3xl" />
          <div className="relative mx-auto max-w-6xl px-6 py-12">
            <div className="rounded-[28px] border border-brand-100 bg-gradient-to-r from-white via-brand-50/50 to-white p-6 shadow-soft">
              <div className="grid gap-4 md:grid-cols-2">
                {[
                  {
                    title: 'Fully insured',
                    copy: 'Coverage and care for every visit.',
                    icon: (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path
                          d="M12 3L19 6V11.5C19 16 15.9 19.7 12 21C8.1 19.7 5 16 5 11.5V6L12 3Z"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M9 12L11 14L15 10"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )
                  },
                  {
                    title: 'Locally owned',
                    copy: 'Greeneville roots, neighbor-first service.',
                    icon: (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path
                          d="M4 10L12 4L20 10V20H4V10Z"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M9 20V13H15V20"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )
                  },
                  {
                    title: 'Eco-friendly',
                    copy: 'Safer products for families and pets.',
                    icon: (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path
                          d="M5 14C5 8 10 5 19 5C19 14 16 19 10 19C7 19 5 17 5 14Z"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M9 15C10.5 13 13 11 16 10"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                        />
                      </svg>
                    )
                  },
                  {
                    title: 'Vetted team',
                    copy: 'Respectful, detail-driven professionals.',
                    icon: (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path
                          d="M8 8.5C8 6.6 9.6 5 11.5 5C13.4 5 15 6.6 15 8.5C15 10.4 13.4 12 11.5 12C9.6 12 8 10.4 8 8.5Z"
                          stroke="currentColor"
                          strokeWidth="1.6"
                        />
                        <path
                          d="M4 19C5.6 16.6 8.2 15 11.5 15C14.8 15 17.4 16.6 19 19"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                        />
                        <path
                          d="M18 7L19.5 8.5L22 6"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )
                  }
                ].map((item, index) => (
                  <Reveal key={item.title} delay={index * 80}>
                    <div className="group flex items-center gap-3 rounded-2xl border border-brand-100 bg-white/80 px-4 py-4 shadow-soft transition hover:-translate-y-0.5 hover:border-brand-200">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-brand-700/10 text-brand-700">
                        {item.icon}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-ink">{item.title}</p>
                        <p className="mt-1 text-xs text-slate-600">{item.copy}</p>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="relative overflow-hidden bg-slate-50">
          <div className="absolute inset-0 bg-[linear-gradient(120deg,_rgba(1,54,98,0.05)_0%,_transparent_35%,_rgba(134,170,96,0.08)_70%)]" />
          <div className="absolute -left-20 top-10 h-64 w-64 rounded-full bg-brand-100/70 blur-3xl" />
          <div className="relative mx-auto max-w-6xl px-6 py-16">
            <Reveal>
              <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <div>
                  <h2 className="section-title">How it works</h2>
                  <p className="mt-3 text-slate-600">
                    A simple, three-step process designed to be quick and stress-free.
                  </p>
                </div>
                <Link to="/book" className="button-outline">
                  Book now
                </Link>
              </div>
            </Reveal>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {[
                {
                  step: '01',
                  title: 'Book online',
                  copy: 'Choose your service, date, and preferences in minutes.'
                },
                {
                  step: '02',
                  title: 'We confirm',
                  copy: 'We follow up within one business day to finalize details.'
                },
                {
                  step: '03',
                  title: 'Enjoy a reset',
                  copy: 'Arrive to a polished, refreshed home you can feel.'
                }
              ].map((item, index) => (
                <Reveal key={item.step} delay={index * 90}>
                  <div className="relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-6 shadow-soft transition hover:-translate-y-1 hover:shadow-xl">
                    <div className="absolute right-0 top-0 text-7xl font-semibold text-brand-200/50">
                      {item.step}
                    </div>
                    <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brand-600">{item.step}</p>
                    <h3 className="mt-4 text-lg font-semibold text-ink">{item.title}</h3>
                    <p className="mt-3 text-sm text-slate-600">{item.copy}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-white">
          <div className="mx-auto max-w-6xl px-6 py-16">
            <Reveal>
              <h2 className="section-title">What neighbors are saying</h2>
            </Reveal>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {testimonials.map((item, index) => (
                <Reveal key={item.name} delay={index * 80}>
                  <div className="card p-6">
                    <p className="text-sm text-slate-600">“{item.quote}”</p>
                    <p className="mt-4 text-sm font-semibold text-ink">{item.name}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-brand-700">
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-6 py-16 md:flex-row md:items-center md:justify-between">
            <Reveal>
              <div>
                <h2 className="font-display text-3xl text-white">Ready for a cleaner space?</h2>
                <p className="mt-3 text-brand-100">
                  Book online in minutes. We will follow up within one business day to confirm your appointment.
                </p>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <Link
                to="/book"
                className="inline-flex items-center justify-center rounded-xl bg-white px-5 py-3 text-sm font-semibold text-brand-700 transition hover:bg-brand-50"
              >
                Book your cleaning
              </Link>
            </Reveal>
          </div>
        </section>
      </main>
      <PublicFooter />

      <button
        type="button"
        aria-label="Back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className={`fixed bottom-6 right-6 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full border border-brand-200 bg-white text-brand-700 shadow-lg transition ${
          showScrollTop ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
        }`}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 5L5 12M12 5L19 12M12 5V19"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  );
};
