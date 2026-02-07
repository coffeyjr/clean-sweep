import { Link, useLocation } from 'react-router-dom';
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

const faqs = [
  {
    q: 'Do I need to be home during the cleaning?',
    a: 'Not at all. Many clients provide a lockbox or entry code. We will confirm instructions in advance.'
  },
  {
    q: 'Do you offer recurring cleanings?',
    a: 'Yes. You can choose weekly, bi-weekly, monthly, bi-monthly, or quarterly service when you book.'
  },
  {
    q: 'How do I reschedule or cancel?',
    a: 'Your confirmation email includes a Manage Booking link where you can reschedule, add notes, or cancel.'
  },
  {
    q: 'Will I get a confirmation?',
    a: 'Yes. You will receive a booking confirmation email right away, plus updates if the status changes.'
  },
  {
    q: 'What supplies do you bring?',
    a: 'We bring eco-friendly products, microfiber cloths, and HEPA vacuums. Let us know if you prefer specific products.'
  },
  {
    q: 'How far out can I book?',
    a: 'We accept bookings in advance and keep recurring schedules filled up to 8 weeks ahead.'
  }
];

export const HomePage = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [showQuote, setShowQuote] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [quoteService, setQuoteService] = useState('Standard Clean');
  const [quoteBeds, setQuoteBeds] = useState('2');
  const [quoteBaths, setQuoteBaths] = useState('1');
  const [quoteSqft, setQuoteSqft] = useState('1500');
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) {
      return;
    }
    if (location.hash === '#top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.querySelector(location.hash);
    if (target instanceof HTMLElement) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [location.hash]);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 420);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const quote = (() => {
    const baseMap: Record<string, number> = {
      'Standard Clean': 120,
      'Deep Clean': 180,
      'Move In/Out': 220
    };
    const base = baseMap[quoteService] ?? 140;
    const perBed = 25;
    const perBath = 30;
    const perSqft = 0.06;
    const bedsValue = Number(quoteBeds);
    const bathsValue = Number(quoteBaths);
    const sqftValue = Number(quoteSqft);
    const safeBeds = Number.isNaN(bedsValue) ? 0 : bedsValue;
    const safeBaths = Number.isNaN(bathsValue) ? 0 : bathsValue;
    const safeSqft = Number.isNaN(sqftValue) ? 0 : sqftValue;
    const estimate = base + safeBeds * perBed + safeBaths * perBath + safeSqft * perSqft;
    const low = Math.max(estimate * 0.9, 80);
    const high = estimate * 1.1;
    return { estimate, low, high };
  })();

  return (
    <div className="min-h-screen bg-slate-50">
      <PublicHeader />
      <main>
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
                <a href="#services" className="button-outline">
                  View Services
                </a>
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

        <section id="services" className="scroll-section mx-auto max-w-6xl px-6 py-16">
          <Reveal>
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <h2 className="section-title">Services designed around your schedule</h2>
                <p className="mt-3 text-slate-600">
                  Flexible options for one-time deep cleans, move-out refreshes, and recurring maintenance.
                </p>
              </div>
              <button className="button-outline" onClick={() => setShowQuote(true)}>
                Get Pricing
              </button>
            </div>
          </Reveal>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                title: 'Standard Clean',
                desc: 'Weekly or bi-weekly upkeep with kitchen, baths, and living areas covered.'
              },
              {
                title: 'Deep Clean',
                desc: 'Detail-oriented reset with baseboards, fixtures, and inside appliances.'
              },
              {
                title: 'Move In/Out',
                desc: 'Make the transition seamless with a top-to-bottom handoff-ready clean.'
              }
            ].map((item, index) => (
              <Reveal key={item.title} delay={index * 80}>
                <div className="card p-6">
                  <h3 className="text-lg font-semibold text-ink">{item.title}</h3>
                  <p className="mt-3 text-sm text-slate-600">{item.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="testimonials" className="scroll-section bg-white">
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

        <section id="faq" className="scroll-section mx-auto max-w-6xl px-6 py-16">
          <Reveal>
            <h2 className="section-title">FAQ</h2>
          </Reveal>
          <div className="mt-8 space-y-4">
            {faqs.map((item, index) => {
              const isOpen = openFaq === index;
              return (
                <Reveal key={item.q} delay={index * 60}>
                  <div className="card overflow-hidden">
                    <button
                      type="button"
                      className="flex w-full items-center justify-between px-6 py-4 text-left"
                      onClick={() => setOpenFaq(isOpen ? null : index)}
                    >
                      <span className="text-base font-semibold text-ink">{item.q}</span>
                      <span className="text-xl text-brand-700">{isOpen ? '−' : '+'}</span>
                    </button>
                    <div
                      className={`overflow-hidden px-6 text-sm text-slate-600 transition-all duration-300 ease-out ${
                        isOpen ? 'max-h-[200px] pb-5 opacity-100' : 'max-h-0 opacity-0'
                      }`}
                    >
                      {item.a}
                    </div>
                  </div>
                </Reveal>
              );
            })}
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

      {showQuote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6">
          <div className="card w-full max-w-lg p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-semibold text-ink">Instant quote estimate</h3>
                <p className="mt-1 text-sm text-slate-600">
                  Quick estimate based on service type + bedrooms/bathrooms. Final pricing confirmed after review.
                </p>
              </div>
              <button
                className="text-slate-500 transition hover:text-slate-700"
                onClick={() => setShowQuote(false)}
              >
                ✕
              </button>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div>
                <label className="label">Service type</label>
                <select
                  className="input select-input"
                  value={quoteService}
                  onChange={(event) => setQuoteService(event.target.value)}
                >
                  <option value="Standard Clean">Standard Clean</option>
                  <option value="Deep Clean">Deep Clean</option>
                  <option value="Move In/Out">Move In/Out</option>
                </select>
              </div>
              <div>
                <label className="label">Bedrooms</label>
                <input
                  className="input"
                  type="number"
                  min="0"
                  value={quoteBeds}
                  onChange={(event) => setQuoteBeds(event.target.value)}
                />
              </div>
              <div>
                <label className="label">Bathrooms</label>
                <input
                  className="input"
                  type="number"
                  min="0"
                  step="0.5"
                  value={quoteBaths}
                  onChange={(event) => setQuoteBaths(event.target.value)}
                />
              </div>
              <div>
                <label className="label">Square footage</label>
                <input
                  className="input"
                  type="number"
                  min="0"
                  value={quoteSqft}
                  onChange={(event) => setQuoteSqft(event.target.value)}
                />
              </div>
              <div className="rounded-xl border border-brand-100 bg-brand-50 p-4 md:col-span-2">
                <p className="text-sm text-brand-700">Estimated range</p>
                <p className="mt-2 text-2xl font-semibold text-ink">
                  ${Math.round(quote.low)} – ${Math.round(quote.high)}
                </p>
                <p className="mt-1 text-xs text-slate-500">Base + per bed/bath estimate</p>
              </div>
            </div>

            <div className="mt-6 grid gap-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs uppercase tracking-wide text-slate-500">What&apos;s Included</p>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-600">
                  <li>Kitchen and bathroom wipe-down</li>
                  <li>Floors vacuumed and mopped</li>
                  <li>Dusting on reachable surfaces</li>
                  <li>Trash removal and tidy reset</li>
                </ul>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs uppercase tracking-wide text-slate-500">Good to Know</p>
                <p className="mt-3 text-sm text-slate-600">
                  Final pricing may vary based on home condition, pets, and special requests. We&apos;ll confirm your
                  exact quote before service.
                </p>
                <p className="mt-4 text-sm text-brand-700">Call or text (423) 470-1429 for a custom quote.</p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to={`/book?service=${encodeURIComponent(quoteService)}&beds=${encodeURIComponent(
                  quoteBeds
                )}&baths=${encodeURIComponent(quoteBaths)}&sqft=${encodeURIComponent(
                  quoteSqft
                )}&estimate=${encodeURIComponent(Math.round(quote.estimate).toString())}`}
                className="button"
                onClick={() => setShowQuote(false)}
              >
                Book this cleaning
              </Link>
              <button className="button-outline" onClick={() => setShowQuote(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
