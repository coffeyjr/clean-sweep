import { useState } from 'react';
import { PublicHeader } from '../components/PublicHeader';
import { PublicFooter } from '../components/PublicFooter';
import { Reveal } from '../components/Reveal';
import { QuestionIcon } from '../components/ListIcons';

const faqs = [
  {
    q: 'Do I need to be home during the cleaning?',
    a: 'Not at all. Many clients provide a lockbox or entry code. We will confirm instructions in advance.'
  },
  {
    q: 'Do you offer recurring cleanings?',
    a: 'Yes. You can choose weekly, bi-weekly, monthly, bi-monthly, or quarterly service when you request.'
  },
  {
    q: 'How do I reschedule or cancel?',
    a: 'Your confirmation email includes a Manage Booking link where you can reschedule, add notes, or cancel. We ask for at least 24 hours notice for cancellations.'
  },
  {
    q: 'Will I get a confirmation?',
    a: 'Yes. You will receive a booking confirmation email right away, plus updates if the status changes.'
  },
  {
    q: 'What payment methods do you accept?',
    a: 'Most clients pay by cash or check at the time of service.'
  },
  {
    q: 'What supplies do you bring?',
    a: 'We bring eco-friendly products, microfiber cloths, and HEPA vacuums. Let us know if you prefer specific products.'
  },
  {
    q: 'How far out can I request?',
    a: 'We schedule Monday through Friday, 8:00 AM to 5:00 PM. New requests require at least 3 days (72 hours) notice, and recurring schedules can be set up to 8 weeks ahead.'
  }
];

export const FaqPage = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PublicHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden section-surface">
          <div className="relative mx-auto max-w-6xl px-6 py-16">
            <Reveal>
              <div className="inline-flex items-center gap-3">
                <span className="rounded-full bg-brand-700/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-brand-700">
                  FAQ
                </span>
                <span className="h-[1px] w-16 bg-brand-200" />
              </div>
              <h1 className="mt-4 font-display text-4xl text-ink md:text-5xl">Answers to common questions</h1>
              <p className="mt-4 max-w-2xl text-lg text-slate-600">
                Everything you need to know about scheduling, supplies, and what to expect.
              </p>
            </Reveal>
          </div>
        </section>

        <section className="section-muted">
          <div className="mx-auto max-w-6xl px-6 py-16">
          <div className="space-y-4">
            {faqs.map((item, index) => {
              const isOpen = openFaq === index;
              return (
                <Reveal key={item.q} delay={index * 60}>
                  <div className="card overflow-hidden">
                    <button
                      type="button"
                      className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left"
                      onClick={() => setOpenFaq(isOpen ? null : index)}
                    >
                      <span className="flex items-center gap-3">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand-700/10 text-brand-700">
                          <QuestionIcon className="h-3.5 w-3.5" />
                        </span>
                        <span className="text-base font-semibold text-ink">{item.q}</span>
                      </span>
                      <span className="text-xl text-brand-700">{isOpen ? '−' : '+'}</span>
                    </button>
                    <div
                      className={`overflow-hidden px-6 text-sm text-slate-600 transition-all duration-300 ease-out ${
                        isOpen ? 'max-h-[200px] pb-5 opacity-100' : 'max-h-0 opacity-0'
                      }`}
                    >
                      {item.a}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
};
