import { Link } from 'react-router-dom';
import { PublicHeader } from '../../components/PublicHeader';
import { PublicFooter } from '../../components/PublicFooter';
import { Reveal } from '../../components/Reveal';

export const StandardCleanPage = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PublicHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden section-tint">
          <div className="absolute inset-0 bg-gradient-to-br from-brand-50 via-white to-brand-100" />
          <div className="relative mx-auto max-w-6xl px-6 py-16">
            <Reveal>
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-brand-600">Standard Clean</p>
              <h1 className="font-display text-4xl text-ink md:text-5xl">Reliable upkeep for busy schedules</h1>
              <p className="mt-4 max-w-2xl text-lg text-slate-600">
                Perfect for weekly or bi-weekly maintenance. Keep kitchens, baths, and living spaces consistently
                refreshed.
              </p>
              <div className="mt-6 flex flex-wrap gap-4">
                <Link to="/book" className="button">
                  Book now
                </Link>
                <Link to="/services" className="button-outline">
                  Back to services
                </Link>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="section-surface">
          <div className="mx-auto max-w-6xl px-6 py-16">
          <div className="grid gap-6 md:grid-cols-[1.1fr_0.9fr]">
            <Reveal>
              <div className="card p-6">
                <h2 className="text-lg font-semibold text-ink">What&apos;s included</h2>
                <ul className="mt-4 space-y-2 text-sm text-slate-600">
                  <li>Kitchen + bathroom wipe-down</li>
                  <li>Floors vacuumed and mopped</li>
                  <li>Dusting on reachable surfaces</li>
                  <li>Beds made and tidy reset</li>
                </ul>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <div className="card p-6">
                <h2 className="text-lg font-semibold text-ink">Ideal for</h2>
                <ul className="mt-4 space-y-2 text-sm text-slate-600">
                  <li>Recurring maintenance schedules</li>
                  <li>Busy households and families</li>
                  <li>Homes that stay fairly tidy week-to-week</li>
                </ul>
              </div>
            </Reveal>
          </div>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
};
