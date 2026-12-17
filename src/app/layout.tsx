import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { AuthProvider } from '@/lib/auth-context';
import { ContentProtection } from '@/components/content-protection';
import { PageLoader } from '@/components/page-loader';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { WhatsAppContact } from '@/components/whatsapp-contact';

import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Sajilo Futsal | Pitch Booking & Live Tournaments',
    template: '%s | Sajilo Futsal',
  },
  description:
    'Book 5-a-side and 7-a-side futsal pitches, follow live scores and track tournaments.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <ContentProtection />
          <PageLoader />
          <div className="flex min-h-screen flex-col">
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <SiteFooter />
            <WhatsAppContact />
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
