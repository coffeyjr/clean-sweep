import { Link } from 'react-router-dom';

// Add the Instagram profile URL here to show the Instagram link in the footer.
const INSTAGRAM_URL = '';
const FACEBOOK_URL = 'https://www.facebook.com/profile.php?id=61586205366259';

const footerLinks = [
  { label: 'Home', to: '/' },
  { label: 'Services', to: '/services' },
  { label: 'Our work', to: '/gallery' },
  { label: 'Service area', to: '/service-area' },
  { label: 'FAQ', to: '/faq' },
  { label: 'Book a cleaning', to: '/book' }
];

export const PublicFooter = () => {
  return (
    <footer className="bg-navy-dark text-[15px] text-navy-soft">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-7 md:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/rise-and-shine-logo-512.png"
              alt="Rise & Shine Housekeeping logo"
              className="h-12 w-12 rounded-lg bg-paper object-contain p-1"
            />
            <span className="font-display text-xl text-white">Rise &amp; Shine Housekeeping</span>
          </Link>
          <p className="mt-4 max-w-sm">
            Local, Christian-owned house cleaning for Greeneville, Greene County, and nearby Washington County.
          </p>
          <p className="mt-4 max-w-sm text-sm">
            Greeneville · Tusculum · Mosheim · Baileyton · Chuckey
            <br />
            Johnson City · Jonesborough · Gray by request
          </p>
        </div>

        <div>
          <p className="font-semibold text-white">Explore</p>
          <ul className="mt-3 grid gap-2">
            {footerLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="transition hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="font-semibold text-white">Get in touch</p>
          <ul className="mt-3 grid gap-2">
            <li>
              <a href="tel:+14234701429" className="transition hover:text-white">
                Call or text (423) 470-1429
              </a>
            </li>
            <li>
              <a href="mailto:hello@riseandshinetn.com" className="break-all transition hover:text-white">
                hello@riseandshinetn.com
              </a>
            </li>
            <li>Monday to Friday, 8 AM to 5 PM</li>
            <li className="flex gap-4 pt-2">
              <a href={FACEBOOK_URL} className="font-semibold text-white underline-offset-4 hover:underline">
                Facebook
              </a>
              {INSTAGRAM_URL && (
                <a href={INSTAGRAM_URL} className="font-semibold text-white underline-offset-4 hover:underline">
                  Instagram
                </a>
              )}
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-1 px-5 py-5 text-sm sm:px-7 md:flex-row">
          <p>© {new Date().getFullYear()} Rise &amp; Shine Housekeeping. Fully insured.</p>
          <p>Greeneville, Tennessee</p>
        </div>
      </div>
    </footer>
  );
};
