import { BookingModeView } from '@/components/booking-mode-view';

export default function FullGroundBookingPage() {
  return (
    <BookingModeView
      eyebrow="Private Court"
      title="Full Ground Booking"
      description="Reserve the entire 5-a-side or 7-a-side futsal pitch exclusively for your squad."
      mode="full"
      highlights={[
        'Exclusive access to the full pitch for your 60 or 90-minute slot.',
        'Ideal for full team practice, friendly matches, or private events.',
        'Includes LED floodlights, match balls, bibs, and changing rooms.',
      ]}
    />
  );
}
