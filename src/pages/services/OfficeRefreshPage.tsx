import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PublicHeader } from '../../components/PublicHeader';
import { PublicFooter } from '../../components/PublicFooter';
import { Reveal } from '../../components/Reveal';
import {
  CalendarIcon,
  CounterIcon,
  DeskIcon,
  RestroomIcon,
  TrashIcon,
  UsersIcon,
  VacuumIcon,
  WindowIcon,
  CheckIcon,
  PlusIcon,
  InfoIcon,
  QuestionIcon
} from '../../components/ListIcons';

export const OfficeRefreshPage = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PublicHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden section-surface">
          <div className="relative mx-auto max-w-6xl px-6 py-16">
            <Reveal>
              <div className="grid gap-8 md:grid-cols-[1fr_360px] md:items-center">
                <div>
                  <div className="inline-flex items-center gap-3">
                    <span className="rounded-full bg-brand-700/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-brand-700">
                      Office Refresh
                    </span>
                    <span className="h-[1px] w-20 bg-brand-200" />
                  </div>
                  <h1 className="mt-4 font-display text-4xl text-ink md:text-5xl">Polished workspaces that feel professional</h1>
                  <p className="mt-4 max-w-2xl text-lg text-slate-600">
                    Light commercial cleaning that keeps shared spaces, restrooms, and entryways client-ready.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-4">
                    <Link to="/book?service=Office%20Refresh" className="button">
                      Request now
                    </Link>
                    <Link to="/services" className="button-outline">
                      Back to services
                    </Link>
                  </div>
                </div>
                <div className="hidden md:block">
                  <div className="overflow-hidden rounded-3xl border border-brand-200 bg-white p-2 shadow-soft">
                    <div className="relative overflow-hidden rounded-2xl">
                      <img
                        src="/cleaning-pictures/622355956_122109863631206845_32578564772782742_n.jpg"
                        alt="Polished office-style living area after cleaning"
                        className="h-64 w-full object-cover"
                        loading="lazy"
                      />
                      <div className="absolute inset-x-3 bottom-3 rounded-xl bg-black/55 px-3 py-2 text-xs font-semibold tracking-[0.14em] text-white">
                        CLIENT READY SPACES
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="section-muted">
          <div className="mx-auto max-w-6xl px-6 py-12">
            <div className="grid gap-4 md:grid-cols-3">
              {[
                {
                  label: 'Typical visit',
                  value: '2–4 hrs',
                  icon: CalendarIcon,
                  tone: 'from-[#022645]/[0.08] to-white'
                },
                {
                  label: 'Best for',
                  value: 'Studios / Offices',
                  icon: DeskIcon,
                  tone: 'from-[#86AA60]/[0.14] to-white'
                },
                {
                  label: 'Focus',
                  value: 'Professional finish',
                  icon: CounterIcon,
                  tone: 'from-brand-700/[0.08] to-white'
                }
              ].map((item) => (
                <div
                  key={item.label}
                  className={`rounded-3xl border-2 border-brand-200 bg-gradient-to-br p-5 shadow-soft ${item.tone}`}
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-brand-700 shadow-sm">
                    <item.icon className="h-4 w-4" />
                  </span>
                  <p className="text-xs uppercase tracking-[0.3em] text-brand-600">{item.label}</p>
                  <p className="mt-3 text-3xl font-bold leading-tight text-ink">{item.value}</p>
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
                    { text: 'Desks, counters, and common areas wiped', icon: DeskIcon },
                    { text: 'Restrooms cleaned and restocked', icon: RestroomIcon },
                    { text: 'Floors vacuumed and mopped', icon: VacuumIcon },
                    { text: 'Trash + recycling reset', icon: TrashIcon }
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
                  Keep your workspace polished and ready for clients and teams.
                </p>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <div className="card p-6">
                <h2 className="text-lg font-semibold text-ink">Ideal for</h2>
                <ul className="mt-4 space-y-2 text-sm text-slate-600">
                  {[
                    { text: 'Small offices or studio spaces', icon: DeskIcon },
                    { text: 'Weekly or bi-weekly upkeep', icon: CalendarIcon },
                    { text: 'Client-facing work environments', icon: UsersIcon }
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
          <Reveal delay={180}>
            <div className="mt-6 card p-6">
              <h3 className="text-base font-semibold text-ink">Not included unless requested</h3>
              <ul className="mt-4 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                {['Interior glass', 'Conference room reset', 'After-hours scheduling', 'Breakroom appliance interiors'].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                      <InfoIcon className="h-3 w-3" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
          <Reveal delay={220}>
            <div className="mt-4 rounded-2xl border border-brand-200 bg-gradient-to-r from-brand-700/[0.04] to-[#86AA60]/[0.08] p-5 shadow-soft">
              <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-700">Recommended add-ons</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {['Interior glass', 'Conference room reset', 'After-hours scheduling', 'Breakroom deep reset'].map((item) => (
                  <span key={item} className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
          <Reveal delay={260}>
            <div className="mt-4 card p-6">
              <h3 className="text-base font-semibold text-ink">Before you book</h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                {['Share square footage and room count', 'Confirm on-site contact and access hours', 'List priority areas (lobby, restrooms, meeting rooms)'].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-brand-700/10 text-brand-700">
                      <CheckIcon className="h-3 w-3" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
          </div>
        </section>

        <section className="section-muted">
          <div className="mx-auto max-w-6xl px-6 py-16">
            <div className="grid gap-6 md:grid-cols-3">
              {[
                {
                  title: 'Office checklist',
                  items: [
                    { text: 'Common areas + break rooms', icon: CounterIcon },
                    { text: 'Restrooms + supplies', icon: RestroomIcon },
                    { text: 'Entryways + hallways', icon: VacuumIcon }
                  ]
                },
                {
                  title: 'Add-on options',
                  items: [
                    { text: 'Interior glass', icon: WindowIcon },
                    { text: 'Conference room reset', icon: UsersIcon },
                    { text: 'After-hours scheduling', icon: CalendarIcon }
                  ]
                },
                {
                  title: 'Good to know',
                  items: [
                    { text: 'Weekly upkeep', icon: CalendarIcon },
                    { text: 'Pre-visit tidy', icon: CounterIcon },
                    { text: 'Monthly refresh', icon: CalendarIcon }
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
                Office refresh pricing depends on square footage and frequency. We&apos;ll confirm scope up front.
              </p>
              <div className="mt-4 inline-flex items-center rounded-full border border-brand-200 bg-white px-4 py-2 text-sm font-semibold text-brand-700">
                Typical range: $120-$260
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/book?service=Office%20Refresh" className="button">
                  Request a cleaning
                </Link>
                <Link to="/services" className="button-outline">
                  Compare services
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="section-surface pt-0">
          <div className="mx-auto max-w-6xl px-6 pb-8">
            <div className="rounded-2xl border border-brand-200 bg-white p-6 shadow-soft">
              <p className="text-sm tracking-[0.2em] text-[#86AA60]">★★★★★</p>
              <p className="mt-2 text-sm font-medium text-slate-700">
                “Our workspace always looks polished for clients, and the team notices the difference right away.”
              </p>
              <p className="mt-2 text-xs uppercase tracking-[0.14em] text-slate-500">Office Refresh client</p>
            </div>
          </div>
        </section>

        <section className="section-muted">
          <div className="mx-auto max-w-6xl px-6 pt-8 pb-16">
            <div className="card p-6">
              <h3 className="text-xl font-semibold text-ink">Office Refresh FAQ</h3>
              <div className="mt-4 space-y-3">
                {[
                  {
                    q: 'Can office cleaning happen after business hours?',
                    a: 'Yes. After-hours scheduling is available based on your preferred service window.'
                  },
                  {
                    q: 'Do you bring supplies and equipment?',
                    a: 'Yes. We bring core cleaning supplies unless you prefer site-specific products.'
                  },
                  {
                    q: 'Can I request focus on restrooms or lobby areas?',
                    a: 'Yes. Priority zones can be listed in your booking notes and included in your scope.'
                  }
                ].map((item, index) => (
                  <div
                    key={item.q}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 transition-all duration-300 ease-out hover:border-brand-300 hover:shadow-[0_8px_18px_rgba(2,38,69,0.12)]"
                  >
                    <button
                      type="button"
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                      onClick={() => setOpenFaq(openFaq === index ? null : index)}
                    >
                      <span className="flex items-center gap-2">
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-brand-700/10 text-brand-700">
                          <QuestionIcon className="h-3 w-3" />
                        </span>
                        <span className="text-sm font-semibold text-ink">{item.q}</span>
                      </span>
                      <span
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-full border transition-all duration-300 ${
                          openFaq === index
                            ? 'border-brand-700 bg-brand-700 text-white'
                            : 'border-brand-200 bg-white text-brand-700'
                        }`}
                        aria-hidden="true"
                      >
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 14 14"
                          className={`transition-transform duration-300 ${openFaq === index ? 'rotate-45' : ''}`}
                          fill="none"
                        >
                          <path d="M7 2V12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                          <path d="M2 7H12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                        </svg>
                      </span>
                    </button>
                    <div
                      className={`overflow-hidden px-4 text-sm text-slate-600 transition-all duration-300 ${
                        openFaq === index ? 'max-h-40 pb-4 opacity-100' : 'max-h-0 opacity-0'
                      }`}
                    >
                      {item.a}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
};
