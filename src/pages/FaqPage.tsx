import { useState } from 'react';
import { PublicHeader } from '../components/PublicHeader';
import { PublicFooter } from '../components/PublicFooter';
import { Reveal } from '../components/Reveal';
import { QuestionIcon } from '../components/ListIcons';

const faqs = [
  {
    q: 'How does the request process work?',
    a: 'Submit your request online and we will follow up within one business day. We confirm details, complete any needed onsite evaluation, send final price approval when required, and then lock in your cleaning date.'
  },
  {
    q: 'Is the online price an estimate or a final quote?',
    a: 'The online number is an estimate range. Final pricing is confirmed after review of your request and onsite evaluation when needed.'
  },
  {
    q: 'When is onsite evaluation required?',
    a: 'Onsite evaluation may be required for first-time or one-time requests, and may be skipped for established recurring clients. If needed, we will schedule it directly with you.'
  },
  {
    q: 'Why do I need to approve and sign the final price?',
    a: 'Final price approval and signature confirms scope, scheduling, and service terms before we proceed. This protects both you and the owner.'
  },
  {
    q: 'Can I reschedule after I approve and sign?',
    a: 'Once final price approval is signed, date/time changes are locked in the manage link. If you need a change after signing, contact us directly.'
  },
  {
    q: 'How do I reschedule or cancel before approval?',
    a: 'Use your Manage Booking link to reschedule, add notes, or cancel. We ask for at least 24 hours notice for cancellations.'
  },
  {
    q: 'Will I receive status updates?',
    a: 'Yes. You will receive email updates as your request moves through each stage, including approval, confirmation, in-progress, and completion.'
  },
  {
    q: 'Do you offer recurring cleanings?',
    a: 'Yes. You can request weekly, bi-weekly, monthly, bi-monthly, or quarterly recurring service.'
  },
  {
    q: 'What payment methods do you accept?',
    a: 'Most clients pay by cash or check at the time of service.'
  },
  {
    q: 'Do you service both Greene and Washington County?',
    a: 'Yes. We prioritize Greene County and also service Washington County communities by request.'
  },
  {
    q: 'When can I request service?',
    a: 'Requests are scheduled Monday through Friday, 8:00 AM to 5:00 PM. New requests require at least 72 hours notice.'
  },
  {
    q: 'Do I need to be home during the cleaning?',
    a: 'Not necessarily. Many clients provide a lockbox or entry code. We confirm access instructions before the appointment.'
  },
  {
    q: 'What supplies do you bring?',
    a: 'We bring supplies and can note product sensitivities and pet details in your request so your service is tailored to your home.'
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
