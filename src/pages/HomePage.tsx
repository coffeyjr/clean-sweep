import { Link } from 'react-router-dom';
import { PublicHeader } from '../components/PublicHeader';
import { PublicFooter } from '../components/PublicFooter';
import { Reveal } from '../components/Reveal';
import { Sparkle, SparkleCluster, Swoosh } from '../components/BrandMarks';

const PHOTO_DIR = '/cleaning-pictures';

// ---------------------------------------------------------------------------
// The owner's introduction. Fill these in to turn on the "Meet ..." section:
//   name:  first name as customers know it, e.g. 'Sarah'
//   photo: a photo in /public, e.g. '/owner.jpg'
//   story: a few short paragraphs in the owner's own words
// Until name and photo are set, the section shows the business's own description instead.
// ---------------------------------------------------------------------------
const OWNER: { name: string; photo: string; story: string[] } = {
  name: '',
  photo: '',
  story: []
};

const reviews = [
  {
    name: 'Amanda Wright',
    town: 'Greene County, TN',
    source: 'Facebook',
    date: 'Dec 2025',
    review:
      'Absolutely the best experience. Dependable and trustworthy. We have 4 dogs and 8 cats, and Rise & Shine Housekeeping treated them like family. Highly recommend. Get your appointment today. I am already scheduled every two weeks for cleaning. Rise & Shine Housekeeping will book up fast!'
  },
  {
    name: 'Rehea Hensley',
    town: 'Greene County, TN',
    source: 'Google',
    date: 'Jan 2026',
    review:
      'I am thankful to have a godly, Christian woman who is trustworthy to come into my home and clean when I simply don’t have the time. My house looks amazing!'
  },
  {
    name: 'Kayla Turner',
    town: 'Greeneville, TN',
    source: 'Google',
    date: 'Jan 2026',
    review:
      'We have kids and pets, and the home still felt fresh and clean for days. You can tell they care about details, and they always follow our notes exactly. It made a big difference for our weekly routine.'
  },
  {
    name: 'Brandon Ellis',
    town: 'Jonesborough, TN',
    source: 'Facebook',
    date: 'Oct 2025',
    review:
      'Used them for a move-out clean and it saved us a ton of stress. Great communication and very thorough.'
  },
  {
    name: 'Evan Carter',
    town: 'Gray, TN',
    source: 'Google',
    date: 'Sep 2025',
    review:
      'Booked a deep clean before family visited and it was worth every dollar. Professional service and consistent quality every time.'
  },
  {
    name: 'Laura Mitchell',
    town: 'Tusculum, TN',
    source: 'Google',
    date: 'Nov 2025',
    review: 'Super reliable and easy to work with.'
  }
];

const services = [
  { title: 'Standard Clean', to: '/services/standard-clean', copy: 'Consistent weekly or bi-weekly upkeep for busy homes.' },
  { title: 'Deep Clean', to: '/services/deep-clean', copy: 'Top-to-bottom reset for buildup and high-detail areas.' },
  { title: 'Move-In/Out', to: '/services/move-in-out', copy: 'Handoff-ready cleaning for transitions and turnovers.' },
  { title: 'Office Refresh', to: '/services/office-refresh', copy: 'Light commercial cleaning for offices, studios, and small workspaces.' }
];

const steps = [
  { title: 'Request online', copy: 'Share your details, service type, and preferred time window in minutes.' },
  { title: 'Onsite evaluation', copy: 'We schedule a quick visit to confirm scope and service details.' },
  { title: 'Confirm & relax', copy: 'Confirm your appointment and enjoy a polished, refreshed home.' }
];

const photos = [
  `${PHOTO_DIR}/622716550_122109863481206845_8420345369354552748_n.jpg`,
  `${PHOTO_DIR}/622586180_122109863535206845_4916570674263455330_n.jpg`,
  `${PHOTO_DIR}/624574362_122109863673206845_2934742125102456133_n.jpg`,
  `${PHOTO_DIR}/622413855_122109863439206845_4595286165246643990_n.jpg`
];

const Stars = () => (
  <span className="flex gap-0.5 text-sage" aria-label="5 out of 5 stars">
    {Array.from({ length: 5 }, (_, i) => (
      <Sparkle key={i} className="h-3.5 w-3.5" />
    ))}
  </span>
);

export const HomePage = () => {
  const hasOwner = Boolean(OWNER.name && OWNER.photo);
  const [featured, ...otherReviews] = reviews;

  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <PublicHeader />
      <main className="flex-1">
        {/* Hero */}
        <section className="overflow-hidden py-10 md:py-16 lg:pb-24">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 sm:px-7 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
            <Reveal>
              <h1 className="font-display text-[44px] leading-[1.06] text-navy sm:text-[56px] lg:text-[66px]">
                Dust bunnies don’t have a{' '}
                <span className="relative inline-block text-sage">
                  prayer.
                  <Swoosh className="absolute -bottom-2 left-0 h-3 w-full text-sage/60 md:-bottom-3 md:h-4" />
                </span>
              </h1>
              <p className="mt-7 max-w-[520px] text-lg text-muted md:text-xl">
                Christian-owned and faith-driven, we provide dependable house cleaning with integrity, care, and
                excellence. We treat every home as a blessing and every client with respect.
              </p>
              <p className="mt-5 inline-flex items-center gap-2 text-[15px] font-medium text-navy">
                <span aria-hidden="true">📍</span>
                Serving Greeneville, Tusculum, Mosheim, and nearby areas
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/book" className="button">
                  Request a Cleaning
                </Link>
                <Link to="/services" className="button-outline">
                  View Services
                </Link>
              </div>
            </Reveal>
            <Reveal delay={100} className="relative">
              <SparkleCluster className="absolute -left-4 -top-6 z-10 text-sage lg:-left-8" />
              <img
                src={`${PHOTO_DIR}/619536859_122109863397206845_4754482213750700177_n.jpg`}
                alt="A kitchen we cleaned"
                className="h-[380px] w-full rounded-[28px_6px_28px_6px] object-cover sm:h-[460px] lg:h-[540px]"
              />
            </Reveal>
          </div>
        </section>

        {/* Who we are / owner */}
        <section className="relative bg-paper py-16 md:py-24">
          <div className="mx-auto grid max-w-5xl items-center gap-10 px-5 sm:px-7 md:grid-cols-[minmax(0,340px)_1fr] md:gap-16">
            <Reveal className="relative">
              <img
                src={hasOwner ? OWNER.photo : photos[3]}
                alt={hasOwner ? OWNER.name : 'A home we cleaned'}
                className="aspect-[4/5] w-full rotate-[-2deg] rounded-md border-[10px] border-white object-cover shadow-lg"
                loading="lazy"
              />
            </Reveal>
            <Reveal delay={80}>
              <h2 className="section-title">
                {hasOwner ? `Hi, I’m ${OWNER.name}.` : 'Locally owned, faith-driven, and fully insured.'}
              </h2>
              {hasOwner ? (
                OWNER.story.map((paragraph) => (
                  <p key={paragraph} className="mt-4 text-lg text-muted">
                    {paragraph}
                  </p>
                ))
              ) : (
                <>
                  <p className="mt-5 text-lg text-muted">
                    Rise &amp; Shine Housekeeping is a Christian-owned business with Greeneville roots. We clean with
                    integrity, care, and excellence, and we treat every home as a blessing.
                  </p>
                  <p className="mt-4 text-lg text-muted">
                    We use safer, eco-friendly products for families and pets, and we follow your notes every visit.
                  </p>
                </>
              )}
              {hasOwner && (
                <p className="mt-6 font-display text-2xl text-sage-dark">— {OWNER.name}</p>
              )}
            </Reveal>
          </div>
        </section>

        {/* Reviews */}
        <section className="py-16 md:py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-7">
            <h2 className="section-title">What neighbors are saying</h2>
            <div className="mt-10 grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
              <Reveal>
                <figure className="relative rounded-xl bg-navy p-8 text-white md:p-10">
                  <SparkleCluster className="absolute right-6 top-6 text-sage/70" />
                  <Stars />
                  <blockquote className="mt-5 font-display text-xl leading-[1.5] md:text-[26px]">
                    “{featured.review}”
                  </blockquote>
                  <figcaption className="mt-6 text-[15px] text-navy-soft">
                    <b className="text-white">{featured.name}</b> · {featured.town} · {featured.source},{' '}
                    {featured.date}
                  </figcaption>
                </figure>
              </Reveal>
              <div className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
                {otherReviews.map((item) => (
                  <figure key={item.name} className="border-l-[3px] border-sage/50 pl-4">
                    <Stars />
                    <blockquote className="mt-2 text-[15px] leading-relaxed text-ink">“{item.review}”</blockquote>
                    <figcaption className="mt-2 text-sm text-muted">
                      <b className="text-ink">{item.name}</b> · {item.town} · {item.source}, {item.date}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Photos */}
        <section className="pb-16 md:pb-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-7">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {photos.map((src, index) => (
                <img
                  key={src}
                  src={src}
                  alt="A home we cleaned"
                  loading="lazy"
                  className={`h-[200px] w-full rounded-lg object-cover md:h-[300px] ${index % 2 ? 'md:mt-10' : ''}`}
                />
              ))}
            </div>
            <p className="mt-6 text-center">
              <Link to="/gallery" className="text-link">
                See more of our work
              </Link>
            </p>
          </div>
        </section>

        {/* Services + how it works */}
        <section className="border-t border-line bg-paper py-16 md:py-24">
          <div className="mx-auto grid max-w-6xl gap-14 px-5 sm:px-7 lg:grid-cols-2 lg:gap-20">
            <div>
              <h2 className="section-title">Our services</h2>
              <ul className="mt-8 divide-y divide-line border-y border-line">
                {services.map((service) => (
                  <li key={service.to}>
                    <Link to={service.to} className="group flex items-baseline justify-between gap-6 py-5">
                      <span>
                        <span className="block font-display text-2xl text-navy transition group-hover:text-sage-dark">
                          {service.title}
                        </span>
                        <span className="mt-1 block text-muted">{service.copy}</span>
                      </span>
                      <span aria-hidden="true" className="text-xl text-sage transition group-hover:translate-x-1">
                        →
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="section-title">How it works</h2>
              <p className="mt-3 text-muted">A simple, three-step process designed to be clear, quick, and stress-free.</p>
              <ol className="mt-8 space-y-7">
                {steps.map((step, index) => (
                  <li key={step.title} className="flex gap-5">
                    <span className="font-display text-4xl leading-none text-sage">{index + 1}</span>
                    <span>
                      <span className="block text-lg font-semibold text-navy">{step.title}</span>
                      <span className="mt-1 block text-muted">{step.copy}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Call to action */}
        <section className="relative overflow-hidden bg-navy py-16 text-white md:py-20">
          <Swoosh className="pointer-events-none absolute -right-10 bottom-6 h-10 w-[420px] text-sage/25" />
          <div className="relative mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-5 sm:px-7 md:flex-row md:items-center">
            <div>
              <h2 className="font-display text-[34px] leading-[1.12] text-white md:text-[46px]">
                Ready for a cleaner space?
              </h2>
              <p className="mt-3 max-w-xl text-navy-soft">
                Request online in minutes. We will follow up within one business day to confirm your appointment.
              </p>
            </div>
            <div className="text-center">
              <Link to="/book" className="button-sage">
                Request your cleaning
              </Link>
              <a href="tel:+14234701429" className="mt-3 block text-navy-soft transition hover:text-white">
                or call/text (423) 470-1429
              </a>
            </div>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
};
