import { useEffect, useMemo, useRef, useState } from 'react';
import { PublicHeader } from '../components/PublicHeader';
import { PublicFooter } from '../components/PublicFooter';
import { Reveal } from '../components/Reveal';
import { Link } from 'react-router-dom';
import { PageSEO } from '../components/PageSEO';

type GalleryPhoto = {
  src: string;
  alt: string;
  tag: string;
  category: 'Kitchens' | 'Bathrooms' | 'Floors' | 'Move-Out';
  index: number;
};

const galleryPhotos: Omit<GalleryPhoto, 'index'>[] = [
  {
    src: '/cleaning-pictures/619536859_122109863397206845_4754482213750700177_n.jpg',
    alt: 'Bright kitchen counters after cleaning',
    tag: 'Kitchen - Deep Clean',
    category: 'Kitchens'
  },
  {
    src: '/cleaning-pictures/622355956_122109863631206845_32578564772782742_n.jpg',
    alt: 'Living room surfaces polished and tidy',
    tag: 'Living Area - Standard Clean',
    category: 'Floors'
  },
  {
    src: '/cleaning-pictures/622413855_122109863439206845_4595286165246643990_n.jpg',
    alt: 'Bathroom sink and mirror detail clean',
    tag: 'Bathroom Detail',
    category: 'Bathrooms'
  },
  {
    src: '/cleaning-pictures/622586180_122109863535206845_4916570674263455330_n.jpg',
    alt: 'Kitchen stovetop and counters restored',
    tag: 'Move-Out Clean',
    category: 'Move-Out'
  },
  {
    src: '/cleaning-pictures/622716550_122109863481206845_8420345369354552748_n.jpg',
    alt: 'Dining area refreshed and spotless',
    tag: 'Dining Area Reset',
    category: 'Floors'
  },
  {
    src: '/cleaning-pictures/623175908_122109863589206845_3046129577679144930_n.jpg',
    alt: 'Bedroom surfaces dusted and reset',
    tag: 'Bedroom Refresh',
    category: 'Floors'
  },
  {
    src: '/cleaning-pictures/624574362_122109863673206845_2934742125102456133_n.jpg',
    alt: 'Entryway cleaned with tidy finish',
    tag: 'Move-In Prep',
    category: 'Move-Out'
  }
];

export const GalleryPage = () => {
  const [galleryPhoto, setGalleryPhoto] = useState<GalleryPhoto | null>(null);
  const [lightboxVisible, setLightboxVisible] = useState(false);
  const [activeCategory, setActiveCategory] = useState<'All' | GalleryPhoto['category']>('All');
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const triggerBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const filteredPhotos = useMemo(
    () => (activeCategory === 'All' ? galleryPhotos : galleryPhotos.filter((photo) => photo.category === activeCategory)),
    [activeCategory]
  );

  const lastOpenedIndex = useRef<number | null>(null);
  const openGallery = (index: number) => {
    lastOpenedIndex.current = index;
    setGalleryPhoto({ ...filteredPhotos[index], index });
    requestAnimationFrame(() => {
      setLightboxVisible(true);
      window.setTimeout(() => closeBtnRef.current?.focus(), 50);
    });
  };
  const closeGallery = () => {
    setLightboxVisible(false);
    const idx = lastOpenedIndex.current;
    window.setTimeout(() => {
      setGalleryPhoto(null);
      if (idx !== null) triggerBtnRefs.current[idx]?.focus();
    }, 180);
  };
  const goPrev = () => {
    if (!galleryPhoto) return;
    const nextIndex = (galleryPhoto.index - 1 + filteredPhotos.length) % filteredPhotos.length;
    setGalleryPhoto({ ...filteredPhotos[nextIndex], index: nextIndex });
  };
  const goNext = () => {
    if (!galleryPhoto) return;
    const nextIndex = (galleryPhoto.index + 1) % filteredPhotos.length;
    setGalleryPhoto({ ...filteredPhotos[nextIndex], index: nextIndex });
  };

  useEffect(() => {
    if (!galleryPhoto) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeGallery();
      if (event.key === 'ArrowLeft') goPrev();
      if (event.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [galleryPhoto, filteredPhotos]);

  useEffect(() => {
    setGalleryPhoto(null);
  }, [activeCategory]);

  useEffect(() => {
    if (!galleryPhoto) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [galleryPhoto]);

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <PageSEO
        title="Cleaning Gallery"
        description="Browse recent home cleanings by Rise & Shine Housekeeping in Greeneville and Greene County, TN. Kitchen, bathroom, floor, and move-out results from our team."
        path="/gallery"
        image="https://www.riseandshinetn.com/cleaning-pictures/622413855_122109863439206845_4595286165246643990_n.jpg"
        imageAlt="Bathroom freshly cleaned by Rise & Shine Housekeeping"
      />
      <PublicHeader />
      <main id="main-content" className="home-page flex-1 pb-20 md:pb-0">

        {/* ── Hero ───────────────────────────────────────────────── */}
        <section className="home-section">
          <div className="home-shell mx-auto max-w-6xl px-6 pt-12 pb-16">
            <Reveal>
              <div className="home-about-card">
                <div className="home-about-copy">
                  <p className="home-kicker">Gallery</p>
                  <h1 className="home-section-title text-4xl font-semibold text-ink md:text-5xl">
                    Recent cleanings
                  </h1>
                  <p className="home-section-text mt-4 text-lg text-slate-600">
                    A few fresh finishes from homes we&apos;ve cared for lately. Tap any photo to zoom in.
                  </p>
                  <div className="mt-6 inline-flex flex-col gap-2 rounded-2xl border border-brand-200 bg-white/90 px-5 py-4 shadow-soft">
                    <p className="text-sm tracking-[0.2em] text-[#86AA60]" aria-hidden="true">★★★★★</p>
                    <span className="sr-only">5 out of 5 stars</span>
                    <p className="text-sm font-medium text-slate-700">
                      &ldquo;Best cleaning service in Greeneville — my kitchen looked brand new.&rdquo;
                    </p>
                  </div>
                </div>
                <div className="home-about-image max-h-72">
                  <img
                    src="/cleaning-pictures/622716550_122109863481206845_8420345369354552748_n.jpg"
                    alt="Dining area refreshed and spotless after cleaning"
                    className="h-72 w-full object-cover"
                    loading="eager"
                  />
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── Gallery grid ───────────────────────────────────────── */}
        <section className="bg-[#f3f4ec] relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#022645]/[0.03] via-[#86AA60]/[0.06] to-transparent" />
          <div className="relative mx-auto max-w-6xl px-6 py-16">
            <Reveal delay={80}>
              <div className="mb-8 flex flex-wrap gap-2.5">
                {(['All', 'Kitchens', 'Bathrooms', 'Floors', 'Move-Out'] as const).map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    aria-pressed={activeCategory === category}
                    className={`rounded-full border px-4 py-2 text-sm font-semibold uppercase tracking-[0.1em] transition-all duration-200 ${
                      activeCategory === category
                        ? 'border-brand-700 bg-brand-700 text-white shadow-[0_8px_18px_rgba(2,38,69,0.22)]'
                        : 'border-slate-300 bg-white text-slate-700 hover:border-brand-400 hover:bg-brand-50'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </Reveal>
            <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
              {filteredPhotos.map((photo, index) => (
                <Reveal key={photo.src} delay={index * 70} variant="pop">
                  <button
                    ref={(el) => { triggerBtnRefs.current[index] = el; }}
                    type="button"
                    className="group mb-4 w-full overflow-hidden rounded-2xl border border-slate-100 bg-slate-900 shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_36px_rgba(2,38,69,0.22)] hover:ring-4 hover:ring-brand-500/80"
                    onClick={() => openGallery(index)}
                    aria-label={`View photo: ${photo.alt}`}
                  >
                    <div className="relative w-full overflow-hidden bg-slate-900">
                      <span className="absolute left-3 top-3 z-10 rounded-full border border-white/25 bg-black/60 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-white">
                        {photo.tag}
                      </span>
                      <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-slate-950/40 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                        <span className="rounded-full border border-white/35 bg-black/65 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-white">
                          View Photo
                        </span>
                      </div>
                      <img
                        src={photo.src}
                        alt={photo.alt}
                        className="block h-full w-full object-cover transition duration-300 backface-hidden transform-gpu will-change-transform group-hover:scale-105"
                        loading="lazy"
                      />
                    </div>
                  </button>
                </Reveal>
              ))}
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
                    Like what you see?
                  </h2>
                  <p className="mt-4 text-base leading-7 text-slate-700">
                    Every home in this gallery started with a simple request. Submit yours in minutes and
                    we&apos;ll follow up within one business day.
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
                  src="/cleaning-pictures/622413855_122109863439206845_4595286165246643990_n.jpg"
                  alt="Bathroom sink detail after cleaning"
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

      {galleryPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={galleryPhoto.alt}
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md transition-all duration-200 md:p-6 ${
            lightboxVisible ? 'bg-black/70 opacity-100' : 'bg-black/0 opacity-0'
          }`}
          onClick={closeGallery}
        >
          <div
            className={`relative max-h-[92dvh] max-w-[92vw] overflow-hidden rounded-3xl bg-white shadow-2xl transition-all duration-200 ${
              lightboxVisible ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-2 scale-[0.985] opacity-0'
            }`}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              ref={closeBtnRef}
              type="button"
              className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-black/60 text-white transition hover:bg-black/80"
              onClick={closeGallery}
              aria-label="Close image"
            >
              ✕
            </button>
            <button
              type="button"
              className="absolute left-4 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-black/60 text-white transition hover:bg-black/80"
              onClick={goPrev}
              aria-label="Previous image"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M15 5L8 12L15 19" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              className="absolute right-4 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-black/60 text-white transition hover:bg-black/80"
              onClick={goNext}
              aria-label="Next image"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M9 5L16 12L9 19" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div className="absolute left-4 top-4 rounded-full border border-white/35 bg-black/65 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-white">
              {galleryPhoto.tag}
            </div>
            <img
              src={galleryPhoto.src}
              alt={galleryPhoto.alt}
              className="block h-auto max-h-[90dvh] w-auto max-w-[90vw] object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};
