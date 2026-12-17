'use client';

import { ChevronDown, HelpCircle } from 'lucide-react';
import { useState } from 'react';

import { SectionHeading } from '@/components/ui';
import { cn } from '@/lib/format';

const FAQS = [
  {
    q: 'How do I book a 5-a-side or 7-a-side futsal pitch?',
    a: 'Go to the Book a Pitch page, choose your preferred format (5v5 or 7v7), select an available time slot, and confirm your booking in a few clicks.',
  },
  {
    q: 'What kind of shoes are allowed on the turf?',
    a: 'Multi-stud turf (TF) or flat-sole indoor (IC) futsal shoes are recommended. Metal studs or long FG football boots are not permitted to protect the turf and prevent injuries.',
  },
  {
    q: 'Can I cancel or reschedule my booking?',
    a: 'Yes! You can manage your upcoming bookings from the My Bookings page, or message our club desk directly on WhatsApp (9815442325) for quick rescheduling.',
  },
  {
    q: 'Are floodlights and changing rooms included?',
    a: 'Yes, all evening and night slots include full LED floodlight coverage, and every player has access to clean changing rooms and drinking water.',
  },
  {
    q: 'How can my team join a tournament?',
    a: 'Check the Tournaments page for upcoming cups and league dates, then contact us via the WhatsApp form below to register your squad.',
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="mt-16 scroll-mt-24">
      <SectionHeading
        eyebrow="Quick Answers"
        title="Frequently Asked Questions"
        description="Everything you need to know about pitch bookings, turf rules, and tournaments."
      />

      <div className="mx-auto max-w-3xl space-y-3">
        {FAQS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={item.q}
              className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition hover:border-emerald-200"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
              >
                <span className="flex items-center gap-3 text-sm font-bold text-slate-900 sm:text-base">
                  <HelpCircle size={18} className="shrink-0 text-emerald-600" />
                  {item.q}
                </span>
                <ChevronDown
                  size={18}
                  className={cn(
                    'shrink-0 text-slate-400 transition-transform duration-200',
                    isOpen && 'rotate-180 text-emerald-600'
                  )}
                />
              </button>
              {isOpen && (
                <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-4 text-sm leading-relaxed text-slate-600">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
