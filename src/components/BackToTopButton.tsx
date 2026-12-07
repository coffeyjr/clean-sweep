import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

export const BackToTopButton = () => {
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  // The booking page has a sticky submit bar on mobile; sit above it there, low in the corner everywhere else.
  const hasMobileBar = useLocation().pathname === '/book';

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 420);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const syncModalState = () => {
      setModalOpen(document.body.style.overflow === 'hidden');
    };
    syncModalState();
    const observer = new MutationObserver(syncModalState);
    observer.observe(document.body, { attributes: true, attributeFilter: ['style', 'class'] });
    return () => observer.disconnect();
  }, []);

  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className={`back-to-top-btn fixed right-4 z-40 inline-flex h-11 w-11 items-center justify-center rounded-full border border-brand-200 bg-white text-brand-700 shadow-elev-sm sm:right-6 sm:h-12 sm:w-12 ${
        hasMobileBar ? 'bottom-28 lg:bottom-6' : 'bottom-5 sm:bottom-6'
      } ${
        showScrollTop && !modalOpen ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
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
  );
};
