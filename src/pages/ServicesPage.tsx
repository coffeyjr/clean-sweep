import { useEffect, useRef, useState } from 'react';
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
  const [showQuote, setShowQuote] = useState(false);
  const [quoteService, setQuoteService] = useState('Standard Clean');
  const [quoteBeds, setQuoteBeds] = useState('');
  const [quoteBaths, setQuoteBaths] = useState('');
  const [quoteSqft, setQuoteSqft] = useState('');
  const [quoteHasPets, setQuoteHasPets] = useState('no');
  const [quotePetDogs, setQuotePetDogs] = useState('');
  const [quotePetCats, setQuotePetCats] = useState('');
  const [quotePetOther, setQuotePetOther] = useState('');
  const [quotePetOtherDetails, setQuotePetOtherDetails] = useState('');
  const [quoteEstimateAnimating, setQuoteEstimateAnimating] = useState(false);
  const [quoteAnimatedEstimate, setQuoteAnimatedEstimate] = useState({ estimate: 0, low: 0, high: 0 });
  const quoteAnimatedEstimateRef = useRef({ estimate: 0, low: 0, high: 0 });

  const quote = (() => {
    const perBed = 25;
    const perBath = 50;
    const sqftRateByService: Record<string, number> = {
      'Standard Clean': 0.15,
      'Deep Clean': 0.2,
      'Move In/Out': 0.22,
      'Office Refresh': 0.15
    };
    const baseFeeByService: Record<string, number> = {
      'Standard Clean': 120,
      'Deep Clean': 180,
      'Move In/Out': 200,
      'Office Refresh': 120
    };
    const perSqft = sqftRateByService[quoteService] ?? 0.15;
    const baseFee = baseFeeByService[quoteService] ?? 0;
    const petBaseFee = 50;
    const petIncludedCount = 2;
    const petExtraFee = 10;
    const bedsValue = Number(quoteBeds);
    const bathsValue = Number(quoteBaths);
    const sqftValue = Number(quoteSqft);
    const petCountValue =
      Number(quotePetDogs || 0) + Number(quotePetCats || 0) + Number(quotePetOther || 0);
    const safeBeds = Number.isNaN(bedsValue) ? 0 : bedsValue;
    const safeBaths = Number.isNaN(bathsValue) ? 0 : bathsValue;
    const safeSqft = Number.isNaN(sqftValue) ? 0 : sqftValue;
    const safePetCount = Number.isNaN(petCountValue) ? 0 : petCountValue;
    const petFee =
      quoteHasPets === 'yes'
        ? petBaseFee + Math.max(0, safePetCount - petIncludedCount) * petExtraFee
        : 0;
    const estimate =
      baseFee +
      safeBeds * perBed +
      safeBaths * perBath +
      safeSqft * perSqft +
      petFee;
    const low = estimate * 0.9;
    const high = estimate * 1.1;
    return { estimate, low, high };
  })();

  useEffect(() => {
    if (quote.estimate <= 0) {
      quoteAnimatedEstimateRef.current = { estimate: 0, low: 0, high: 0 };
      setQuoteAnimatedEstimate({ estimate: 0, low: 0, high: 0 });
      setQuoteEstimateAnimating(false);
      return;
    }

    const from = quoteAnimatedEstimateRef.current;
    const to = { estimate: Math.round(quote.estimate), low: Math.round(quote.low), high: Math.round(quote.high) };

    if (from.estimate === to.estimate && from.low === to.low && from.high === to.high) return;

    setQuoteEstimateAnimating(true);
    const start = window.performance.now();
    const duration = 320;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - elapsed) ** 3;
      const next = {
        estimate: Math.round(from.estimate + (to.estimate - from.estimate) * eased),
        low: Math.round(from.low + (to.low - from.low) * eased),
        high: Math.round(from.high + (to.high - from.high) * eased)
      };
      quoteAnimatedEstimateRef.current = next;
      setQuoteAnimatedEstimate(next);

      if (elapsed < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setQuoteEstimateAnimating(false);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [quote.estimate, quote.low, quote.high]);

  const quoteIncludedByService: Record<
    string,
    Array<{ text: string; icon: typeof SparkleIcon }>
  > = {
    'Standard Clean': [
      { text: 'Dusting all surfaces in bedrooms and living areas', icon: SparkleIcon },
      { text: 'Vacuuming throughout bedrooms and living areas', icon: VacuumIcon },
      { text: 'Mopping hard floors where applicable', icon: MopIcon },
      {
        text: 'Bathrooms: sanitize surfaces, shower/tub, toilet, mirrors, sinks, and floors',
        icon: RestroomIcon
      },
      {
        text: 'Kitchen: clean counters, wipe oven/refrigerator exteriors, vacuum and mop floors',
        icon: KitchenIcon
      }
    ],
    'Deep Clean': [
      { text: 'Baseboards, doors, and sliding doors detailed', icon: DoorIcon },
      { text: 'Oven hood and cabinet exteriors cleaned', icon: CabinetIcon },
      { text: 'Deep scrub showers and bathroom exhaust fans', icon: RestroomIcon },
      { text: 'Ceiling fans and high-detail dusting', icon: SparkleIcon },
      { text: 'Inside oven and refrigerator cleaned', icon: FridgeIcon },
      { text: 'Interior windows and fold-in exterior bottom windows', icon: WindowIcon }
    ],
    'Move In/Out': [
      { text: 'Cabinets and drawers wiped out', icon: CabinetIcon },
      { text: 'Inside fridge + oven upon request', icon: FridgeIcon },
      { text: 'Walls, doors, and baseboards spot-cleaned', icon: DoorIcon },
      { text: 'Floors scrubbed + edges detailed', icon: MopIcon }
    ],
    'Office Refresh': [
      { text: 'Desks, counters, and common areas wiped', icon: DeskIcon },
      { text: 'Restrooms cleaned and restocked', icon: RestroomIcon },
      { text: 'Floors vacuumed and mopped', icon: VacuumIcon },
      { text: 'Trash + recycling reset', icon: TrashIcon }
    ]
  };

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
                <button
                  className="button-outline gap-2 border-slate-300 bg-white text-[#022645] shadow-[0_8px_20px_rgba(2,38,69,0.12)] hover:border-brand-700 hover:bg-white"
                  onClick={() => setShowQuote(true)}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                    className="text-[#022645]"
                  >
                    <rect x="5" y="3.5" width="14" height="17" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
                    <path d="M8 8.5H16M8 12H11.5M13 12H16M8 15.5H11.5M13 15.5H16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                  Get pricing estimate
                </button>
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
                pricingHint: 'Most homes: $150-$250',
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
                pricingHint: 'Starting at $220',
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
                pricingHint: 'Custom quote required',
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
                pricingHint: 'Starting at $120',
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
                  <div className="mt-2">
                    <span className="inline-flex items-center rounded-full border border-brand-200 bg-brand-700/10 px-2.5 py-1 text-xs font-semibold text-brand-700">
                      {item.pricingHint}
                    </span>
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
                      'We confirm scope and final pricing',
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

      {showQuote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6">
          <Reveal>
          <div className="card w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-semibold text-ink">Instant quote estimate</h3>
                <p className="mt-1 text-sm text-slate-600">
                  Quick estimate based on service type, beds, baths, square footage, and pets. Final pricing confirmed after onsite evaluation.
                </p>
              </div>
              <button
                className="text-slate-500 transition hover:text-slate-700"
                onClick={() => setShowQuote(false)}
              >
                ✕
              </button>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div>
                <label className="label">Service type</label>
                <select
                  className="input select-input"
                  value={quoteService}
                  onChange={(event) => setQuoteService(event.target.value)}
                >
                  <option value="Standard Clean">Standard Clean</option>
                  <option value="Deep Clean">Deep Clean</option>
                  <option value="Move In/Out">Move In/Out</option>
                  <option value="Office Refresh">Office Refresh</option>
                </select>
              </div>
              <div>
                <label className="label">Square footage</label>
                <input
                  className="input"
                  type="number"
                  min="0"
                  placeholder="Enter square feet"
                  value={quoteSqft}
                  onChange={(event) => setQuoteSqft(event.target.value)}
                />
              </div>
              <div>
                <label className="label">Bedrooms</label>
                <input
                  className="input"
                  type="number"
                  min="0"
                  placeholder="Enter bedrooms"
                  value={quoteBeds}
                  onChange={(event) => setQuoteBeds(event.target.value)}
                />
              </div>
              <div>
                <label className="label">Bathrooms</label>
                <input
                  className="input"
                  type="number"
                  min="0"
                  step="0.5"
                  placeholder="Enter bathrooms"
                  value={quoteBaths}
                  onChange={(event) => setQuoteBaths(event.target.value)}
                />
              </div>
              <div>
                <label className="label">Do you have pets?</label>
                <select
                  className="input select-input"
                  value={quoteHasPets}
                  onChange={(event) => {
                    const value = event.target.value;
                    setQuoteHasPets(value);
                    if (value !== 'yes') {
                      setQuotePetDogs('');
                      setQuotePetCats('');
                      setQuotePetOther('');
                      setQuotePetOtherDetails('');
                    }
                  }}
                >
                  <option value="no">No pets</option>
                  <option value="yes">Yes</option>
                </select>
                <p className="mt-1 text-xs text-slate-500">
                  $50 for up to 2 pets + $10 each additional.
                </p>
              </div>
              {quoteHasPets === 'yes' ? (
                <div className="md:col-span-2">
                  <label className="label">Pets in the home</label>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-600">Dogs</label>
                      <input
                        className="input mt-2"
                        type="number"
                        min="0"
                        placeholder="0"
                        value={quotePetDogs}
                        onChange={(event) => setQuotePetDogs(event.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-600">Cats</label>
                      <input
                        className="input mt-2"
                        type="number"
                        min="0"
                        placeholder="0"
                        value={quotePetCats}
                        onChange={(event) => setQuotePetCats(event.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-600">Other</label>
                      <input
                        className="input mt-2"
                        type="number"
                        min="0"
                        placeholder="0"
                        value={quotePetOther}
                        onChange={(event) => setQuotePetOther(event.target.value)}
                      />
                    </div>
                  </div>
                  <div className="mt-3">
                    <label className="text-xs font-semibold text-slate-600">Other details</label>
                    <input
                      className="input mt-2"
                      value={quotePetOtherDetails}
                      onChange={(event) => setQuotePetOtherDetails(event.target.value)}
                      disabled={!quotePetOther.trim() || Number(quotePetOther) < 1}
                      placeholder="Ex: birds, reptiles, etc."
                    />
                  </div>
                </div>
              ) : null}
              <div className="rounded-xl border border-brand-100 bg-brand-50 p-4 md:col-span-2">
                <p className="text-sm text-brand-700">Estimated range</p>
                <p
                  className={`mt-2 text-2xl font-semibold text-ink transition-all duration-300 ${
                    quoteEstimateAnimating ? 'translate-y-[-2px] opacity-75' : 'translate-y-0 opacity-100'
                  }`}
                >
                  ${quoteAnimatedEstimate.low} – ${quoteAnimatedEstimate.high}
                </p>
                <p className="mt-1 text-xs text-slate-500">Estimate updates as you fill in details</p>
              </div>
            </div>

            <div className="mt-6 grid gap-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs uppercase tracking-wide text-slate-500">What&apos;s Included</p>
                <ul className="mt-3 space-y-2 text-sm text-slate-600">
                  {(quoteIncludedByService[quoteService] ?? []).map((item) => (
                    <li key={item.text} className="flex items-center gap-3">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-700/10 text-brand-700">
                        <item.icon className="h-3.5 w-3.5" />
                      </span>
                      <span>{item.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs uppercase tracking-wide text-slate-500">Good to Know</p>
                <p className="mt-3 text-sm text-slate-600">
                  Final pricing may vary based on home condition, pets, and special requests. We&apos;ll confirm your
                  exact quote after the onsite evaluation.
                </p>
                <p className="mt-4 text-sm text-brand-700">Call or text (423) 470-1429 for a custom quote.</p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to={`/book?service=${encodeURIComponent(quoteService)}&beds=${encodeURIComponent(
                  quoteBeds
                )}&baths=${encodeURIComponent(quoteBaths)}&sqft=${encodeURIComponent(
                  quoteSqft
                )}&pets=${encodeURIComponent(quoteHasPets)}&dogs=${encodeURIComponent(
                  quotePetDogs
                )}&cats=${encodeURIComponent(quotePetCats)}&other=${encodeURIComponent(
                  quotePetOther
                )}&other_details=${encodeURIComponent(
                  quotePetOtherDetails
                )}&estimate=${encodeURIComponent(
                  Math.round(quote.estimate).toString()
                )}`}
                className="button"
                onClick={() => setShowQuote(false)}
              >
                Request this cleaning
              </Link>
              <button className="button-outline" onClick={() => setShowQuote(false)}>
                Close
              </button>
            </div>
          </div>
          </Reveal>
        </div>
      )}
    </div>
  );
};
