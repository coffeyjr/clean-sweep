import { useState } from 'react';
import { PublicHeader } from '../components/PublicHeader';
import { PublicFooter } from '../components/PublicFooter';
import { Reveal } from '../components/Reveal';

const faqs = [
  {
    q: 'Do I need to be home during the cleaning?',
    a: 'Not at all. Many clients provide a lockbox or entry code. We will confirm instructions in advance.'
  },
  {
    q: 'Do you offer recurring cleanings?',
    a: 'Yes. You can choose weekly, bi-weekly, monthly, bi-monthly, or quarterly service when you book.'
  },
  {
    q: 'How do I reschedule or cancel?',
    a: 'Your confirmation email includes a Manage Booking link where you can reschedule, add notes, or cancel.'
  },
  {
    q: 'Will I get a confirmation?',
    a: 'Yes. You will receive a booking confirmation email right away, plus updates if the status changes.'
  },
  {
    q: 'What supplies do you bring?',
    a: 'We bring eco-friendly products, microfiber cloths, and HEPA vacuums. Let us know if you prefer specific products.'
  },
  {
    q: 'How far out can I book?',
    a: 'We accept bookings in advance and keep recurring schedules filled up to 8 weeks ahead.'
  }
];

export const FaqPage = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PublicHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden section-tint">
          <div className="absolute inset-0 bg-gradient-to-br from-brand-50 via-white to-brand-100" />
          <div className="relative mx-auto max-w-6xl px-6 py-16">
            <Reveal>
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-brand-600">FAQ</p>
              <h1 className="font-display text-4xl text-ink md:text-5xl">Answers to common questions</h1>
              <p className="mt-4 max-w-2xl text-lg text-slate-600">
                Everything you need to know about scheduling, supplies, and what to expect.
              </p>
            </Reveal>
          </div>
        </section>

        <section className="section-surface">
          <div className="mx-auto max-w-6xl px-6 py-16">
          <div className="space-y-4">
            {faqs.map((item, index) => {
              const isOpen = openFaq === index;
              return (
                <Reveal key={item.q} delay={index * 60}>
                  <div className="card overflow-hidden">
                    <button
                      type="button"
                      className="flex w-full items-center justify-between px-6 py-4 text-left"
                      onClick={() => setOpenFaq(isOpen ? null : index)}
                    >
                      <span className="text-base font-semibold text-ink">{item.q}</span>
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
