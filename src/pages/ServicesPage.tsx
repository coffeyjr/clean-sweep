import { Link, useNavigate } from 'react-router-dom';
import { PublicHeader } from '../components/PublicHeader';
import { PublicFooter } from '../components/PublicFooter';
import { Reveal } from '../components/Reveal';
import {
  BedIcon,
  CabinetIcon,
  DeskIcon,
  DoorIcon,
  KitchenIcon,
  ChecklistIcon,
  RestroomIcon,
  ClockIcon,
  FridgeIcon,
  MopIcon,
  SparkleIcon,
  StarIcon,
  TrashIcon,
  VacuumIcon,
  WindowIcon,
  TrimIcon
} from '../components/ListIcons';

export const ServicesPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PublicHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden section-surface">
          <div className="relative mx-auto max-w-6xl px-6 py-16">
            <Reveal>
              <div className="inline-flex items-center gap-3">
                <span className="rounded-full bg-brand-700/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-brand-700">
                  Services
                </span>
                <span className="h-[1px] w-16 bg-brand-200" />
              </div>
              <h1 className="mt-4 font-display text-4xl text-ink md:text-5xl">Cleaning built around your schedule</h1>
              <p className="mt-4 max-w-2xl text-lg text-slate-600">
                From recurring upkeep to deep resets and move-out refreshes, we tailor each visit to your home.
              </p>
              <div className="mt-6 flex flex-wrap gap-4">
                <Link to="/book" className="button bg-[#022645] shadow-[0_10px_24px_rgba(2,38,69,0.24)] hover:bg-[#011f3a]">
                  Request now
                </Link>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="section-muted">
          <div className="mx-auto max-w-6xl px-6 py-12">
          <div className="grid gap-6 md:grid-cols-2">
            {[
              {
                title: 'Standard Clean',
                desc: 'Routine home upkeep with bedrooms, bathrooms, living areas, and kitchen details covered.',
                recommendation: 'Best for recurring clients',
                items: [
                  { text: 'Dusting + vacuuming in bedrooms and living areas', icon: SparkleIcon },
                  { text: 'Bathrooms sanitized, mirrors shined, floors mopped', icon: RestroomIcon },
                  { text: 'Kitchen counters + appliance exteriors wiped', icon: KitchenIcon },
                  { text: 'Pet and product-sensitivity notes respected', icon: ChecklistIcon }
                ],
                link: '/services/standard-clean'
              },
              {
                title: 'Deep Clean',
                desc: 'Top-to-bottom deep reset targeting buildup and detail areas most services skip.',
                items: [
                  { text: 'Baseboards, doors, cabinet exteriors, and oven hood', icon: DoorIcon },
                  { text: 'Deep scrub showers, fans, and high-touch details', icon: RestroomIcon },
                  { text: 'Inside oven + refrigerator cleaned', icon: FridgeIcon },
                  { text: 'Interior windows + fold-in exterior bottoms', icon: WindowIcon }
                ],
                link: '/services/deep-clean'
              },
              {
                title: 'Move In/Out',
                desc: 'Make transitions seamless with a top-to-bottom handoff-ready clean.',
                items: [
                  { text: 'Cabinets and drawers wiped out', icon: CabinetIcon },
                  { text: 'Inside fridge + oven upon request', icon: FridgeIcon },
                  { text: 'Walls, doors, and baseboards wiped', icon: DoorIcon },
                  { text: 'Floors scrubbed for handoff', icon: MopIcon }
                ],
                link: '/services/move-in-out'
              },
              {
                title: 'Office Refresh',
                desc: 'Light commercial cleaning for offices, studios, and small workspaces.',
                items: [
                  { text: 'Desks, counters, and common areas wiped', icon: DeskIcon },
                  { text: 'Restrooms cleaned and restocked', icon: RestroomIcon },
                  { text: 'Floors vacuumed and mopped', icon: VacuumIcon },
                  { text: 'Trash removal and tidy reset', icon: TrashIcon }
                ],
                link: '/services/office-refresh'
              }
            ].map((item, index) => (
              <Reveal key={item.title} delay={index * 80}>
                <div
                  role="link"
                  tabIndex={0}
                  onClick={() => navigate(item.link)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      navigate(item.link);
                    }
                  }}
                  className="group edge-card cursor-pointer p-6 transition-all duration-300 hover:-translate-y-[2px] hover:border-brand-400 hover:shadow-[0_18px_34px_rgba(2,38,69,0.16)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-lg font-semibold text-ink">{item.title}</h2>
                    {item.recommendation ? (
                      <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                        {item.recommendation}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-3 text-sm text-slate-600">{item.desc}</p>
                  <div className="mt-4 text-xs uppercase tracking-[0.25em] text-brand-600">Included</div>
                  <ul className="mt-3 space-y-2 text-sm text-slate-600">
                    {item.items.map((detail) => (
                      <li key={detail.text} className="flex items-center gap-2">
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-brand-700/10 text-brand-700">
                          <detail.icon className="h-3 w-3" />
                        </span>
                        <span>{detail.text}</span>
                      </li>
                    ))}
                  </ul>
                  <Link to={item.link} className="mt-5 inline-flex items-center text-sm font-semibold text-brand-700 hover:text-brand-800">
                    View details
                    <span className="ml-1 transition-transform duration-200 group-hover:translate-x-1">→</span>
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={120}>
            <div className="mt-8 rounded-2xl border border-brand-200 bg-gradient-to-r from-brand-700/[0.04] to-[#86AA60]/[0.08] p-5 shadow-soft">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-brand-300 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-brand-700">
                  Optional Add-ons
                </span>
                {['Inside Oven', 'Inside Fridge', 'Interior Windows', 'Laundry Fold', 'Pet Hair Treatment'].map(
                  (addon) => (
                    <span
                      key={addon}
                      className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700"
                    >
                      {addon}
                    </span>
                  )
                )}
              </div>
            </div>
          </Reveal>
          </div>
        </section>

        <section className="section-surface">
          <div className="mx-auto max-w-6xl px-6 pt-12 pb-4">
            <Reveal>
              <div className="edge-card overflow-hidden p-0">
                <div className="border-b border-slate-200 bg-slate-50 px-6 py-4">
                  <h3 className="text-lg font-semibold text-ink">Compare Services</h3>
                  <p className="mt-1 text-sm text-slate-600">Quick side-by-side look at what is included.</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full text-left text-sm">
                    <thead className="bg-white">
                      <tr className="border-b border-slate-200">
                        <th className="px-6 py-3 font-semibold text-slate-700">Included</th>
                        <th className="px-6 py-3 font-semibold text-slate-700">Standard</th>
                        <th className="px-6 py-3 font-semibold text-slate-700">Deep</th>
                        <th className="px-6 py-3 font-semibold text-slate-700">Move In/Out</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        ['Floors (vacuum + mop)', 'Yes', 'Yes', 'Yes'],
                        ['Baseboards', 'No', 'Yes', 'Yes'],
                        ['Inside fridge', 'No', 'Optional', 'Optional'],
                        ['Inside oven', 'No', 'Yes', 'Optional'],
                        ['Cabinet exteriors', 'No', 'Yes', 'Yes']
                      ].map((row, index) => (
                        <tr
                          key={row[0]}
                          className={`${index !== 4 ? 'border-b border-slate-100' : ''} ${
                            index % 2 === 0 ? 'bg-white' : 'bg-slate-50/60'
                          }`}
                        >
                          <td className="px-6 py-3 font-medium text-slate-700">{row[0]}</td>
                          <td className="px-6 py-3 text-slate-600">{row[1]}</td>
                          <td className="px-6 py-3 text-slate-600">{row[2]}</td>
                          <td className="px-6 py-3 text-slate-600">{row[3]}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="section-surface pt-0">
          <div className="mx-auto max-w-6xl px-6 py-16">
            <Reveal>
              <div className="grid gap-8 md:grid-cols-[1.1fr_0.9fr] md:items-stretch">
                <div className="edge-card p-8">
                  <div className="inline-flex items-center gap-3">
                    <span className="rounded-full bg-brand-700/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-brand-700">
                      Process
                    </span>
                    <span className="h-[1px] w-12 bg-brand-200" />
                  </div>
                  <h3 className="mt-4 text-xl font-semibold text-ink">What to expect</h3>
                  <p className="mt-3 text-sm text-slate-600">
                    We arrive with eco-friendly supplies and a clear checklist. You&apos;ll receive confirmation and
                    follow-up after your cleaning is complete.
                  </p>
                  <ul className="mt-5 space-y-4">
                    {[
                      { text: 'Arrival within your confirmed window', icon: ClockIcon },
                      { text: 'Respectful care for pets and belongings', icon: SparkleIcon },
                      { text: 'Notes captured for future visits', icon: ChecklistIcon }
                    ].map((item, index, arr) => (
                      <li key={item.text} className="relative flex items-start gap-3">
                        {index !== arr.length - 1 ? (
                          <span className="absolute left-4 top-10 h-7 w-px bg-brand-200" aria-hidden="true" />
                        ) : null}
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-700 text-xs font-bold text-white">
                          {index + 1}
                        </span>
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-700/10 text-brand-700">
                          <item.icon className="h-3.5 w-3.5" />
                        </span>
                        <span className="pt-1 text-sm text-slate-700">{item.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="accent-card p-8">
                  <div className="inline-flex items-center gap-3">
                    <span className="rounded-full bg-brand-700/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-brand-700">
                      Custom
                    </span>
                    <span className="h-[1px] w-12 bg-brand-200" />
                  </div>
                  <h3 className="mt-4 text-xl font-semibold text-ink">Need a custom plan?</h3>
                  <p className="mt-3 text-sm text-slate-600">
                    Share your priorities and we&apos;ll tailor a checklist that fits your home.
                  </p>
                  <ul className="mt-5 space-y-3">
                    {[
                      'Tell us your home details and priorities',
                      'We confirm scope and service details',
                      'Approve and lock in your service window'
                    ].map((step, index) => (
                      <li key={step} className="flex items-start gap-3 text-sm text-slate-700">
                        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#86AA60] text-xs font-bold text-white">
                          {index + 1}
                        </span>
                        <span className="pt-1">{step}</span>
                      </li>
                    ))}
                  </ul>
                  <Link to="/book" className="button mt-5 w-full">
                    Request a cleaning
                  </Link>
                  <p className="mt-4 text-xs text-slate-500">Or call/text (423) 470-1429.</p>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>
      <PublicFooter />

    </div>
  );
};
