import { HttpHeaders, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { BaseApiService } from '../../shared/infrastructure/base-api.service';
import { BookingResource } from './booking.assembler';
import { PaymentResource } from './payment.assembler';

/** Booking as it comes back from a check-in or check-out. */
export interface StayResource {
  booking: BookingResource;
}

/**
 * Infrastructure gateway for the Bookings bounded context. A change to a booking sends its version
 * in If-Match, so a booking that someone else changed meanwhile answers ConcurrencyConflict, and a
 * payment sends an Idempotency-Key, so retrying it never charges twice.
 */
@Injectable({ providedIn: 'root' })
export class BookingsApiService extends BaseApiService {
  private readonly bookingsUrl = `${this.baseUrl}${environment.bookingsEndpointPath}`;

  private propertyUrl(propertyId: number, collection: string): string {
    return `${this.baseUrl}${environment.propertiesEndpointPath}/${propertyId}/${collection}`;
  }

  private static ifMatch(version: number): HttpHeaders {
    return version > 0
      ? new HttpHeaders({ 'If-Match': `"${version}"` })
      : new HttpHeaders();
  }

  /** @param propertyId - The ID of the property. */
  getBookings(propertyId: number): Observable<HttpResponse<BookingResource[]>> {
    return this.http.get<BookingResource[]>(
      this.propertyUrl(propertyId, 'bookings'),
      { observe: 'response' },
    );
  }

  getBooking(bookingId: number): Observable<HttpResponse<BookingResource>> {
    return this.http.get<BookingResource>(`${this.bookingsUrl}/${bookingId}`, {
      observe: 'response',
    });
  }

  /** Creates a pending booking; the platform gives it its code and prices it. */
  createBooking(
    propertyId: number,
    resource: object,
  ): Observable<HttpResponse<BookingResource>> {
    return this.http.post<BookingResource>(
      this.propertyUrl(propertyId, 'bookings'),
      resource,
      { observe: 'response' },
    );
  }

  updateBooking(
    bookingId: number,
    version: number,
    resource: object,
  ): Observable<HttpResponse<BookingResource>> {
    return this.http.put<BookingResource>(
      `${this.bookingsUrl}/${bookingId}`,
      resource,
      {
        headers: BookingsApiService.ifMatch(version),
        observe: 'response',
      },
    );
  }

  /** Confirms, cancels, marks as a no-show or restores a booking. */
  transitionBooking(
    bookingId: number,
    version: number,
    resource: object,
  ): Observable<HttpResponse<BookingResource>> {
    return this.http.post<BookingResource>(
      `${this.bookingsUrl}/${bookingId}/transitions`,
      resource,
      {
        headers: BookingsApiService.ifMatch(version),
        observe: 'response',
      },
    );
  }

  checkIn(
    bookingId: number,
    version: number,
    resource: object,
  ): Observable<HttpResponse<StayResource>> {
    return this.http.post<StayResource>(
      `${this.bookingsUrl}/${bookingId}/check-in`,
      resource,
      {
        headers: BookingsApiService.ifMatch(version),
        observe: 'response',
      },
    );
  }

  checkOut(
    bookingId: number,
    version: number,
    resource: object,
  ): Observable<HttpResponse<StayResource>> {
    return this.http.post<StayResource>(
      `${this.bookingsUrl}/${bookingId}/check-out`,
      resource,
      {
        headers: BookingsApiService.ifMatch(version),
        observe: 'response',
      },
    );
  }

  /** @param propertyId - The ID of the property. */
  getPayments(propertyId: number): Observable<HttpResponse<PaymentResource[]>> {
    return this.http.get<PaymentResource[]>(
      this.propertyUrl(propertyId, 'payments'),
      { observe: 'response' },
    );
  }

  createPayment(
    bookingId: number,
    version: number,
    idempotencyKey: string,
    resource: object,
  ): Observable<HttpResponse<{ payment: PaymentResource }>> {
    return this.http.post<{ payment: PaymentResource }>(
      `${this.bookingsUrl}/${bookingId}/payments`,
      resource,
      {
        headers: BookingsApiService.ifMatch(version).set(
          'Idempotency-Key',
          idempotencyKey,
        ),
        observe: 'response',
      },
    );
  }
}
