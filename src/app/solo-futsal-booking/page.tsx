import { BookingModeView } from '@/components/booking-mode-view';

export default function SoloFutsalBookingPage() {
  return (
    <BookingModeView
      eyebrow="Drop-In"
      title="Solo Booking"
      description="No team? No problem. Book a single player spot and join an open futsal session."
      mode="solo"
      highlights={[
        'Pay per player instead of renting the entire pitch.',
        'Great way to stay fit, meet local ballers, and play every week.',
        'Balanced teams organized on-site before kickoff.',
      ]}
    />
  );
}
