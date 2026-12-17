import {
  ArrowRight,
  CalendarDays,
  Shield,
  Split,
  Trophy,
  User,
  UserPlus,
  Users,
} from 'lucide-react';
import Link from 'next/link';

import { SectionHeading } from '@/components/ui';

const communityCards = [
  {
    href: '/full-ground-booking',
    title: 'Full Ground Booking',
    description: 'Reserve an entire 5v5 or 7v7 pitch exclusively for your squad.',
    icon: CalendarDays,
  },
  {
    href: '/partial-futsal-booking',
    title: 'Partial Booking',
    description: 'Split the court fee 50/50 with another local team.',
    icon: Split,
  },
  {
    href: '/solo-futsal-booking',
    title: 'Solo Booking',
    description: 'Drop in as an individual player and join an open session.',
    icon: User,
  },
  {
    href: '/find-players',
    title: 'Find Players',
    description: 'Post your availability or recruit extra players for tonight.',
    icon: UserPlus,
  },
  {
    href: '/join-a-team',
    title: 'Join a Team',
    description: 'Browse active local squads and claim an open roster spot.',
    icon: Users,
  },
  {
    href: '/create-team',
    title: 'Create a Team',
    description: 'Register your own futsal team and invite players.',
    icon: Shield,
  },
  {
    href: '/tournaments',
    title: 'Tournaments',
    description: 'Follow knockout cups, fixtures, and league standings.',
    icon: Trophy,
  },
];

export default function FutsalCommunityPage() {
  return (
    <div className="page-shell py-12">
      <SectionHeading
        eyebrow="All-in-One Hub"
        title="Futsal Community"
        description="Every way to book a pitch, find teammates, build a squad, and compete."
      />

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {communityCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
            >
              <div>
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 transition group-hover:bg-emerald-600 group-hover:text-white">
                  <Icon size={20} />
                </span>
                <h2 className="mt-4 text-lg font-black text-slate-900">{card.title}</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {card.description}
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 group-hover:text-emerald-900">
                Explore <ArrowRight size={14} />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
