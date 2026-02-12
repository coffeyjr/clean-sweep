import { useState } from 'react';
import { Link } from 'react-router-dom';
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
                <Link to="/book" className="button">
                  Request now
                </Link>
                <button className="button-outline" onClick={() => setShowQuote(true)}>
                  Get pricing estimate
                </button>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="section-muted">
          <div className="mx-auto max-w-6xl px-6 py-16">
          <div className="grid gap-6 md:grid-cols-2">
            {[
              {
                title: 'Standard Clean',
                desc: 'Routine home upkeep with bedrooms, bathrooms, living areas, and kitchen details covered.',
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
                <div className="edge-card p-6">
                  <h2 className="text-lg font-semibold text-ink">{item.title}</h2>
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
                  <Link to={item.link} className="mt-5 inline-flex text-sm font-semibold text-brand-700 hover:text-brand-800">
                    View details →
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
          </div>
        </section>

        <section className="section-surface">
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
                  <ul className="mt-4 space-y-2 text-sm text-slate-600">
                    {[
                      { text: 'Arrival within your confirmed window', icon: ClockIcon },
                      { text: 'Respectful care for pets and belongings', icon: SparkleIcon },
                      { text: 'Notes captured for future visits', icon: ChecklistIcon }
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6">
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
                <p className="mt-2 text-2xl font-semibold text-ink">
                  ${Math.round(quote.low)} – ${Math.round(quote.high)}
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
        </div>
      )}
    </div>
  );
};
