import { GuestMessage } from './guest-message.entity';

describe('GuestMessage', () => {
  it('offers the booking confirmation only to confirmed bookings', () => {
    expect(
      GuestMessage.appliesTo('booking-confirmation', 'confirmed'),
    ).toBeTrue();
    expect(
      GuestMessage.appliesTo('booking-confirmation', 'pending'),
    ).toBeFalse();
  });

  it('offers the arrival reminder to pending and confirmed bookings', () => {
    expect(GuestMessage.appliesTo('arrival-reminder', 'pending')).toBeTrue();
    expect(GuestMessage.appliesTo('arrival-reminder', 'confirmed')).toBeTrue();
    expect(
      GuestMessage.appliesTo('arrival-reminder', 'checked-in'),
    ).toBeFalse();
  });
});
