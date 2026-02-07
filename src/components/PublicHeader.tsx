import { Link, NavLink } from 'react-router-dom';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  isActive
    ? 'text-brand-700 font-semibold'
    : 'text-slate-600 hover:text-brand-700';

export const PublicHeader = () => {
  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur border-b border-slate-100">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-3">
          <img
            src="/clean-sweep-logo-512.png"
            alt="Clean Sweep logo"
            className="h-10 w-10 rounded-full object-contain"
          />
          <span className="font-display text-2xl text-ink">Clean Sweep</span>
        </Link>
        <nav className="flex items-center gap-6 text-sm">
          <NavLink to="/" className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/book" className={navLinkClass}>
            Book
          </NavLink>
        </nav>
      </div>
    </header>
  );
};
