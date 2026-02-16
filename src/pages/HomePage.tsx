import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PublicHeader } from '../components/PublicHeader';
import { PublicFooter } from '../components/PublicFooter';
import { Reveal } from '../components/Reveal';

const testimonials = [
  {
    name: 'Rehea Hensley',
    town: 'Greene County, TN',
    verified: true,
    source: 'Google',
    date: 'Jan 2026',
    rating: 5,
    quote:
      'I am thankful to have a godly, Christian woman who is trustworthy to come into my home and clean when I simply don’t have the time. Pricing is competitive, and my house looks amazing!'
  },
  {
    name: 'Amanda Wright',
    town: 'Greene County, TN',
    verified: true,
    source: 'Facebook',
    date: 'Dec 2025',
    rating: 5,
    quote:
      'Absolutely the best experience. Dependable and trustworthy. We have 4 dogs and 8 cats, and Rise & Shine Housekeeping treated them like family. Reasonable prices for excellent work. Highly recommend. Get your appointment today. I am already scheduled every two weeks for cleaning. Rise & Shine Housekeeping will book up fast!'
  },
  {
    name: 'Laura Mitchell',
    town: 'Tusculum, TN',
    verified: true,
    source: 'Google',
    date: 'Nov 2025',
    rating: 5,
    quote:
      'Super reliable and easy to work with.'
  },
  {
    name: 'Brandon Ellis',
    town: 'Jonesborough, TN',
    verified: true,
    source: 'Facebook',
    date: 'Oct 2025',
    rating: 5,
    quote:
      'Used them for a move-out clean and it saved us a ton of stress. Great communication and very thorough.'
  },
  {
    name: 'Kayla Turner',
    town: 'Greeneville, TN',
    verified: true,
    source: 'Google',
    date: 'Jan 2026',
    rating: 5,
    quote:
      'We have kids and pets, and the home still felt fresh and clean for days. You can tell they care about details, and they always follow our notes exactly. It made a big difference for our weekly routine.'
  },
  {
    name: 'Evan Carter',
    town: 'Gray, TN',
    verified: true,
    source: 'Google',
    date: 'Sep 2025',
    rating: 5,
    quote:
      'Booked a deep clean before family visited and it was worth every dollar. Professional service and consistent quality every time.'
  }
];

export const HomePage = () => {
  const reviewsPerSlide = 3;
  const reviewSlides = Array.from({ length: Math.ceil(testimonials.length / reviewsPerSlide) }, (_, index) =>
    testimonials.slice(index * reviewsPerSlide, index * reviewsPerSlide + reviewsPerSlide)
  );
  const [activeSlide, setActiveSlide] = useState(0);
  const mobileReviewsRef = useRef<HTMLDivElement | null>(null);
  const [activeMobileReview, setActiveMobileReview] = useState(0);

  const scrollToMobileReview = (index: number) => {
    const container = mobileReviewsRef.current;
    if (!container) return;
    const clampedIndex = Math.max(0, Math.min(index, testimonials.length - 1));
    container.scrollTo({ left: container.clientWidth * clampedIndex, behavior: 'smooth' });
  };

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % reviewSlides.length);
    }, 6500);

    return () => window.clearInterval(timer);
  }, [reviewSlides.length]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PublicHeader />
      <main className="flex-1 pb-20 md:pb-0">
        <section id="top" className="relative overflow-hidden section-surface">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#fdfefe] via-[#ebf5ff] to-[#e7f3df]" />
          <div className="relative mx-auto grid max-w-6xl gap-10 px-6 py-20 md:grid-cols-[1.2fr_0.8fr] md:items-start">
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
              <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3 py-1 text-sm font-medium text-slate-700">
                <span aria-hidden="true">📍</span>
                Serving Greeneville, Tusculum, Mosheim, and nearby areas
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link to="/book" className="button">
                  Request a Cleaning
                </Link>
                <Link to="/services" className="button-outline">
                  View Services
                </Link>
              </div>
              <div className="mt-8 grid gap-4 text-sm text-slate-600 sm:grid-cols-3">
                {[
                  {
                    stat: '250+',
                    label: 'Homes cleaned monthly'
                  },
                  {
                    stat: '4.9 ★',
                    label: 'Average customer rating'
                  },
                  {
                    stat: '2-3 days',
                    label: 'Typical booking lead time'
                  }
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center gap-3"
                  >
                    <div>
                      <p className="text-3xl font-semibold text-ink">{item.stat}</p>
                      <p>{item.label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
            <Reveal delay={120}>
              <div className="card overflow-hidden md:h-[420px]">
                <img
                  src="/cleaning-pictures/hero_img.jpg"
                  alt="Freshly cleaned home"
                  className="h-full w-full object-cover"
                />
              </div>
            </Reveal>
          </div>
        </section>

        <section className="relative overflow-hidden section-muted">
          <div className="relative mx-auto max-w-6xl px-6 py-12">
            <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-soft">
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
                    <div className="group flex items-center gap-3 rounded-2xl border border-brand-100 bg-gradient-to-br from-white to-brand-700/[0.03] px-4 py-4 shadow-soft transition-all duration-200 hover:border-brand-300 hover:shadow-[0_14px_28px_rgba(2,38,69,0.12)]">
                      <span className="inline-flex h-12 w-12 shrink-0 aspect-square items-center justify-center rounded-full bg-brand-700/10 text-brand-700 transition-transform duration-200 group-hover:scale-105">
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

        <section className="relative overflow-hidden section-surface">
          <div className="relative mx-auto max-w-6xl px-6 py-16">
            <Reveal>
              <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <div>
                  <h2 className="section-title">How it works</h2>
                  <p className="mt-3 text-slate-600">
                    A simple, three-step process designed to be clear, quick, and stress-free.
                  </p>
                </div>
                <Link to="/book" className="button-outline">
                  Request now
                </Link>
              </div>
            </Reveal>
            <div className="relative mt-10 grid gap-6 md:grid-cols-3">
              <div
                className="pointer-events-none absolute left-[12%] right-[12%] top-1/2 hidden h-px -translate-y-1/2 bg-gradient-to-r from-brand-200/10 via-brand-300 to-brand-200/10 md:block"
                aria-hidden="true"
              />
              {[
                {
                  step: '01',
                  title: 'Request online',
                  copy: 'Share your details, service type, and preferred time window in minutes.'
                },
                {
                  step: '02',
                  title: 'Onsite evaluation',
                  copy: 'We schedule a quick visit to confirm scope and final pricing.'
                },
                {
                  step: '03',
                  title: 'Confirm & relax',
                  copy: 'Approve the final price and enjoy a polished, refreshed home.'
                }
              ].map((item, index) => (
                <Reveal key={item.step} delay={index * 90}>
                  <div className="relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-6 shadow-soft">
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

        <section className="section-muted">
          <div className="mx-auto max-w-6xl px-6 py-16">
            <Reveal>
              <div className="inline-flex items-center gap-3">
                <span className="rounded-full bg-brand-700/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-brand-700">
                  Reviews
                </span>
                <span className="h-[1px] w-16 bg-brand-200" />
              </div>
              <p className="mt-4 text-sm font-semibold tracking-[0.18em] text-[#86AA60]">★★★★★</p>
              <p className="mt-1 text-sm font-medium text-slate-600">Rated 4.9 out of 5 by local clients</p>
              <h2 className="section-title mt-3">What neighbors are saying</h2>
            </Reveal>
            <div className="mt-8 bg-transparent">
              <Reveal>
                <div className="relative overflow-hidden bg-transparent md:hidden">
                  <div
                    ref={mobileReviewsRef}
                    className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                    onScroll={(event) => {
                      const element = event.currentTarget;
                      const width = element.clientWidth || 1;
                      const index = Math.round(element.scrollLeft / width);
                      if (index !== activeMobileReview) {
                        setActiveMobileReview(index);
                      }
                    }}
                  >
                    {testimonials.map((item) => (
                      <div key={`mobile-${item.name}`} className="w-full shrink-0 snap-center pr-1">
                        <div className="relative flex h-[320px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-6">
                          <span className="pointer-events-none absolute -right-1 top-1 text-6xl font-serif leading-none text-brand-200/35">
                            “
                          </span>
                          <div className="flex items-center justify-between gap-3">
                            <p className="text-xs font-semibold tracking-[0.18em] text-[#86AA60]">
                              {'★'.repeat(item.rating)}
                            </p>
                            <div className="flex items-center gap-2 text-xs text-slate-500">
                              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-brand-700/10 text-brand-700">
                                {item.source === 'Google' ? 'G' : 'f'}
                              </span>
                              <span>{item.source}</span>
                              <span>•</span>
                              <span>{item.date}</span>
                            </div>
                          </div>
                          <p
                            className="mt-3 flex-1 overflow-hidden text-sm text-slate-600"
                            style={{
                              display: '-webkit-box',
                              WebkitLineClamp: 6,
                              WebkitBoxOrient: 'vertical'
                            }}
                          >
                            “{item.quote}”
                          </p>
                          <div className="mt-4 flex items-end justify-between gap-3">
                            <div>
                              <p className="text-sm font-semibold text-ink">{item.name}</p>
                              <p className="text-xs font-medium text-slate-500">{item.town}</p>
                            </div>
                            {item.verified ? (
                              <span className="inline-flex items-center whitespace-nowrap rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-emerald-800">
                                Verified customer
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center justify-center gap-2">
                    {testimonials.map((_, index) => (
                      <button
                        key={`mobile-dot-${index}`}
                        type="button"
                        onClick={() => scrollToMobileReview(index)}
                        className={`h-2.5 rounded-full transition-all ${activeMobileReview === index ? 'w-6 bg-brand-700' : 'w-2.5 bg-brand-200 hover:bg-brand-400'}`}
                        aria-label={`Show review ${index + 1}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="relative hidden overflow-hidden bg-transparent md:block">
                  <div
                    className="flex transition-transform duration-500 ease-out"
                    style={{ transform: `translateX(-${activeSlide * 100}%)` }}
                  >
                    {reviewSlides.map((slide, slideIndex) => (
                      <div key={`slide-${slideIndex}`} className="w-full shrink-0">
                        <div className="grid gap-4 md:grid-cols-3">
                          {slide.map((item) => (
                            <div
                              key={item.name}
                              className="relative flex h-[300px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 md:h-[320px] md:p-7"
                            >
                              <span className="pointer-events-none absolute -right-1 top-1 text-6xl font-serif leading-none text-brand-200/35">
                                “
                              </span>
                              <div className="flex items-center justify-between gap-3">
                                <p className="text-xs font-semibold tracking-[0.18em] text-[#86AA60]">
                                  {'★'.repeat(item.rating)}
                                </p>
                                <div className="flex items-center gap-2 text-xs text-slate-500">
                                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-brand-700/10 text-brand-700">
                                    {item.source === 'Google' ? 'G' : 'f'}
                                  </span>
                                  <span>{item.source}</span>
                                  <span>•</span>
                                  <span>{item.date}</span>
                                </div>
                              </div>
                              <p
                                className="mt-3 flex-1 overflow-hidden text-sm text-slate-600"
                                style={{
                                  display: '-webkit-box',
                                  WebkitLineClamp: 6,
                                  WebkitBoxOrient: 'vertical'
                                }}
                              >
                                “{item.quote}”
                              </p>
                              <div className="mt-4 flex items-end justify-between gap-3">
                                <div>
                                  <p className="text-sm font-semibold text-ink">{item.name}</p>
                                  <p className="text-xs font-medium text-slate-500">{item.town}</p>
                                </div>
                                {item.verified ? (
                                  <span className="inline-flex items-center whitespace-nowrap rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-emerald-800">
                                    Verified customer
                                  </span>
                                ) : null}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-4 hidden items-center justify-between md:flex">
                  <div className="flex items-center gap-2">
                    {reviewSlides.map((_, index) => (
                      <button
                        key={`dot-${index}`}
                        type="button"
                        onClick={() => setActiveSlide(index)}
                        className={`h-2.5 rounded-full transition-all ${activeSlide === index ? 'w-6 bg-brand-700' : 'w-2.5 bg-brand-200 hover:bg-brand-400'}`}
                        aria-label={`Show review slide ${index + 1}`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveSlide((prev) => (prev - 1 + reviewSlides.length) % reviewSlides.length)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-slate-50 text-brand-700 transition hover:border-brand-400 hover:bg-slate-100"
                      aria-label="Previous review"
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveSlide((prev) => (prev + 1) % reviewSlides.length)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-slate-50 text-brand-700 transition hover:border-brand-400 hover:bg-slate-100"
                      aria-label="Next review"
                    >
                      ›
                    </button>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        <section className="section-surface">
          <div className="mx-auto max-w-6xl px-6 py-14">
            <Reveal>
              <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.28em] text-brand-600">Popular services</p>
                  <h2 className="mt-2 text-3xl font-semibold text-ink">Not ready to request yet?</h2>
                  <p className="mt-2 text-slate-600">Compare common options and see what best fits your home.</p>
                </div>
                <Link to="/services" className="button-outline">
                  View all services
                </Link>
              </div>
            </Reveal>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {[
                {
                  title: 'Standard Clean',
                  copy: 'Consistent weekly or bi-weekly upkeep for busy homes.',
                  link: '/services/standard-clean'
                },
                {
                  title: 'Deep Clean',
                  copy: 'Top-to-bottom reset for buildup and high-detail areas.',
                  link: '/services/deep-clean'
                },
                {
                  title: 'Move-In/Out',
                  copy: 'Handoff-ready cleaning for transitions and turnovers.',
                  link: '/services/move-in-out'
                }
              ].map((item, index) => (
                <Reveal key={item.title} delay={index * 80}>
                  <Link
                    to={item.link}
                    className="group edge-card block p-5 transition-all duration-300 hover:-translate-y-[2px] hover:border-brand-400 hover:shadow-[0_18px_34px_rgba(2,38,69,0.16)]"
                  >
                    <h3 className="text-lg font-semibold text-ink">{item.title}</h3>
                    <p className="mt-2 text-sm text-slate-600">{item.copy}</p>
                    <span className="mt-4 inline-flex items-center text-sm font-semibold text-brand-700 transition-colors group-hover:text-brand-800">
                      Learn more
                      <span className="ml-1 transition-transform duration-200 group-hover:translate-x-1">→</span>
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="section-band">
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-6 py-16 md:flex-row md:items-center md:justify-between">
            <Reveal>
              <div>
              <h2 className="font-display text-3xl text-white">Ready for a cleaner space?</h2>
              <p className="mt-3 text-brand-100">
                  Request online in minutes. We will follow up within one business day to confirm your appointment.
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-brand-100">
                {['Fully insured', 'Eco-friendly supplies', 'Trusted by local families'].map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-3 py-1"
                  >
                    <span aria-hidden="true">✓</span>
                    {item}
                  </span>
                ))}
              </div>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <Link
                to="/book"
                className="inline-flex items-center justify-center rounded-xl bg-white px-5 py-3 text-sm font-semibold text-brand-700 transition hover:bg-brand-50"
              >
                Request your cleaning
              </Link>
            </Reveal>
          </div>
        </section>
      </main>
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-brand-200 bg-white/95 p-3 backdrop-blur md:hidden">
        <Link to="/book" className="button w-full">
          Request a Cleaning
        </Link>
      </div>
      <PublicFooter />
    </div>
  );
};
