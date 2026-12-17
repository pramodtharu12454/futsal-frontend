import { BookingModeView } from '@/components/booking-mode-view';

export default function PartialFutsalBookingPage() {
  return (
    <BookingModeView
      eyebrow="Split Court"
      title="Partial Booking"
      description="Book half a slot and split the ground fee with another 5-a-side or 7-a-side team."
      mode="partial"
      highlights={[
        'Pay only 50% of the ground fee for your side.',
        'Get matched with another verified team for a competitive friendly.',
        'Need extra players? Post in Find Players anytime.',
      ]}
    />
  );
}
