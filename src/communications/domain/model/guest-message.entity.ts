/** Templates the platform can write for the guest of a booking. */
export type GuestMessageTemplate = 'booking-confirmation' | 'arrival-reminder';

/**
 * Guest message entity within the Communications bounded context.
 * It is a message written from a template for the guest of a booking. It is only recorded:
 * the platform does not send emails.
 */
export class GuestMessage {
  /** Templates in the order they are offered. */
  static readonly templates: GuestMessageTemplate[] = [
    'booking-confirmation',
    'arrival-reminder',
  ];

  readonly id: number;
  readonly bookingId: number;
  readonly template: GuestMessageTemplate;
  readonly language: string;
  readonly recipient: string;
  readonly subject: string;
  readonly body: string;
  readonly status: string;
  readonly recordedAt: string;

  /** @param params - Guest message attributes. */
  constructor(params: {
    id: number;
    bookingId: number;
    template: GuestMessageTemplate;
    language: string;
    recipient: string;
    subject: string;
    body: string;
    status: string;
    recordedAt: string;
  }) {
    this.id = params.id;
    this.bookingId = params.bookingId;
    this.template = params.template;
    this.language = params.language;
    this.recipient = params.recipient;
    this.subject = params.subject;
    this.body = params.body;
    this.status = params.status;
    this.recordedAt = params.recordedAt;
  }

  /**
   * @param template - Template to write.
   * @param bookingStatus - Status of the booking.
   * @returns Whether the template applies to a booking in that status: the confirmation to a
   * confirmed booking, and the arrival reminder to a pending or confirmed one.
   */
  static appliesTo(
    template: GuestMessageTemplate,
    bookingStatus: string,
  ): boolean {
    return template === 'booking-confirmation'
      ? bookingStatus === 'confirmed'
      : bookingStatus === 'pending' || bookingStatus === 'confirmed';
  }
}
