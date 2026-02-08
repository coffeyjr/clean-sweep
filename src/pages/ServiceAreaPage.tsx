import { PublicHeader } from '../components/PublicHeader';
import { PublicFooter } from '../components/PublicFooter';
import { Reveal } from '../components/Reveal';

export const ServiceAreaPage = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PublicHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden section-tint">
          <div className="absolute inset-0 bg-gradient-to-br from-brand-50 via-white to-brand-100" />
          <div className="relative mx-auto max-w-6xl px-6 py-16">
            <Reveal>
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-brand-600">Service Area</p>
              <h1 className="font-display text-4xl text-ink md:text-5xl">Greene County, TN and beyond</h1>
              <p className="mt-4 max-w-2xl text-lg text-slate-600">
                We focus locally so your appointments get faster confirmations and consistent care.
              </p>
            </Reveal>
          </div>
        </section>

        <section className="relative overflow-hidden section-surface">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,_rgba(1,54,98,0.08),_transparent_55%)]" />
          <div className="absolute right-0 top-0 h-48 w-48 rounded-full bg-brand-50 blur-3xl" />
          <div className="relative mx-auto max-w-6xl px-6 py-16">
            <Reveal>
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                  <h2 className="section-title">Primary coverage</h2>
                  <p className="mt-3 text-slate-600">
                    Proudly serving Greene County, Greeneville, TN and nearby communities.
                  </p>
                </div>
                <p className="text-sm font-semibold text-brand-700">Not sure if you&apos;re in range? Ask us.</p>
              </div>
            </Reveal>
            <div className="mt-8 grid gap-6 md:grid-cols-[1.1fr_1.9fr]">
              <div className="rounded-3xl border border-slate-100 bg-gradient-to-br from-brand-700 to-brand-600 p-6 text-white shadow-xl">
                <p className="text-xs uppercase tracking-[0.3em] text-brand-100">Primary area</p>
                <h3 className="mt-4 text-2xl font-semibold">Greeneville, TN</h3>
                <p className="mt-3 text-sm text-brand-100">
                  We focus locally so your appointments get faster confirmations and consistent care.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {['Greeneville', 'Greene County', 'Baileyton', 'Tusculum', 'Mosheim', 'Midway'].map((city) => (
                  <div
                    key={city}
                    className="rounded-2xl border border-slate-100 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-soft transition hover:-translate-y-0.5 hover:border-brand-200"
                  >
                    {city}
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
