'use client';

import { ArrowUp, MessageCircle, Phone, X } from 'lucide-react';
import { useEffect, useState } from 'react';

const whatsappUrl =
  'https://wa.me/9779815442325?text=Hi%20Sajilo%20Futsal%2C%20I%20need%20help%20with%20a%20booking.';

export function WhatsAppContact() {
  const [open, setOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const progress = docHeight > 0 ? Math.min(100, Math.round((scrollTop / docHeight) * 100)) : 0;
      setScrollProgress(progress);
      setShowScrollTop(scrollTop > 180);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (scrollProgress / 100) * circumference;

  return (
    <div className="fixed bottom-5 right-5 z-[60]">
      {open && (
        <section
          aria-label="WhatsApp contact"
          className="mb-3 w-[min(20rem,calc(100vw-2.5rem))] overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-2xl"
        >
          <div className="flex items-start justify-between gap-3 bg-emerald-700 p-4 text-white">
            <div>
              <p className="text-sm font-black">Need help booking?</p>
              <p className="mt-1 text-xs text-emerald-50">Chat with Sajilo Futsal on WhatsApp.</p>
            </div>
            <button
              type="button"
              aria-label="Close WhatsApp contact"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 text-white/80 hover:bg-white/10 hover:text-white"
            >
              <X size={18} />
            </button>
          </div>
          <div className="p-4">
            <p className="text-sm font-bold text-slate-900">9815442325</p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-primary mt-3 w-full"
            >
              <MessageCircle size={16} /> Open WhatsApp
            </a>
          </div>
        </section>
      )}
      <div className="flex flex-col items-end gap-3">
        {showScrollTop && (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label={`Scroll to top (${scrollProgress}% scrolled)`}
            title={`${scrollProgress}% scrolled — Back to top`}
            className="group relative flex h-12 w-12 items-center justify-center rounded-full bg-slate-950/90 text-white shadow-lg backdrop-blur-md transition hover:scale-105 hover:bg-slate-900"
          >
            <svg className="absolute inset-0 h-12 w-12 -rotate-90" viewBox="0 0 48 48">
              <circle
                cx="24"
                cy="24"
                r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.15)"
                strokeWidth="3"
              />
              <circle
                cx="24"
                cy="24"
                r={radius}
                fill="none"
                stroke="#6ee7b7"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-[stroke-dashoffset] duration-150"
              />
            </svg>
            <ArrowUp size={16} className="relative z-10 transition-transform group-hover:-translate-y-0.5" />
          </button>
        )}

        <button
          type="button"
          aria-label={open ? 'Close WhatsApp contact' : 'Contact us on WhatsApp'}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="ml-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_12px_35px_-12px_rgba(37,211,102,0.9)] transition hover:scale-105 hover:bg-[#20bd5a]"
        >
          {open ? <X size={23} /> : <MessageCircle size={24} />}
          {!open && <Phone size={11} className="-ml-2 -mt-1 rounded-full bg-white p-0.5 text-[#25D366]" />}
        </button>
      </div>
    </div>
  );
}
