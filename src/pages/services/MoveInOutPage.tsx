import { Link } from 'react-router-dom';
import { PublicHeader } from '../../components/PublicHeader';
import { PublicFooter } from '../../components/PublicFooter';
import { Reveal } from '../../components/Reveal';

export const MoveInOutPage = () => {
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
                  Move In/Out
                </span>
                <span className="h-[1px] w-20 bg-brand-200" />
              </div>
              <h1 className="mt-4 font-display text-4xl text-ink md:text-5xl">A handoff-ready clean for transitions</h1>
              <p className="mt-4 max-w-2xl text-lg text-slate-600">
                Ideal for move-ins, move-outs, or prepping a home for new residents and real estate showings.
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

        <section className="section-surface section-pattern-dots section-noise">
          <div className="mx-auto max-w-6xl px-6 py-12">
            <div className="grid gap-4 md:grid-cols-3">
              {[
                { label: 'Typical visit', value: '4–6 hrs' },
                { label: 'Best for', value: 'Move out / Move in' },
                { label: 'Focus', value: 'Turnover ready' }
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-3xl border border-brand-100 bg-gradient-to-br from-white via-brand-50/60 to-white p-5 shadow-soft"
                >
                  <p className="text-xs uppercase tracking-[0.3em] text-brand-600">{item.label}</p>
                  <p className="mt-3 text-2xl font-semibold text-ink">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section-muted section-pattern-lines section-noise">
          <div className="mx-auto max-w-6xl px-6 py-16">
          <div className="grid gap-6 md:grid-cols-[1.1fr_0.9fr]">
            <Reveal>
              <div className="card p-6">
                <h2 className="text-lg font-semibold text-ink">What&apos;s included</h2>
                <ul className="mt-4 space-y-2 text-sm text-slate-600">
                  <li>Cabinets and drawers wiped out</li>
                  <li>Inside fridge + oven upon request</li>
                  <li>Walls, doors, and baseboards wiped</li>
                  <li>Floors scrubbed for handoff</li>
                </ul>
                <p className="mt-4 text-sm text-slate-600">
                  A thorough, handoff-ready clean so the space is ready for new occupants.
                </p>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <div className="card p-6">
                <h2 className="text-lg font-semibold text-ink">Ideal for</h2>
                <ul className="mt-4 space-y-2 text-sm text-slate-600">
                  <li>Move-in or move-out appointments</li>
                  <li>Rental turnovers or real estate listings</li>
                  <li>Prepping a home for new occupants</li>
                </ul>
              </div>
            </Reveal>
          </div>
          </div>
        </section>

        <section className="section-surface section-pattern-dots section-noise">
          <div className="mx-auto max-w-6xl px-6 py-16">
            <div className="grid gap-6 md:grid-cols-3">
              {[
                {
                  title: 'Turnover checklist',
                  items: ['Cabinets, drawers, shelves', 'Baseboards + doors', 'Floors and fixtures']
                },
                {
                  title: 'Add-on options',
                  items: ['Inside appliances', 'Interior windows', 'Garage sweep-out']
                },
                {
                  title: 'Best timing',
                  items: ['Before a move-out walk-through', 'Between tenants', 'Pre-listing prep']
                }
              ].map((block) => (
                <div
                  key={block.title}
                  className="rounded-3xl border border-slate-100 bg-white p-6 shadow-soft"
                >
                  <p className="text-xs uppercase tracking-[0.3em] text-brand-600">{block.title}</p>
                  <ul className="mt-4 space-y-2 text-sm text-slate-600">
                    {block.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section-surface section-pattern-lines section-noise">
          <div className="mx-auto max-w-6xl px-6 py-16">
            <div className="accent-card p-8 md:-mt-8">
              <h3 className="text-xl font-semibold text-ink">Pricing guidance</h3>
              <p className="mt-3 text-sm text-slate-600">
                Move-in/out cleanings vary by size and scope. We&apos;ll confirm details before scheduling.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/book" className="button">
                  Start booking
                </Link>
                <Link to="/services" className="button-outline">
                  Compare services
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
};
