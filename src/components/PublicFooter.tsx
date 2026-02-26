export const PublicFooter = () => {
  return (
    <footer className="border-t border-white/10 bg-brand-700">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-11 text-sm text-brand-100 sm:px-6 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <img
              src="/rise-and-shine-logo-512.png"
              alt="Rise & Shine Housekeeping logo"
              className="h-10 w-10 rounded-full bg-white p-1"
            />
            <div>
              <p className="font-display text-lg text-white">Rise & Shine Housekeeping</p>
              <p className="text-xs text-brand-200">Residential & light commercial cleaning</p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {['Fully Insured', 'Eco-Friendly', 'Locally Owned'].map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-white/15 bg-white/8 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.04em] text-brand-100"
              >
                <span aria-hidden="true">✓</span>
                {item}
              </span>
            ))}
          </div>
          <a
            href="/book"
            className="mt-3 inline-flex items-center justify-center rounded-lg bg-white px-4 py-2 text-xs font-semibold text-brand-700 transition hover:bg-brand-50"
          >
            Request a Cleaning
          </a>
          <p className="mt-5 text-xs uppercase tracking-[0.28em] text-brand-200">Service Area</p>
          <p className="mt-1.5 text-sm text-brand-100">
            Greene County: Greeneville, Tusculum, Mosheim, Baileyton, Chuckey
          </p>
          <p className="mt-1 text-sm text-brand-100">Washington County by request: Johnson City, Jonesborough, Gray</p>
        </div>

        <div className="grid gap-1.5">
          <p className="text-xs uppercase tracking-[0.28em] text-brand-200">Quick Links</p>
          <a href="/" className="text-sm text-brand-100 transition hover:text-white">
            Home
          </a>
          <a href="/services" className="text-sm text-brand-100 transition hover:text-white">
            Services
          </a>
          <a href="/gallery" className="text-sm text-brand-100 transition hover:text-white">
            Gallery
          </a>
          <a href="/faq" className="text-sm text-brand-100 transition hover:text-white">
            FAQ
          </a>
          <a href="/service-area" className="text-sm text-brand-100 transition hover:text-white">
            Service Area
          </a>
        </div>

        <div className="grid gap-2.5">
          <p className="text-xs uppercase tracking-[0.28em] text-brand-200">Contact</p>
          <a href="tel:+14234701429" className="icon-hover inline-flex items-center gap-2 text-sm text-brand-100 transition hover:text-white">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand-500/20 text-brand-50">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="micro-icon">
                <path
                  d="M6.5 4H9L10.2 7.2L8.8 9.1C9.6 10.9 11.1 12.4 12.9 13.2L14.8 11.8L18 13V15.5C18 16.3 17.3 17 16.5 17C9.6 17 4 11.4 4 4.5C4 3.7 4.7 3 5.5 3H8"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            (423) 470-1429
          </a>
          <a
            href="mailto:hello@riseandshinetn.com"
            className="icon-hover inline-flex max-w-full items-center gap-2 text-sm text-brand-100 transition hover:text-white"
          >
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand-500/20 text-brand-50">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="micro-icon">
                <path
                  d="M4 6H20V18H4V6Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M4 8L12 13L20 8"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span className="min-w-0 break-all">hello@riseandshinetn.com</span>
          </a>
          <div className="mt-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-200">Business Hours</p>
            <p className="mt-1 text-sm text-brand-100">Monday-Friday, 8:00 AM-5:00 PM</p>
          </div>
          <div className="mt-1 text-sm text-brand-100">
            <span className="text-xs uppercase tracking-[0.28em] text-brand-200">Social</span>
            <div className="mt-2.5 flex items-center gap-3">
            <a
              href="https://www.facebook.com/profile.php?id=61586205366259"
              aria-label="Facebook"
              className="icon-hover inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand-500/20 text-brand-50 transition-all duration-200 hover:scale-105 hover:bg-brand-400/45 hover:text-white"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="micro-icon">
                <path
                  d="M14 9H16V6H14C11.8 6 10 7.8 10 10V12H8V15H10V21H13V15H15L16 12H13V10C13 9.4 13.4 9 14 9Z"
                  fill="currentColor"
                />
              </svg>
            </a>
            <a
              href="#"
              aria-label="Instagram"
              className="icon-hover inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand-500/20 text-brand-50 transition-all duration-200 hover:scale-105 hover:bg-brand-400/45 hover:text-white"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="micro-icon">
                <path
                  d="M7 3H17C19.2 3 21 4.8 21 7V17C21 19.2 19.2 21 17 21H7C4.8 21 3 19.2 3 17V7C3 4.8 4.8 3 7 3Z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
                <path
                  d="M12 8.5C13.9 8.5 15.5 10.1 15.5 12C15.5 13.9 13.9 15.5 12 15.5C10.1 15.5 8.5 13.9 8.5 12C8.5 10.1 10.1 8.5 12 8.5Z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
                <circle cx="17.3" cy="6.7" r="0.9" fill="currentColor" />
              </svg>
            </a>
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-white/12 bg-brand-800/35">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-5 py-2.5 text-xs text-brand-200 sm:px-6 md:flex-row">
          <p>© {new Date().getFullYear()} Rise & Shine Housekeeping. All rights reserved.</p>
          <a href="tel:+14234701429" className="text-brand-100 transition hover:text-white">
            Questions? Call or text anytime.
          </a>
        </div>
      </div>
    </footer>
  );
};
