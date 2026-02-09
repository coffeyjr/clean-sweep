import { useState } from 'react';
import { PublicHeader } from '../components/PublicHeader';
import { PublicFooter } from '../components/PublicFooter';
import { Reveal } from '../components/Reveal';

type GalleryPhoto = {
  src: string;
  alt: string;
  index: number;
};

const galleryPhotos = [
  {
    src: '/cleaning-pictures/619536859_122109863397206845_4754482213750700177_n.jpg',
    alt: 'Bright kitchen counters after cleaning'
  },
  {
    src: '/cleaning-pictures/622355956_122109863631206845_32578564772782742_n.jpg',
    alt: 'Living room surfaces polished and tidy'
  },
  {
    src: '/cleaning-pictures/622413855_122109863439206845_4595286165246643990_n.jpg',
    alt: 'Bathroom sink and mirror detail clean'
  },
  {
    src: '/cleaning-pictures/622586180_122109863535206845_4916570674263455330_n.jpg',
    alt: 'Kitchen stovetop and counters restored'
  },
  {
    src: '/cleaning-pictures/622716550_122109863481206845_8420345369354552748_n.jpg',
    alt: 'Dining area refreshed and spotless'
  },
  {
    src: '/cleaning-pictures/623175908_122109863589206845_3046129577679144930_n.jpg',
    alt: 'Bedroom surfaces dusted and reset'
  },
  {
    src: '/cleaning-pictures/624574362_122109863673206845_2934742125102456133_n.jpg',
    alt: 'Entryway cleaned with tidy finish'
  }
];

export const GalleryPage = () => {
  const [galleryPhoto, setGalleryPhoto] = useState<GalleryPhoto | null>(null);
  const galleryCount = galleryPhotos.length;

  const openGallery = (index: number) => setGalleryPhoto({ ...galleryPhotos[index], index });
  const closeGallery = () => setGalleryPhoto(null);
  const goPrev = () => {
    if (!galleryPhoto) return;
    const nextIndex = (galleryPhoto.index - 1 + galleryCount) % galleryCount;
    setGalleryPhoto({ ...galleryPhotos[nextIndex], index: nextIndex });
  };
  const goNext = () => {
    if (!galleryPhoto) return;
    const nextIndex = (galleryPhoto.index + 1) % galleryCount;
    setGalleryPhoto({ ...galleryPhotos[nextIndex], index: nextIndex });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PublicHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden section-tint section-pattern-lines section-noise">
          <div className="absolute inset-0 bg-gradient-to-br from-brand-50 via-white to-brand-100" />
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
            </Reveal>
          </div>
        </section>

        <section className="section-surface section-pattern-dots section-noise">
          <div className="mx-auto max-w-6xl px-6 py-16">
            <div className="columns-1 gap-6 sm:columns-2 lg:columns-3">
              {galleryPhotos.map((photo, index) => (
                <Reveal key={photo.src} delay={80}>
                  <button
                    type="button"
                    className="group mb-6 w-full overflow-hidden rounded-2xl border border-slate-100 bg-slate-900 shadow-soft transition hover:ring-4 hover:ring-brand-500/80"
                    onClick={() => openGallery(index)}
                  >
                    <div className="relative w-full overflow-hidden bg-slate-900">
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
      </main>
      <PublicFooter />

      {galleryPhoto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-6" onClick={closeGallery}>
          <div
            className="relative max-w-[92vw] overflow-hidden rounded-3xl bg-white shadow-2xl"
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
            <img src={galleryPhoto.src} alt={galleryPhoto.alt} className="max-h-[85vh] w-full object-contain" />
          </div>
        </div>
      )}
    </div>
  );
};
