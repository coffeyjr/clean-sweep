import { Link } from 'react-router-dom';
import { PublicHeader } from '../components/PublicHeader';
import { PublicFooter } from '../components/PublicFooter';
import { Reveal } from '../components/Reveal';

const PHOTO_DIR = '/cleaning-pictures';

// "Meet your cleaner" section. Fill in a name and a photo path (e.g. '/owner.jpg' in /public)
// to switch the section to a personal introduction. Until then it shows a business intro.
const OWNER: { name: string; photo: string } = { name: '', photo: '' };

const reviews = [
  {
    quote:
      'I am thankful to have a godly, Christian woman who is trustworthy to come into my home and clean when I simply don’t have the time. My house looks amazing!',
    name: 'Rehea H.',
    place: 'Greene County',
    source: 'Google review'
  },
  {
    quote:
      'Dependable and trustworthy. We have 4 dogs and 8 cats, and Rise & Shine treated them like family. I’m already scheduled every two weeks.',
    name: 'Amanda W.',
    place: 'Greene County',
    source: 'Facebook review'
  }
];

const services = [
  {
    title: 'Standard clean',
    to: '/services/standard-clean',
    body: 'Kitchens, bathrooms, floors and dusting, done the same careful way every visit.',
    bestFor: 'Best for weekly or every-other-week visits'
  },
  {
    title: 'Deep clean',
    to: '/services/deep-clean',
    body: 'Baseboards, cabinet fronts, the inside of the oven and all the spots that get skipped.',
    bestFor: 'Best for a first visit or a seasonal reset'
  },
  {
    title: 'Move in / out',
    to: '/services/move-in-out',
    body: 'Inside cabinets and drawers, appliances and floors, so the home is ready to hand over.',
    bestFor: 'Best for renters, sellers and landlords'
  },
  {
    title: 'Office refresh',
    to: '/services/office-refresh',
    body: 'Desks, restrooms, floors and trash for small offices and studios.',
    bestFor: 'Best for small local businesses'
  }
];

const photos = [
  { src: `${PHOTO_DIR}/622716550_122109863481206845_8420345369354552748_n.jpg`, caption: 'Living room' },
  { src: `${PHOTO_DIR}/622586180_122109863535206845_4916570674263455330_n.jpg`, caption: 'Kitchen' },
  { src: `${PHOTO_DIR}/624574362_122109863673206845_2934742125102456133_n.jpg`, caption: 'Dining room' }
];

const steps = [
  { title: 'Tell us about your home', body: 'Fill out a short request online, or just call or text.' },
  {
    title: 'We confirm the details',
    body: 'We’ll reach out within one business day, and visit first if your home needs it.'
  },
  { title: 'Come home to clean', body: 'We arrive in your time window and follow your notes, every time.' }
];

export const HomePage = () => {
  const hasOwner = Boolean(OWNER.name && OWNER.photo);

  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <PublicHeader />
      <main className="flex-1">
        {/* Hero */}
        <section className="py-10 md:py-16 lg:pb-20">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 sm:px-7 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
            <Reveal>
              <p className="eyebrow">House cleaning in Greeneville &amp; Greene County</p>
              <h1 className="font-display text-[42px] leading-[1.08] text-navy sm:text-[54px] lg:text-[64px]">
                Dust bunnies don’t have a <span className="text-sage">prayer.</span>
              </h1>
              <p className="mt-5 max-w-[500px] text-lg text-muted md:text-xl">
                Dependable, detail-minded cleaning from a local, Christian-owned business that treats your home like
                it’s our own.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/book" className="button">
                  Book a cleaning
                </Link>
                <a href="tel:+14234701429" className="button-outline">
                  Call or text (423) 470-1429
                </a>
              </div>
              <p className="mt-6 text-[15px] text-muted">
                <strong className="text-ink">Fully insured.</strong> We reply within one business day.
              </p>
            </Reveal>
            <Reveal delay={100} className="relative">
              <img
                src={`${PHOTO_DIR}/619536859_122109863397206845_4754482213750700177_n.jpg`}
                alt="A freshly cleaned farmhouse kitchen with a wood island"
                className="h-[380px] w-full rounded-xl object-cover sm:h-[460px] lg:h-[560px]"
              />
              <div className="absolute bottom-3 left-3 max-w-[260px] rounded-lg bg-paper px-5 py-4 text-[15px] shadow-lg lg:-left-7 lg:bottom-9">
                <span className="block text-[13px] font-bold text-sage">RECENT DEEP CLEAN</span>
                A farmhouse kitchen in Greene County
              </div>
            </Reveal>
          </div>
        </section>

        {/* About / owner */}
        <section className="border-y border-line bg-paper py-16 md:py-24">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 sm:px-7 md:grid-cols-[380px_1fr] md:gap-16">
            <Reveal>
              <img
                src={hasOwner ? OWNER.photo : `${PHOTO_DIR}/622413855_122109863439206845_4595286165246643990_n.jpg`}
                alt={hasOwner ? OWNER.name : 'A bright, freshly cleaned entryway'}
                className="aspect-[4/3] w-full rounded-xl object-cover md:aspect-[4/5]"
                loading="lazy"
              />
            </Reveal>
            <Reveal delay={80}>
              <p className="eyebrow">{hasOwner ? 'Meet your cleaner' : 'Who we are'}</p>
              <h2 className="section-title">
                {hasOwner
                  ? `Hi, I’m ${OWNER.name}. I clean every home like it’s my own.`
                  : 'A local business that cleans every home like it’s our own.'}
              </h2>
              <p className="mt-5 max-w-[600px] text-muted">
                Rise &amp; Shine started with a simple idea: people deserve someone they can trust in their home. We
                show up when we say we will, follow your notes, and treat your pets like family.
              </p>
              <p className="mt-4 max-w-[600px] text-muted">
                Our faith shapes how we work: honestly, carefully, and with respect for every home and every family.
              </p>
              {hasOwner && <p className="mt-6 font-display text-2xl text-navy">— {OWNER.name}, founder</p>}
            </Reveal>
          </div>
        </section>

        {/* Services */}
        <section className="py-16 md:py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-7">
            <div className="mb-10 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="eyebrow">What we do</p>
                <h2 className="section-title">Four ways we can help</h2>
              </div>
              <Link to="/services" className="text-link">
                Compare services
              </Link>
            </div>
            <div className="grid border-t border-line md:grid-cols-2 lg:grid-cols-4">
              {services.map((service) => (
                <Link
                  key={service.to}
                  to={service.to}
                  className="group border-b border-line py-6 lg:border-b-0 lg:border-r lg:px-6 lg:first:pl-0 lg:last:border-r-0 lg:last:pr-0"
                >
                  <h3 className="font-display text-2xl text-navy transition group-hover:text-sage-dark">
                    {service.title}
                  </h3>
                  <p className="mt-2.5 text-base text-muted">{service.body}</p>
                  <p className="mt-3 text-sm font-semibold text-sage">{service.bestFor}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Our work */}
        <section className="pb-16 md:pb-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-7">
            <div className="mb-10 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="eyebrow">Our work</p>
                <h2 className="section-title">Real homes we’ve cleaned</h2>
              </div>
              <Link to="/gallery" className="text-link">
                See more photos
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-[1.3fr_1fr_1fr]">
              {photos.map((photo, index) => (
                <figure key={photo.src} className={index === 0 ? 'col-span-2 md:col-span-1' : ''}>
                  <img
                    src={photo.src}
                    alt={photo.caption}
                    loading="lazy"
                    className="h-[240px] w-full rounded-xl object-cover md:h-[420px]"
                  />
                  <figcaption className="mt-2.5 text-sm text-muted">{photo.caption}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* Reviews */}
        <section className="bg-sage-soft py-16 md:py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-7">
            <p className="eyebrow">From our neighbors</p>
            <h2 className="section-title mb-10">What customers say</h2>
            <div className="grid gap-10 md:grid-cols-2 md:gap-12">
              {reviews.map((review) => (
                <Reveal key={review.name}>
                  <blockquote className="font-display text-xl leading-[1.45] text-navy md:text-2xl">
                    <span aria-hidden="true" className="mb-3 block text-6xl leading-[0.6] text-sage">
                      “
                    </span>
                    {review.quote}
                    <cite className="mt-4 block font-sans text-[15px] not-italic text-muted">
                      <b className="text-ink">{review.name}</b> · {review.place} · {review.source}
                    </cite>
                  </blockquote>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="py-16 md:py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-7">
            <p className="eyebrow">How it works</p>
            <h2 className="section-title mb-10">Booking is simple</h2>
            <ol className="grid gap-10 md:grid-cols-3">
              {steps.map((step, index) => (
                <li key={step.title}>
                  <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-sage font-display text-xl text-white">
                    {index + 1}
                  </span>
                  <h3 className="font-display text-2xl text-navy">{step.title}</h3>
                  <p className="mt-2 text-muted">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Call to action */}
        <section className="bg-navy py-16 text-white md:py-20">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-5 sm:px-7 md:flex-row md:items-center">
            <div>
              <h2 className="max-w-[620px] font-display text-[34px] leading-[1.12] text-white md:text-[46px]">
                Ready for a home that feels like a fresh start?
              </h2>
              <p className="mt-3 text-navy-soft">
                Serving Greeneville, Tusculum, Mosheim, Baileyton, Chuckey and nearby.
              </p>
            </div>
            <div className="text-center">
              <Link to="/book" className="button-sage">
                Book a cleaning
              </Link>
              <a href="tel:+14234701429" className="mt-3 block text-navy-soft transition hover:text-white">
                or call (423) 470-1429
              </a>
            </div>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
};
