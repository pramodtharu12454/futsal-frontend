import { CircleDot, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import Link from 'next/link';

const whatsappUrl =
  'https://wa.me/9779815442325?text=Hi%20Sajilo%20Futsal%2C%20I%20need%20help%20with%20a%20booking.';

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-white/10 bg-ink-950 text-slate-300">
      <div className="page-shell py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5 text-white">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-300 text-ink-950">
                <CircleDot size={20} strokeWidth={2.5} />
              </span>
              <span className="leading-tight">
                <span className="block text-sm font-black tracking-[0.16em]">
                  SAJILO FUTSAL
                </span>
                <span className="block text-[10px] font-semibold tracking-[0.3em] text-emerald-300">
                  CLUB
                </span>
              </span>
            </Link>
            <p className="text-xs leading-relaxed text-slate-400">
              Premier 5-a-side and 7-a-side futsal courts with floodlights, live match tracking, tournaments, and a thriving local player community.
            </p>
            <div className="space-y-2 pt-1 text-xs text-slate-400">
              <p className="flex items-center gap-2">
                <Clock size={14} className="shrink-0 text-emerald-300" />
                Open Daily: 6:00 AM – 10:00 PM
              </p>
              <p className="flex items-center gap-2">
                <MapPin size={14} className="shrink-0 text-emerald-300" />
                Kathmandu, Nepal
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-white">
              Booking &amp; Play
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs font-semibold">
              <li>
                <Link href="/book" className="hover:text-emerald-300">
                  Book a Pitch
                </Link>
              </li>
              <li>
                <Link href="/full-ground-booking" className="hover:text-emerald-300">
                  Full Ground Booking
                </Link>
              </li>
              <li>
                <Link href="/partial-futsal-booking" className="hover:text-emerald-300">
                  Partial Booking
                </Link>
              </li>
              <li>
                <Link href="/solo-futsal-booking" className="hover:text-emerald-300">
                  Solo Booking
                </Link>
              </li>
              <li>
                <Link href="/live" className="hover:text-emerald-300">
                  Live Matches
                </Link>
              </li>
              <li>
                <Link href="/tournaments" className="hover:text-emerald-300">
                  Tournaments
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-white">
              Community &amp; Club
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs font-semibold">
              <li>
                <Link href="/futsal-community" className="hover:text-emerald-300">
                  Futsal Community
                </Link>
              </li>
              <li>
                <Link href="/find-players" className="hover:text-emerald-300">
                  Find Players
                </Link>
              </li>
              <li>
                <Link href="/join-a-team" className="hover:text-emerald-300">
                  Join a Team
                </Link>
              </li>
              <li>
                <Link href="/create-team" className="hover:text-emerald-300">
                  Create a Team
                </Link>
              </li>
              <li>
                <Link href="/#gallery" className="hover:text-emerald-300">
                  Gallery
                </Link>
              </li>
              <li>
                <Link href="/#blog" className="hover:text-emerald-300">
                  Blog &amp; News
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="hover:text-emerald-300">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/#reviews" className="hover:text-emerald-300">
                  Client Reviews
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-white">
              Contact &amp; Account
            </h3>
            <div className="mt-4 space-y-3 text-xs">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 font-semibold text-emerald-300 hover:text-emerald-200"
              >
                <MessageCircle size={15} />
                WhatsApp · +977 9815442325
              </a>
              <a
                href="tel:+9779815442325"
                className="flex items-center gap-2 font-semibold text-slate-300 hover:text-emerald-300"
              >
                <Phone size={15} className="text-emerald-300" />
                +977 9815442325
              </a>
              <Link
                href="/#contact"
                className="flex items-center gap-2 font-semibold text-slate-300 hover:text-emerald-300"
              >
                <Mail size={15} className="text-emerald-300" />
                Send Contact Message
              </Link>
              <div className="border-t border-white/10 pt-3">
                <ul className="space-y-2 font-semibold">
                  <li>
                    <Link href="/profile" className="hover:text-emerald-300">
                      My Profile
                    </Link>
                  </li>
                  <li>
                    <Link href="/my-bookings" className="hover:text-emerald-300">
                      My Bookings
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Sajilo Futsal Club. All rights reserved.</p>
          <p>5-a-side &amp; 7-a-side Turf · Live Scores · Community</p>
        </div>
      </div>
    </footer>
  );
}
