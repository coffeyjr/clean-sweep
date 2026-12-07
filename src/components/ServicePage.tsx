import { Link } from 'react-router-dom';
import { PublicHeader } from './PublicHeader';
import { PublicFooter } from './PublicFooter';
import { Reveal } from './Reveal';
import { FaqAccordion } from './FaqAccordion';
import { PageSEO, makeServiceSchema, makeFaqSchema } from './PageSEO';

type Feature = { title: string; copy: string; icon: string };
type Stat = [string, string];
type BeforeYouBookItem = { text: string; icon: string };
type FaqItem = { q: string; a: string };

export type ServicePageProps = {
  seo: { title: string; description: string; path: string };
  kicker: string;
  badge?: { text: string; className: string };
  headline: string;
  subtitle: string;
  bookingParam: string;
  heroImage: { src: string; alt: string };
  whyBandTitle: string;
  features: Feature[];
  stats: Stat[];
  addOnsTitle: string;
  addOns: string[];
  beforeYouBook: BeforeYouBookItem[];
  testimonial: { quote: string; name: string; town: string };
  faqIntroText: string;
  faqs: FaqItem[];
  ctaTitle: string;
  ctaBody: string;
  ctaChips: string[];
  ctaImage: { src: string; alt: string };
};

export const ServicePage = ({
  seo,
  kicker,
  badge,
  headline,
  subtitle,
  bookingParam,
  heroImage,
  whyBandTitle,
  features,
  stats,
  addOnsTitle,
  addOns,
  beforeYouBook,
  testimonial,
  faqIntroText,
  faqs,
  ctaTitle,
  ctaBody,
  ctaChips,
  ctaImage,
}: ServicePageProps) => {
  const bookingHref = `/book?service=${bookingParam}`;
  const canonicalUrl = `https://www.riseandshinetn.com${seo.path}`;

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <PageSEO
        title={seo.title}
        description={seo.description}
        path={seo.path}
        image={`https://www.riseandshinetn.com${heroImage.src}`}
        imageAlt={heroImage.alt}
        structuredData={[
          makeServiceSchema(seo.title, seo.description, canonicalUrl),
          makeFaqSchema(faqs),
        ]}
      />
      <PublicHeader />
      <main id="main-content" className="home-page flex-1 pb-20 md:pb-0">

        {/* ── Hero ───────────────────────────────────────────────── */}
        <section className="home-section">
          <div className="home-shell mx-auto max-w-6xl px-6 pt-12 pb-28 md:pb-52">
            <Reveal>
              <div className="home-about-card">
                <div className="home-about-copy">
                  <p className="home-kicker">{kicker}</p>
                  {badge && (
                    <div className="mb-5 inline-flex">
                      <span className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] ${badge.className}`}>
                        {badge.text}
                      </span>
                    </div>
                  )}
                  <h1 className="home-section-title text-4xl font-semibold text-ink md:text-5xl">
                    {headline}
                  </h1>
                  <p className="home-section-text mt-4 text-lg text-slate-600">
                    {subtitle}
                  </p>
                  <div className="mt-8 flex flex-wrap gap-4">
                    <Link to={bookingHref} className="button">
                      Request a cleaning
                    </Link>
                    <Link to="/services" className="button-outline">
                      Compare services
                    </Link>
                  </div>
                </div>
                <div className="home-about-image aspect-[4/3]">
                  <img
                    src={heroImage.src}
                    alt={heroImage.alt}
                    className="h-full w-full object-cover"
                    loading="eager"
                  />
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── What's included ────────────────────────────────────── */}
        <section className="home-section home-section--why">
          <div className="home-shell home-shell--wide mx-auto py-12">
            <div className="home-why-band">
              <Reveal>
                <div className="home-why-head">
                  <p className="home-kicker home-kicker--light">What&apos;s included</p>
                  <h2 className="home-why-title">{whyBandTitle}</h2>
                </div>
              </Reveal>
              <div className="home-feature-grid home-feature-grid--band">
                {features.map((item, index) => (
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
                {stats.map(([value, label]) => (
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
                    {addOnsTitle}
                  </h2>
                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    Add any of these extras when you submit your request and we&apos;ll include them in your confirmed scope.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {addOns.map((addon) => (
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
                    {beforeYouBook.map((item, index, arr) => (
                      <li key={item.text} className="relative flex items-start gap-3">
                        {index !== arr.length - 1 && (
                          <span className="absolute left-4 top-10 h-7 w-px bg-brand-200" aria-hidden="true" />
                        )}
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
                  {testimonial.quote}
                </p>
                <div className="home-review-meta mt-6">
                  <p className="text-sm tracking-[0.2em] text-[#86AA60]" aria-hidden="true">★★★★★</p>
                  <span className="sr-only">5 out of 5 stars</span>
                  <p className="home-review-name mt-1 text-sm font-semibold uppercase tracking-[0.06em] text-ink">
                    {testimonial.name}
                  </p>
                  <p className="home-review-town text-xs text-slate-500">{testimonial.town}</p>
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
                    <p>{faqIntroText}</p>
                    <a href="tel:+14234701429" className="home-contact-pill">
                      <span className="home-contact-pill__icon" aria-hidden="true">
                        <img src="/Website Icons/icons8-call-96.png" alt="" />
                      </span>
                      (423) 470-1429
                    </a>
                  </div>
                </div>
              </Reveal>
              <FaqAccordion items={faqs} />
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
                    {ctaTitle}
                  </h2>
                  <p className="mt-4 text-base leading-7 text-slate-700">
                    {ctaBody}
                  </p>
                  <ul className="home-quote-checklist">
                    {ctaChips.map((chip) => (
                      <li key={chip}>
                        <img src="/Website Icons/icons8-check-96.png" alt="" aria-hidden="true" />
                        {chip}
                      </li>
                    ))}
                  </ul>
                  <Link to={bookingHref} className="button mt-7">
                    Request a cleaning
                  </Link>
                </div>
              </Reveal>
              <Reveal delay={80} className="home-quote-image">
                <img
                  src={ctaImage.src}
                  alt={ctaImage.alt}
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

      </main>
      <PublicFooter />
    </div>
  );
};
