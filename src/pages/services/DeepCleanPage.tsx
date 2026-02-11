import { Link } from 'react-router-dom';
import { PublicHeader } from '../../components/PublicHeader';
import { PublicFooter } from '../../components/PublicFooter';
import { Reveal } from '../../components/Reveal';
import {
  CalendarIcon,
  CabinetIcon,
  DustIcon,
  FridgeIcon,
  SparkleIcon,
  HomeIcon,
  StarIcon,
  TrimIcon,
  WindowIcon,
  CheckIcon,
  PlusIcon,
  InfoIcon
} from '../../components/ListIcons';

export const DeepCleanPage = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PublicHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden section-surface">
          <div className="relative mx-auto max-w-6xl px-6 py-16">
            <Reveal>
              <div className="inline-flex items-center gap-3">
                <span className="rounded-full bg-brand-700/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-brand-700">
                  Deep Clean
                </span>
                <span className="h-[1px] w-16 bg-brand-200" />
              </div>
              <h1 className="mt-4 font-display text-4xl text-ink md:text-5xl">A detailed reset for every room</h1>
              <p className="mt-4 max-w-2xl text-lg text-slate-600">
                Best for seasonal resets or first-time visits when you want every room detailed beyond routine upkeep.
              </p>
              <div className="mt-6 flex flex-wrap gap-4">
                <Link to="/book?service=Deep%20Clean" className="button">
                  Request now
                </Link>
                <Link to="/services" className="button-outline">
                  Back to services
                </Link>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="section-muted">
          <div className="mx-auto max-w-6xl px-6 py-12">
            <div className="grid gap-4 md:grid-cols-3">
              {[
                { label: 'Typical visit', value: '3–5 hrs' },
                { label: 'Best for', value: 'Seasonal resets' },
                { label: 'Focus', value: 'Detail work' }
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-3xl border-2 border-brand-200 bg-white p-5 shadow-soft"
                >
                  <p className="text-xs uppercase tracking-[0.3em] text-brand-600">{item.label}</p>
                  <p className="mt-3 text-2xl font-semibold text-ink">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section-surface">
          <div className="mx-auto max-w-6xl px-6 py-16">
          <div className="grid gap-6 md:grid-cols-[1.1fr_0.9fr]">
            <Reveal>
              <div className="card p-6">
                <h2 className="text-lg font-semibold text-ink">What&apos;s included</h2>
                <ul className="mt-4 space-y-2 text-sm text-slate-600">
                  {[
                    { text: 'Baseboards, doors, and sliding doors detailed', icon: TrimIcon },
                    { text: 'Oven hood and cabinet exteriors cleaned', icon: CabinetIcon },
                    { text: 'Deep scrub showers and bathroom exhaust fans', icon: SparkleIcon },
                    { text: 'Ceiling fans and high-detail dusting', icon: DustIcon },
                    { text: 'Inside oven and refrigerator cleaned', icon: FridgeIcon },
                    { text: 'Interior windows and fold-in exterior bottom windows', icon: WindowIcon }
                  ].map((item) => (
                    <li key={item.text} className="flex items-center gap-3">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-700/10 text-brand-700">
                        <item.icon className="h-3.5 w-3.5" />
                      </span>
                      <span>{item.text}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-sm text-slate-600">
                  Top to bottom, inside and out, with focus on detail areas usually skipped during routine cleanings.
                </p>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <div className="card p-6">
                <h2 className="text-lg font-semibold text-ink">Ideal for</h2>
                <ul className="mt-4 space-y-2 text-sm text-slate-600">
                  {[
                    { text: 'Seasonal or quarterly refreshes', icon: CalendarIcon },
                    { text: 'First-time cleans or resets', icon: SparkleIcon },
                    { text: 'Homes needing extra detail work', icon: HomeIcon }
                  ].map((item) => (
                    <li key={item.text} className="flex items-center gap-3">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-700/10 text-brand-700">
                        <item.icon className="h-3.5 w-3.5" />
                      </span>
                      <span>{item.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
          </div>
        </section>

        <section className="section-muted">
          <div className="mx-auto max-w-6xl px-6 py-16">
            <div className="grid gap-6 md:grid-cols-3">
              {[
                {
                  title: 'Detail focus',
                  items: [
                    { text: 'Baseboards, doors, trim', icon: TrimIcon },
                    { text: 'Fixtures, vents, and fans', icon: DustIcon },
                    { text: 'Corners, grout, and buildup zones', icon: StarIcon }
                  ]
                },
                {
                  title: 'Add-on options',
                  items: [
                    { text: 'Inside appliances', icon: FridgeIcon },
                    { text: 'Interior windows', icon: WindowIcon },
                    { text: 'Cabinet interiors', icon: CabinetIcon }
                  ]
                },
                {
                  title: 'Good to know',
                  items: [
                    { text: 'Seasonal resets', icon: CalendarIcon },
                    { text: 'First-time cleans', icon: StarIcon },
                    { text: 'Before special events', icon: CalendarIcon }
                  ]
                }
              ].map((block) => {
                const ItemIcon = block.title.includes('Add-on')
                  ? PlusIcon
                  : block.title.includes('Good to know')
                    ? InfoIcon
                    : CheckIcon;
                return (
                <div
                  key={block.title}
                  className="rounded-3xl border border-slate-100 bg-white p-6 shadow-soft"
                >
                  <p className="text-xs uppercase tracking-[0.3em] text-brand-600">{block.title}</p>
                  <ul className="mt-4 space-y-2 text-sm text-slate-600">
                    {block.items.map((item) => (
                      <li key={item.text} className="flex items-center gap-3">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-700/10 text-brand-700">
                          <ItemIcon className="h-3.5 w-3.5" />
                        </span>
                        <span>{item.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
              })}
            </div>
          </div>
        </section>

        <section className="section-surface">
          <div className="mx-auto max-w-6xl px-6 py-16">
            <div className="accent-card p-8 md:-mt-8">
              <h3 className="text-xl font-semibold text-ink">Pricing guidance</h3>
              <p className="mt-3 text-sm text-slate-600">
                Deep cleans are priced by size and level of detail. We confirm scope before arrival.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/book?service=Deep%20Clean" className="button">
                  Request a cleaning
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
