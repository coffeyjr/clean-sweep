import { CSSProperties, Fragment, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PublicHeader } from '../components/PublicHeader';
import { PublicFooter } from '../components/PublicFooter';
import { Reveal } from '../components/Reveal';
import { FaqAccordion } from '../components/FaqAccordion';
import { PageSEO, LOCAL_BUSINESS_SCHEMA } from '../components/PageSEO';

// Fill these in to turn on the matching parts of the page.
// GOOGLE_REVIEWS_URL: link to the Google reviews page. Empty = rating links scroll to the reviews section.
// YEARS_IN_BUSINESS: shown as a stat in the green band. 0 = stat hidden.
const GOOGLE_REVIEWS_URL = '';
const YEARS_IN_BUSINESS = 0;
const reviewsLinkProps = GOOGLE_REVIEWS_URL
  ? { href: GOOGLE_REVIEWS_URL, target: '_blank', rel: 'noopener noreferrer' }
  : { href: '#reviews' };

const testimonials = [
  {
    name: 'Michael Ottinger',
    town: 'Greeneville, TN',
    source: 'Google',
    review:
      'My wife always said she would like to have someone to come in and clean where she didn’t have time. Stacie and her family are what we needed! We trust them 100% and they do an excellent job! My wife was amazed how well they cleaned!!'
  },
  {
    name: 'Jeni Donahue',
    town: 'Greeneville, TN',
    source: 'Facebook',
    review:
      'Stacie and her crew did amazing at our place of business. Everything was sparkling clean and she even detail cleaned some extra things for a nice added touch. We are so happy with her service we now have her scheduled for cleaning twice a month! I highly recommend her services.'
  },
  {
    name: 'Amanda Wright',
    town: 'Greeneville, TN',
    source: 'Google',
    review:
      'Absolutely the best experience. Dependable and trustworthy. We have 4 dogs and 8 cats and Clean Sweep treated them like family! Reasonable prices for excellent work. Highly recommend. Get your appointment today. I am already scheduled every 2 weeks for cleaning. Clean Sweep will book up fast!'
  },
  {
    name: 'Destiny Gilder',
    town: 'Greeneville, TN',
    source: 'Google',
    review: 'Sweet family. Did a great job with deep cleaning. Highly recommend!'
  },
  {
    name: 'Rehea Hensley',
    town: 'Greeneville, TN',
    source: 'Facebook',
    review:
      'I am thankful that I have a godly, Christian woman that is trustworthy to come into my home and clean when I simply don’t have the time! Pricing is competitive and my house looks AMAZING!'
  }
];

const serviceCards = [
  {
    title: 'Standard Clean',
    copy: 'Consistent weekly or bi-weekly upkeep for busy homes.',
    link: '/services/standard-clean',
    image: '/cleaning-pictures/622413855_122109863439206845_4595286165246643990_n.jpg',
    icon: '/Website Icons/icons8-home-96.png'
  },
  {
    title: 'Deep Clean',
    copy: 'Top-to-bottom reset for buildup and high-detail areas.',
    link: '/services/deep-clean',
    image: '/cleaning-pictures/623175908_122109863589206845_3046129577679144930_n.jpg',
    icon: '/Website Icons/icons8-sofa-96.png'
  },
  {
    title: 'Move In/Out',
    copy: 'Handoff-ready cleaning for transitions and turnovers.',
    link: '/services/move-in-out',
    image: '/cleaning-pictures/624574362_122109863673206845_2934742125102456133_n.jpg',
    icon: '/Website Icons/icons8-vacuum-96.png'
  },
  {
    title: 'Office Refresh',
    copy: 'Professional upkeep that keeps workspaces polished and ready.',
    link: '/services/office-refresh',
    image: '/cleaning-pictures/622716550_122109863481206845_8420345369354552748_n.jpg',
    icon: '/Website Icons/icons8-office-96.png'
  }
];

const faqPreview = [
  {
    q: 'How does the request process work?',
    a: 'Submit your request online and we will follow up within one business day. We confirm details, complete any needed onsite evaluation, and then lock in your cleaning date.'
  },
  {
    q: 'When is onsite evaluation required?',
    a: 'Onsite evaluation may be required for first-time or one-time requests, and may be skipped for established recurring clients. If needed, we will schedule it directly with you.'
  },
  {
    q: 'Do you offer recurring cleanings?',
    a: 'Yes. You can request weekly, bi-weekly, monthly, bi-monthly, or quarterly recurring service.'
  },
  {
    q: 'How much does a cleaning cost?',
    a: 'Pricing depends on your home size, service type, and frequency. We don\'t publish fixed rates because every home is different — submit a request and we\'ll provide a clear quote before any commitment.'
  }
];

const RatingBadgeContent = ({ caption }: { caption: string }) => (
  <>
    <span className="home-rating-badge__icon" aria-hidden="true">
      <img src="/Website Icons/icons8-star-96.png" alt="" />
    </span>
    <span className="home-rating-badge__copy">
      <strong>
        5.0 <span className="home-rating-badge__stars" aria-hidden="true">★★★★★</span>
        <span className="sr-only">out of 5 stars</span>
      </strong>
      <span>{caption}</span>
    </span>
  </>
);

export const HomePage = () => {
  const reviewsPerSlide = 2;
  const reviewSlides = Array.from({ length: Math.ceil(testimonials.length / reviewsPerSlide) }, (_, index) =>
    testimonials.slice(index * reviewsPerSlide, index * reviewsPerSlide + reviewsPerSlide)
  );
  const desktopReviewSlides =
    reviewSlides.length > 1
      ? [reviewSlides[reviewSlides.length - 1], ...reviewSlides, reviewSlides[0]]
      : reviewSlides;
  const [activeSlide, setActiveSlide] = useState(reviewSlides.length > 1 ? 1 : 0);
  const [isReviewTrackAnimating, setIsReviewTrackAnimating] = useState(true);
  const mobileReviewsRef = useRef<HTMLDivElement | null>(null);
  const [activeMobileReview, setActiveMobileReview] = useState(0);
  const mobileServicesRef = useRef<HTMLDivElement | null>(null);
  const [activeMobileService, setActiveMobileService] = useState(0);

  const scrollToMobileReview = (index: number) => {
    const container = mobileReviewsRef.current;
    if (!container) return;
    const clampedIndex = Math.max(0, Math.min(index, testimonials.length - 1));
    container.scrollTo({ left: container.clientWidth * clampedIndex, behavior: 'smooth' });
  };

  useEffect(() => {
    if (reviewSlides.length <= 1) return;

    const timer = window.setInterval(() => {
      setIsReviewTrackAnimating(true);
      setActiveSlide((prev) => prev + 1);
    }, 6500);

    return () => window.clearInterval(timer);
  }, [reviewSlides.length]);

  useEffect(() => {
    if (reviewSlides.length <= 1) return;
    if (activeSlide !== reviewSlides.length + 1 && activeSlide !== 0) return;

    const resetTimer = window.setTimeout(() => {
      setIsReviewTrackAnimating(false);
      setActiveSlide(activeSlide === 0 ? reviewSlides.length : 1);
    }, 500);

    return () => window.clearTimeout(resetTimer);
  }, [activeSlide, reviewSlides.length]);

  useEffect(() => {
    if (!isReviewTrackAnimating) {
      const rafId = window.requestAnimationFrame(() => {
        setIsReviewTrackAnimating(true);
      });

      return () => window.cancelAnimationFrame(rafId);
    }
  }, [isReviewTrackAnimating]);

  const activeDesktopDot =
    reviewSlides.length > 0
      ? reviewSlides.length === 1
        ? 0
        : (activeSlide - 1 + reviewSlides.length) % reviewSlides.length
      : 0;

  const goToDesktopReviewSlide = (index: number) => {
    if (reviewSlides.length === 0) return;
    setIsReviewTrackAnimating(true);
    setActiveSlide(reviewSlides.length > 1 ? index + 1 : index);
  };

  const showPreviousDesktopReview = () => {
    if (reviewSlides.length <= 1) return;
    setIsReviewTrackAnimating(true);
    setActiveSlide((prev) => prev - 1);
  };

  const showNextDesktopReview = () => {
    if (reviewSlides.length <= 1) return;
    setIsReviewTrackAnimating(true);
    setActiveSlide((prev) => prev + 1);
  };

  const heroStyle = {
    '--home-hero-image': "url('/cleaning-pictures/hero_img.jpg')"
  } as CSSProperties;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PageSEO
        title="Professional Home Cleaning in Greeneville & Greene County, TN"
        description="5-star house cleaning in Greeneville and Greene County, TN. Standard, deep, move-in/out, and office cleaning. Request a cleaning online — we follow up within one business day."
        path="/"
        structuredData={LOCAL_BUSINESS_SCHEMA}
      />
      <PublicHeader />
      <main id="main-content" className="home-page flex-1 pb-20 md:pb-0">
        <section id="top" className="home-hero">
          <div className="home-hero__backdrop" style={heroStyle} aria-hidden="true" />
          <div className="home-hero__veil" aria-hidden="true" />
          <div className="home-hero__glow" aria-hidden="true" />
          <div className="home-hero__layout">
            <Reveal>
              <div className="home-hero__card">
                <h1 className="home-hero__title">
                  A refreshingly <span className="whitespace-nowrap">clean home,</span>{' '}
                  <span className="whitespace-nowrap">without the hassle.</span>
                </h1>
                <p className="home-hero__copy">
                  Professional home cleaning in Greeneville and Greene County, TN. Faith-driven, locally owned, and
                  detail-focused — we bring honesty and care to every home we serve.
                </p>
                <div className="home-hero__actions">
                  <Link to="/book" className="button">
                    Request a cleaning
                  </Link>
                  <Link to="/services" className="button-outline">
                    View services
                  </Link>
                </div>
                <a className="home-hero__rating" {...reviewsLinkProps}>
                  <span className="home-hero__rating-stars" aria-hidden="true">★★★★★</span>
                  <span>5.0 from Greeneville neighbors on Google</span>
                </a>
                <dl className="home-hero__trust-list" aria-label="Company highlights">
                  {['Faith-driven', 'Locally owned', 'Detail-focused'].map((label) => (
                    <div key={label} className="home-hero__trust-item">
                      <span className="home-hero__trust-icon" aria-hidden="true">
                        <img src="/Website Icons/icons8-check-96.png" alt="" />
                      </span>
                      <div className="home-hero__trust-copy">
                        <dt className="home-hero__trust-value">{label}</dt>
                      </div>
                    </div>
                  ))}
                </dl>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="home-section">
          <div className="home-shell mx-auto max-w-6xl px-6 py-12">
            <div className="home-process-header">
              <Reveal>
                <div>
                  <p className="home-kicker">How it works</p>
                  <h2 className="home-section-title text-3xl font-semibold text-ink">Getting started is simple</h2>
                </div>
              </Reveal>
            </div>
            <div className="home-process-orbit">
              {[
                {
                  step: '01',
                  title: 'Request online',
                  copy: 'Share your details, service type, and preferred time window in minutes.',
                  icon: '/Website Icons/icons8-calendar-96.png'
                },
                {
                  step: '02',
                  title: 'Onsite evaluation',
                  copy: 'We schedule a quick visit to confirm scope and service details.',
                  icon: '/Website Icons/icons8-inspection-96.png'
                },
                {
                  step: '03',
                  title: 'Confirm & relax',
                  copy: 'Confirm your appointment and enjoy a polished, refreshed home.',
                  icon: '/Website Icons/icons8-confirm-96.png'
                }
              ].map((item, index, array) => (
                <Fragment key={item.step}>
                  <Reveal key={item.step} delay={index * 90}>
                    <div className="home-process-orbit-item">
                      <div className="home-process-circle">
                        <span className="home-process-circle-icon" aria-hidden="true">
                          <img src={item.icon} alt="" />
                        </span>
                      </div>
                      <p className="home-kicker home-process-step-label">Step {index + 1}</p>
                      <h3 className="text-2xl font-semibold text-ink">{item.title}</h3>
                      <p className="mt-2 max-w-[18rem] text-center text-[0.95rem] leading-relaxed text-slate-600">{item.copy}</p>
                    </div>
                  </Reveal>
                  {index < array.length - 1 ? (
                    <div className="home-process-connector" aria-hidden="true">
                      <span className="home-process-connector__line" />
                      <span className="home-process-connector__arrow">
                        <svg width="34" height="18" viewBox="0 0 34 18" fill="none" aria-hidden="true">
                          <path
                            d="M1.5 9H30.5"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                          />
                          <path
                            d="M22.5 1.75L31.25 9L22.5 16.25"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>
                    </div>
                  ) : null}
                </Fragment>
              ))}
            </div>
          </div>
        </section>

        <section className="home-section">
          <div className="home-shell mx-auto max-w-6xl px-6 py-12">
            <div className="home-about-card">
              <Reveal>
                <div className="home-about-copy">
                  <p className="home-kicker">Meet Stacie</p>
                  <h2 className="home-section-title text-3xl font-semibold text-ink">A housekeeping team you can feel good about inviting in</h2>
                  <p className="home-section-text mt-4 text-slate-600">
                    Rise & Shine is a family business rooted in Greeneville. We started cleaning homes because we
                    believe a tidy space changes how a family lives — and we take that seriously on every visit.
                  </p>
                  <div className="home-about-points">
                    {[
                      'Clear communication and dependable follow-through from request to completion',
                      'Respectful, detail-oriented care tailored to the needs of your home and routine'
                    ].map((item) => (
                      <div key={item} className="home-about-point">
                        <span className="home-about-point__icon" aria-hidden="true">
                          <img src="/Website Icons/icons8-check-96.png" alt="" />
                        </span>
                        <p>{item}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
              <Reveal delay={120}>
                <figure className="mx-auto w-full max-w-xs md:mx-0">
                  <div className="home-about-image aspect-[3/4]">
                    <img
                      src="/cleaning-pictures/stacie-who-we-are.jpeg"
                      alt="Stacie, owner of Rise & Shine Housekeeping"
                      className="h-full w-full object-cover object-top"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <figcaption className="home-about-caption">
                    <strong>Stacie</strong> · Owner, Rise &amp; Shine
                  </figcaption>
                </figure>
              </Reveal>
            </div>
          </div>
        </section>

        <section className="home-section home-section--why">
          <div className="home-shell home-shell--wide mx-auto py-12">
            <div className="home-why-band">
              <Reveal>
                <div className="home-why-head">
                  <p className="home-kicker home-kicker--light">Why choose us</p>
                  <h2 className="home-why-title">Dependable, thoughtful cleaning with a personal touch</h2>
                </div>
              </Reveal>
              <div className="home-feature-grid home-feature-grid--band">
                {[
                  {
                    title: 'Fully insured',
                    copy: 'Enjoy peace of mind knowing your home is protected every time we step through the door.',
                    icon: '/Website Icons/icons8-security-shield-96.png'
                  },
                  {
                    title: 'Locally owned',
                    copy: 'Rooted in Greeneville, we serve our neighbors with care, consistency, and pride.',
                    icon: '/Website Icons/icons8-local-96.png'
                  },
                  {
                    title: 'Eco-friendly',
                    copy: 'Thoughtful products that leave your home fresh while staying gentler on families and pets.',
                    icon: '/Website Icons/icons8-eco-96.png'
                  },
                  {
                    title: 'Vetted team',
                    copy: 'Reliable, respectful cleaners who pay attention to the details that make a home feel truly cared for.',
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
                  ...(YEARS_IN_BUSINESS > 0 ? [[`${YEARS_IN_BUSINESS} yrs`, 'Serving Greene County']] : []),
                  ['Greene Co.+', 'Greene & Washington counties'],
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

        <section className="home-section">
          <div className="home-shell mx-auto max-w-6xl px-6 py-14">
            <Reveal>
              <div className="home-section-head">
                <div className="home-services-top">
                  <p className="home-kicker">Our services</p>
                  <h2 className="home-section-title mt-2 text-3xl font-medium text-ink">Cleaning services designed around your home</h2>
                </div>
                <Link to="/services" className="home-text-link">
                  See all services <span aria-hidden="true">→</span>
                </Link>
              </div>
            </Reveal>
            <div
              ref={mobileServicesRef}
              className="home-services-grid home-services-grid--tiles"
              onScroll={(event) => {
                const element = event.currentTarget;
                if (window.innerWidth > 900) return;
                const width = element.clientWidth || 1;
                const index = Math.round(element.scrollLeft / width);
                if (index !== activeMobileService) {
                  setActiveMobileService(index);
                }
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
                  key={`service-dot-${item.title}`}
                  type="button"
                  onClick={() => {
                    const container = mobileServicesRef.current;
                    if (!container || window.innerWidth > 900) return;
                    container.scrollTo({ left: container.clientWidth * index, behavior: 'smooth' });
                  }}
                  className={`home-services-dot ${activeMobileService === index ? 'home-services-dot--active' : ''}`}
                  aria-label={`View ${serviceCards[index].title}`}
                  aria-current={activeMobileService === index ? 'true' : undefined}
                />
              ))}
            </div>
          </div>
        </section>

        <section id="reviews" className="home-section scroll-section">
          <div className="home-shell mx-auto max-w-6xl px-6 py-12">
            <div className="home-testimonial-panel">
              <Reveal>
                <div className="home-testimonial-head">
                  <div>
                    <p className="home-kicker">Testimonials</p>
                    <h2 className="home-section-title text-3xl font-semibold text-ink">What neighbors are saying</h2>
                  </div>
                  {GOOGLE_REVIEWS_URL ? (
                    <a className="home-rating-badge" {...reviewsLinkProps}>
                      <RatingBadgeContent caption="Read all reviews on Google →" />
                    </a>
                  ) : (
                    <div className="home-rating-badge">
                      <RatingBadgeContent caption="Average customer rating" />
                    </div>
                  )}
                </div>
              </Reveal>
              <div className="home-review-carousel mt-8 bg-transparent">
                <Reveal>
                  <div className="relative overflow-hidden bg-transparent md:hidden">
                    <div
                      ref={mobileReviewsRef}
                      className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                      aria-live="polite"
                      aria-atomic="false"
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
                          <div className="home-review-card home-review-card--large flex flex-col p-6">
                            <p className="text-sm tracking-[0.18em] text-[#86AA60]" aria-hidden="true">★★★★★</p>
                            <span className="sr-only">5 out of 5 stars</span>
                            <div className="text-4xl font-semibold leading-none text-ink mt-3">&ldquo;</div>
                            <p className="home-review-text mt-4 flex-1 text-base text-slate-700">
                              {item.review}
                            </p>
                            <div className="home-review-meta mt-6">
                              <p className="home-review-name text-base font-semibold uppercase tracking-[0.06em] text-ink">{item.name}</p>
                              <p className="home-review-town text-sm text-slate-500">{item.town} · {item.source}</p>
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
                          className={`h-2.5 rounded-full transition-all ${activeMobileReview === index ? 'w-6 bg-slate-500' : 'w-2.5 bg-slate-300 hover:bg-brand-400'}`}
                          aria-label={`Show review ${index + 1}`}
                          aria-current={activeMobileReview === index ? 'true' : undefined}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="home-review-desktop hidden md:block">
                    {reviewSlides.length > 1 ? (
                      <button
                        type="button"
                        onClick={showPreviousDesktopReview}
                        className="home-review-arrow home-review-arrow--prev"
                        aria-label="Show previous testimonials"
                      >
                        <span className="home-review-arrow__icon" aria-hidden="true">
                          <img
                            src="/Website Icons/icons8-arrow-96.png"
                            alt=""
                            className="home-review-arrow__img home-review-arrow__img--default"
                          />
                          <img
                            src="/Website Icons/icons8-arrow-hover-96.png"
                            alt=""
                            className="home-review-arrow__img home-review-arrow__img--hover"
                          />
                        </span>
                      </button>
                    ) : null}
                    <div className="relative overflow-hidden bg-transparent" aria-live="polite" aria-atomic="false">
                      <div
                        className={`flex ${isReviewTrackAnimating ? 'transition-transform duration-500 ease-out' : ''}`}
                        style={{ transform: `translateX(-${activeSlide * 100}%)` }}
                      >
                        {desktopReviewSlides.map((slide, slideIndex) => (
                          <div key={`slide-${slideIndex}`} className="w-full shrink-0">
                            <div className="grid gap-5 md:grid-cols-2">
                              {slide.map((item) => (
                                <div key={item.name} className="home-review-card home-review-card--large flex flex-col p-7">
                                  <p className="text-sm tracking-[0.18em] text-[#86AA60]" aria-hidden="true">★★★★★</p>
                            <span className="sr-only">5 out of 5 stars</span>
                                  <div className="text-4xl font-semibold leading-none text-ink mt-3">&ldquo;</div>
                                  <p className="home-review-text mt-4 flex-1 text-[1.02rem] text-slate-700">
                                    {item.review}
                                  </p>
                                  <div className="home-review-meta mt-6">
                                    <p className="home-review-name text-base font-semibold uppercase tracking-[0.06em] text-ink">{item.name}</p>
                                    <p className="home-review-town text-sm text-slate-500">{item.town} · {item.source}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    {reviewSlides.length > 1 ? (
                      <button
                        type="button"
                        onClick={showNextDesktopReview}
                        className="home-review-arrow home-review-arrow--next"
                        aria-label="Show next testimonials"
                      >
                        <span className="home-review-arrow__icon" aria-hidden="true">
                          <img
                            src="/Website Icons/icons8-arrow-96.png"
                            alt=""
                            className="home-review-arrow__img home-review-arrow__img--default"
                          />
                          <img
                            src="/Website Icons/icons8-arrow-hover-96.png"
                            alt=""
                            className="home-review-arrow__img home-review-arrow__img--hover"
                          />
                        </span>
                      </button>
                    ) : null}
                  </div>
                  <div className="mt-6 hidden items-center justify-center gap-2 md:flex">
                    {reviewSlides.map((_, index) => (
                      <button
                        key={`dot-${index}`}
                        type="button"
                        onClick={() => goToDesktopReviewSlide(index)}
                        className={`h-2.5 rounded-full transition-all ${activeDesktopDot === index ? 'w-6 bg-slate-500' : 'w-2.5 bg-slate-300 hover:bg-brand-400'}`}
                        aria-label={`Show review slide ${index + 1}`}
                        aria-current={activeDesktopDot === index ? 'true' : undefined}
                      />
                    ))}
                  </div>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        <section className="home-section">
          <div className="home-shell mx-auto max-w-6xl px-6 py-14">
            <div className="home-quote-layout">
              <Reveal>
                <div className="home-quote-card">
                  <p className="home-kicker">Request service</p>
                  <h2 className="home-section-title text-3xl font-semibold text-ink">Request a cleaning</h2>
                  <p className="mt-4 text-base leading-7 text-slate-700">
                    Send your request in minutes and we will follow up within one business day to confirm details,
                    scheduling, and next steps.
                  </p>
                  <ul className="home-quote-checklist">
                    {[
                      'Simple online request',
                      'Fast follow-up',
                      'Tailored to your home',
                      'Recurring or one-time service'
                    ].map((item) => (
                      <li key={item}>
                        <img src="/Website Icons/icons8-check-96.png" alt="" aria-hidden="true" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-6 text-sm leading-7 text-slate-600">
                    We bring the supplies, note your preferences, and keep the process straightforward from first
                    request to confirmed service.
                  </p>
                  <Link to="/book" className="button mt-7">
                    Request a cleaning
                  </Link>
                </div>
              </Reveal>
              <Reveal delay={80} className="home-quote-image">
                <img
                  src="/cleaning-pictures/622355956_122109863631206845_32578564772782742_n.jpg"
                  alt="Rise and Shine team cleaning a bright home"
                  className="absolute inset-0 h-full w-full object-cover"
                  loading="lazy"
                  decoding="async"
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

        <section className="home-section">
          <div className="home-shell mx-auto max-w-6xl px-6 py-10">
            <div className="home-faq-layout">
              <Reveal>
                <div className="home-faq-intro">
                  <p className="home-kicker">FAQs</p>
                  <div>
                    <h2 className="home-section-title text-3xl font-semibold text-ink">Frequently asked questions</h2>
                    <Link to="/faq" className="home-text-link mt-3">
                      See all questions <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                  <div className="home-contact-card">
                    <p>Looking for dependable cleaning in Greeneville or nearby areas?</p>
                    <a href="tel:+14234701429" className="home-contact-pill">
                      <span className="home-contact-pill__icon" aria-hidden="true">
                        <img src="/Website Icons/icons8-call-96.png" alt="" />
                      </span>
                      (423) 470-1429
                    </a>
                  </div>
                </div>
              </Reveal>
              <FaqAccordion items={faqPreview} />
            </div>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
};
