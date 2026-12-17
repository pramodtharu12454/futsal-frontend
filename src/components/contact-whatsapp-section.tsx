'use client';

import {
  CheckCircle2,
  Mail,
  MessageCircle,
  Phone,
  Send,
  User,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';

import { SectionHeading } from '@/components/ui';

const WHATSAPP_NUMBER = '9779815442325';

export function ContactWhatsAppSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sentUrl, setSentUrl] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (mobile.trim().length < 7) {
      setError('Please enter a valid mobile number.');
      return;
    }
    if (message.trim().length < 3) {
      setError('Please enter your message.');
      return;
    }

    const formattedText = [
      '*New Contact Inquiry - Sajilo Futsal*',
      `Name: ${name.trim()}`,
      `Email: ${email.trim()}`,
      `Mobile: ${mobile.trim()}`,
      `Message: ${message.trim()}`,
    ].join('\n');

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(formattedText)}`;
    setSentUrl(url);
    window.open(url, '_blank', 'noopener,noreferrer');

    setName('');
    setEmail('');
    setMobile('');
    setMessage('');
  }

  return (
    <section id="contact" className="mt-16 scroll-mt-24">
      <SectionHeading
        eyebrow="Get in Touch"
        title="Contact Us"
        description="Have a question about bookings, tournaments, or group events? Send us a message directly on WhatsApp."
      />

      <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm lg:grid lg:grid-cols-[0.9fr_1.1fr]">
        <div className="hero-panel flex flex-col justify-between p-8 text-white sm:p-10">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/30 bg-emerald-400/10 px-3 py-1 text-[11px] font-black uppercase tracking-[0.2em] text-emerald-300">
              <MessageCircle size={13} />
              Instant WhatsApp Support
            </span>
            <h3 className="mt-5 text-2xl font-black tracking-tight sm:text-3xl">
              Let&apos;s talk about your next match.
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Fill out the form with your details and message. Clicking send will open WhatsApp with your message ready to deliver to our club desk.
            </p>
          </div>

          <div className="mt-8 space-y-4 border-t border-white/10 pt-6 text-sm">
            <div className="flex items-center gap-3 text-slate-200">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-emerald-300">
                <Phone size={16} />
              </span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  WhatsApp / Phone
                </p>
                <p className="font-bold text-white">+977 9815442325</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-slate-200">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-emerald-300">
                <Mail size={16} />
              </span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Club Desk
                </p>
                <p className="font-bold text-white">Sajilo Futsal Club</p>
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-8 sm:p-10">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="contact-name" className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Full Name
              </label>
              <div className="relative mt-1.5">
                <User size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-email" className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Email Address
              </label>
              <div className="relative mt-1.5">
                <Mail size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-mobile" className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Mobile Number
              </label>
              <div className="relative mt-1.5">
                <Phone size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="contact-mobile"
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="98XXXXXXXX"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="contact-message" className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Message
              </label>
              <textarea
                id="contact-message"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your message, booking inquiry, or question..."
                className="mt-1.5 w-full resize-none rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>
          </div>

          {error && (
            <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              {error}
            </p>
          )}

          {sentUrl && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={16} className="shrink-0" />
                WhatsApp opened with your message!
              </span>
              <a
                href={sentUrl}
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-emerald-950"
              >
                Open WhatsApp again
              </a>
            </div>
          )}

          <button
            type="submit"
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 text-sm font-black text-white shadow-sm transition hover:bg-[#20bd5a] focus:outline-none focus:ring-4 focus:ring-[#25D366]/20"
          >
            <Send size={16} />
            Send Message to WhatsApp
          </button>
        </form>
      </div>
    </section>
  );
}
