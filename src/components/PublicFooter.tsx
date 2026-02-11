export const PublicFooter = () => {
  return (
    <footer className="border-t border-brand-800 bg-brand-700">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 text-sm text-brand-100 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <img
              src="/clean-sweep-logo-512.png"
              alt="Clean Sweep logo"
              className="h-10 w-10 rounded-full bg-white p-1"
            />
            <div>
              <p className="font-display text-lg text-white">Clean Sweep</p>
              <p className="text-xs text-brand-200">Residential & light commercial cleaning</p>
            </div>
          </div>
          <p className="mt-4 max-w-sm text-sm text-brand-100/90">
            Faith-driven, detail-focused cleaning for homes across Greene County. We treat every home with care and
            respect.
          </p>
          <p className="mt-4 text-xs uppercase tracking-[0.28em] text-brand-200">Service Area</p>
          <p className="mt-2 text-sm text-brand-100">Greene County, Greeneville, TN</p>
        </div>

        <div className="grid gap-3">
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

        <div className="grid gap-3">
          <p className="text-xs uppercase tracking-[0.28em] text-brand-200">Contact</p>
          <a href="tel:+14234701429" className="text-sm text-brand-100 transition hover:text-white">
            (423) 470-1429
          </a>
          <a href="mailto:hello@cleansweep-tn.com" className="text-sm text-brand-100 transition hover:text-white">
            hello@cleansweep-tn.com
          </a>
          <div className="mt-2 text-sm text-brand-100">
            <span className="text-xs uppercase tracking-[0.28em] text-brand-200">Social</span>
            <div className="mt-3 flex items-center gap-3">
            <a
              href="https://www.facebook.com/profile.php?id=61586205366259"
              aria-label="Facebook"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand-500/20 text-brand-50 transition hover:bg-brand-500/35 hover:text-white"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M14 9H16V6H14C11.8 6 10 7.8 10 10V12H8V15H10V21H13V15H15L16 12H13V10C13 9.4 13.4 9 14 9Z"
                  fill="currentColor"
                />
              </svg>
            </a>
            <a
              href="#"
              aria-label="Instagram"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand-500/20 text-brand-50 transition hover:bg-brand-500/35 hover:text-white"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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
      <div className="border-t border-brand-800/80">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 py-4 text-xs text-brand-200 md:flex-row">
          <p>© {new Date().getFullYear()} Clean Sweep. All rights reserved.</p>
          <p>Questions? Call or text anytime.</p>
        </div>
      </div>
    </footer>
  );
};
