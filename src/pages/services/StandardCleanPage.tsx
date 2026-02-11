import { Link } from 'react-router-dom';
import { PublicHeader } from '../../components/PublicHeader';
import { PublicFooter } from '../../components/PublicFooter';
import { Reveal } from '../../components/Reveal';
import {
  CalendarIcon,
  BedIcon,
  FridgeIcon,
  KitchenIcon,
  CheckIcon,
  PlusIcon,
  RestroomIcon,
  VacuumIcon,
  WindowIcon,
  LaundryIcon,
  LeafIcon,
  NoteIcon,
  HomeIcon,
  SparkleIcon,
  UsersIcon,
  InfoIcon
} from '../../components/ListIcons';

export const StandardCleanPage = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PublicHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden section-surface">
          <div className="relative mx-auto max-w-6xl px-6 py-16">
            <Reveal>
              <div className="inline-flex items-center gap-3">
                <span className="rounded-full bg-brand-700/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-brand-700">
                  Standard Clean
                </span>
                <span className="h-[1px] w-20 bg-brand-200" />
              </div>
              <h1 className="mt-4 font-display text-4xl text-ink md:text-5xl">Reliable upkeep for busy schedules</h1>
              <p className="mt-4 max-w-2xl text-lg text-slate-600">
                Designed for routine upkeep. We keep kitchens, baths, and living areas consistently refreshed between
                visits.
              </p>
              <div className="mt-6 flex flex-wrap gap-4">
                <Link to="/book?service=Standard%20Clean" className="button">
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
                { label: 'Typical visit', value: '2–3 hrs' },
                { label: 'Best for', value: 'Weekly / Bi-weekly' },
                { label: 'Focus', value: 'Consistency' }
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
                    { text: 'Dusting all surfaces in bedrooms and living areas', icon: SparkleIcon },
                    { text: 'Vacuuming throughout bedrooms and living areas', icon: VacuumIcon },
                    { text: 'Mopping hard floors where applicable', icon: BedIcon },
                    { text: 'Bathrooms: sanitize surfaces, shower/tub, toilet, mirrors, sinks, and floors', icon: RestroomIcon },
                    { text: 'Kitchen: clean counters, wipe oven/refrigerator exteriors, vacuum and mop floors', icon: KitchenIcon }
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
                  Before service, we confirm cleaning-product sensitivities and pet details so your visit is tailored to your home.
                </p>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <div className="card p-6">
                <h2 className="text-lg font-semibold text-ink">Ideal for</h2>
                <ul className="mt-4 space-y-2 text-sm text-slate-600">
                  {[
                    { text: 'Weekly or bi-weekly maintenance', icon: CalendarIcon },
                    { text: 'Busy households and families', icon: UsersIcon },
                    { text: 'Homes that stay tidy between visits', icon: HomeIcon }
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
                  title: 'Room checklist',
                  items: [
                    { text: 'Kitchen counters + sink', icon: KitchenIcon },
                    { text: 'Bathrooms cleaned + mirrors', icon: RestroomIcon },
                    { text: 'Living areas dusted + reset', icon: SparkleIcon }
                  ]
                },
                {
                  title: 'Add-on options',
                  items: [
                    { text: 'Inside fridge or oven', icon: FridgeIcon },
                    { text: 'Laundry folding', icon: LaundryIcon },
                    { text: 'Interior windows', icon: WindowIcon }
                  ]
                },
                {
                  title: 'Good to know',
                  items: [
                    { text: 'Eco-friendly supplies', icon: LeafIcon },
                    { text: 'We follow your notes', icon: NoteIcon },
                    { text: 'Flexible scheduling', icon: CalendarIcon }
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
                Standard cleans are priced by home size and frequency. We confirm everything before your visit.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/book?service=Standard%20Clean" className="button">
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
