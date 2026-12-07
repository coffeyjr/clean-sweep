import { Link } from 'react-router-dom';
import { PublicHeader } from '../components/PublicHeader';
import { PublicFooter } from '../components/PublicFooter';
import { Reveal } from '../components/Reveal';
import { MapPinIcon } from '../components/ListIcons';
import { PageSEO } from '../components/PageSEO';

const GREENE_CITIES = ['Greeneville', 'Tusculum', 'Mosheim', 'Baileyton', 'Chuckey', 'Afton', 'Midway'];
const WASHINGTON_CITIES = ['Johnson City', 'Jonesborough', 'Oak Grove', 'Gray', "Boone’s Creek", 'Telford', 'Limestone'];

export const ServiceAreaPage = () => {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <PageSEO
        title="Service Area"
        description="Rise & Shine Housekeeping serves Greeneville, Tusculum, Mosheim, and surrounding Greene County, TN communities. Washington County service available by request."
        path="/service-area"
      />
      <PublicHeader />
      <main id="main-content" className="home-page flex-1 pb-20 md:pb-0">

        {/* ── Hero ───────────────────────────────────────────────── */}
        <section className="home-section">
          <div className="home-shell mx-auto max-w-6xl px-6 pt-12 pb-16">
            <Reveal>
              <div className="home-about-card">
                <div className="home-about-copy">
                  <p className="home-kicker">Service Area</p>
                  <h1 className="home-section-title text-4xl font-semibold text-ink md:text-5xl">
                    Greene County, TN and nearby areas
                  </h1>
                  <p className="home-section-text mt-4 text-lg text-slate-600">
                    We focus locally so your appointments get faster confirmations and consistent care.
                    Washington County requests are welcome while we expand coverage.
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
                    src="/cleaning-pictures/622355956_122109863631206845_32578564772782742_n.jpg"
                    alt="Bright home after cleaning service"
                    className="h-72 w-full object-cover"
                    loading="eager"
                  />
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── Coverage stats + county cards ──────────────────────── */}
        <section className="home-section bg-[#f3f4ec]">
          <div className="home-shell mx-auto max-w-6xl px-6 py-14">

            {/* Stat strip */}
            <Reveal>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 mb-10">
                {[
                  { value: 'Greene County', label: 'Primary service area' },
                  { value: 'Washington Co.', label: 'By request' },
                  { value: '10+ cities', label: 'Across both counties' },
                  { value: 'Same-day reply', label: 'Within one business day' },
                ].map(({ value, label }) => (
                  <div key={label} className="rounded-2xl border border-brand-200 bg-white px-5 py-5 shadow-soft text-center">
                    <p className="text-base font-semibold text-ink">{value}</p>
                    <p className="mt-1 text-xs text-slate-500">{label}</p>
                  </div>
                ))}
              </div>
            </Reveal>

            {/* County cards */}
            <div className="grid gap-5 md:grid-cols-2">
              <Reveal>
                <div className="rounded-3xl border border-brand-200 bg-white p-6 shadow-soft h-full">
                  <div className="flex items-center gap-3 mb-5">
                    <div>
                      <p className="text-lg font-semibold text-ink">Greene County</p>
                      <p className="text-xs text-slate-500 mt-0.5">Our primary and most available area</p>
                    </div>
                    <span className="ml-auto shrink-0 rounded-full bg-brand-700 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-white">
                      Primary
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {GREENE_CITIES.map((city) => (
                      <span
                        key={city}
                        className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-700/5 px-3 py-1.5 text-sm font-medium text-brand-700"
                      >
                        <MapPinIcon className="h-3 w-3 shrink-0" />
                        {city}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>

              <Reveal delay={80}>
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft h-full">
                  <div className="flex items-center gap-3 mb-5">
                    <div>
                      <p className="text-lg font-semibold text-ink">Washington County</p>
                      <p className="text-xs text-slate-500 mt-0.5">Available — contact us to confirm scheduling</p>
                    </div>
                    <span className="ml-auto shrink-0 rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      By request
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {WASHINGTON_CITIES.map((city) => (
                      <span
                        key={city}
                        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-600"
                      >
                        <MapPinIcon className="h-3 w-3 shrink-0" />
                        {city}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            </div>

            <Reveal delay={120}>
              <p className="mt-5 text-center text-xs text-slate-400">
                Don&apos;t see your city? Reach out — if you&apos;re close, we&apos;ll do our best to fit you in.
              </p>
            </Reveal>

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
                    Ready to get started?
                  </h2>
                  <p className="mt-4 text-base leading-7 text-slate-700">
                    Submit your request in minutes. We&apos;ll confirm your location, service details,
                    and scheduling within one business day.
                  </p>
                  <ul className="home-quote-checklist">
                    {[
                      'Greene County focus',
                      'Washington County by request',
                      'Fast local follow-up',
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
                  src="/cleaning-pictures/622586180_122109863535206845_4916570674263455330_n.jpg"
                  alt="Kitchen stovetop and counters after cleaning"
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
