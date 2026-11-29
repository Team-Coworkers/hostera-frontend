import { HttpResponse } from '@angular/common/http';
import { resourcesFromResponse } from '../../shared/infrastructure/resources-from-response';
import { Booking, BookingAttributes } from '../domain/model/booking.entity';

/** Booking as the API answers it: operators are staff member ids and empty texts come as null. */
export type BookingResource = {
  [key in keyof BookingAttributes]?: BookingAttributes[key] | number | null;
};

const operatorFields = [
  'confirmedBy',
  'cancelledBy',
  'noShowBy',
  'checkedInBy',
  'checkedOutBy',
] as const;
const textFields = [
  'guestPhone',
  'guestRequest',
  'cancellationNote',
  'guestDocumentNumber',
  'departureNote',
] as const;

/**
 * Maps bookings between the API and the workspace. The workspace keeps the operators as text and
 * the creation as an ISO day.
 */
export class BookingAssembler {
  static toEntityFromResource(resource: BookingResource): Booking {
    const attributes: Record<string, unknown> = { ...resource };
    for (const field of operatorFields)
      attributes[field] =
        resource[field] == null ? null : String(resource[field]);
    for (const field of textFields) attributes[field] = resource[field] ?? '';
    if (typeof resource.createdAt === 'string')
      attributes['createdAt'] = resource.createdAt.slice(0, 10);
    return new Booking(attributes as Partial<BookingAttributes>);
  }

  static toEntitiesFromResponse(response: HttpResponse<unknown>): Booking[] {
    return resourcesFromResponse<BookingResource>(response, 'bookings').map(
      (resource) => this.toEntityFromResource(resource),
    );
  }

  /** @returns the body that creates or changes a booking. */
  static toSaveResourceFromEntity(booking: Booking): object {
    return {
      guestName: booking.guestName,
      guestEmail: booking.guestEmail,
      guestPhone: booking.guestPhone || null,
      preferredLanguage: booking.preferredLanguage,
      checkInDate: booking.checkInDate,
      checkOutDate: booking.checkOutDate,
      guests: booking.guests,
      roomTypeId: booking.roomTypeId,
      roomId: booking.roomId,
      ratePlanId: booking.ratePlanId,
      guestRequest: booking.guestRequest || null,
    };
  }
}
