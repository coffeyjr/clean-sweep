import { useEffect, useMemo, useState } from 'react';
import { PublicHeader } from '../components/PublicHeader';
import { PublicFooter } from '../components/PublicFooter';
import { Reveal } from '../components/Reveal';
import { Link } from 'react-router-dom';

type GalleryPhoto = {
  src: string;
  alt: string;
  tag: string;
  category: 'Kitchens' | 'Bathrooms' | 'Floors' | 'Move-Out';
  index: number;
};

const galleryPhotos = [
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
  const filteredPhotos = useMemo(
    () => (activeCategory === 'All' ? galleryPhotos : galleryPhotos.filter((photo) => photo.category === activeCategory)),
    [activeCategory]
  );

  const openGallery = (index: number) => {
    setGalleryPhoto({ ...filteredPhotos[index], index });
    requestAnimationFrame(() => setLightboxVisible(true));
  };
  const closeGallery = () => {
    setLightboxVisible(false);
    window.setTimeout(() => setGalleryPhoto(null), 180);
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
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PublicHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden section-surface">
          <div className="relative mx-auto max-w-6xl px-6 py-16">
            <Reveal>
              <div className="inline-flex items-center gap-3">
                <span className="rounded-full bg-brand-700/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-brand-700">
                  Gallery
                </span>
                <span className="h-[1px] w-16 bg-brand-200" />
              </div>
              <h1 className="mt-4 font-display text-4xl text-ink md:text-5xl">Recent cleanings</h1>
              <p className="mt-4 max-w-2xl text-lg text-slate-600">
                A few fresh finishes from homes we&apos;ve cared for lately. Tap any photo to zoom.
              </p>
              <div className="mt-6 inline-flex max-w-2xl flex-col gap-2 rounded-2xl border border-brand-200 bg-white/90 px-5 py-4 shadow-soft">
                <p className="text-sm tracking-[0.2em] text-[#86AA60]">★★★★★</p>
                <p className="text-sm font-medium text-slate-700">
                  &ldquo;Best cleaning service in Greeneville - my kitchen looked brand new.&rdquo;
                </p>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="section-muted relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#022645]/[0.03] via-[#86AA60]/[0.06] to-transparent" />
          <div className="relative mx-auto max-w-6xl px-6 py-16">
            <Reveal delay={80}>
              <div className="mb-6 flex flex-wrap gap-2">
                {(['All', 'Kitchens', 'Bathrooms', 'Floors', 'Move-Out'] as const).map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] transition-all duration-200 ${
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
                    type="button"
                    className="group mb-4 w-full overflow-hidden rounded-2xl border border-slate-100 bg-slate-900 shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_36px_rgba(2,38,69,0.22)] hover:ring-4 hover:ring-brand-500/80"
                    onClick={() => openGallery(index)}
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
            <Reveal delay={120}>
              <div className="mt-10 rounded-2xl border border-brand-200 bg-gradient-to-r from-brand-700/[0.04] to-[#86AA60]/[0.08] p-6 text-center shadow-soft">
                <p className="text-lg font-semibold text-ink">Like what you see? Let&apos;s make your home shine.</p>
                <Link to="/book" className="button mt-4">
                  Request a Cleaning
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      </main>
      <PublicFooter />

      {galleryPhoto && (
        <div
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
                <path
                  d="M15 5L8 12L15 19"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <button
              type="button"
              className="absolute right-4 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-black/60 text-white transition hover:bg-black/80"
              onClick={goNext}
              aria-label="Next image"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M9 5L16 12L9 19"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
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
