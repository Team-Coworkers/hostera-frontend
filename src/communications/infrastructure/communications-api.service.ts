import { HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { BaseApiService } from '../../shared/infrastructure/base-api.service';
import {
  GuestMessage,
  GuestMessageTemplate,
} from '../domain/model/guest-message.entity';

/** Guest message as returned by the RESTful API. */
export interface GuestMessageResource {
  id: number;
  propertyId: number;
  bookingId: number;
  bookingCode: string;
  template: GuestMessageTemplate;
  language: string;
  channel: string;
  recipient: string;
  subject: string;
  body: string;
  status: string;
  recordedAt: string;
  recordedBy: number | null;
}

/** Request to write a message to the guest of a booking from a template. */
export interface RecordGuestMessageRequest {
  template: GuestMessageTemplate;
  language?: string;
  recordedBy: number;
}

/** Converts guest message resources into entities. */
export class GuestMessageAssembler {
  /** @param resource - Guest message resource. */
  static toEntityFromResource(resource: GuestMessageResource): GuestMessage {
    return new GuestMessage({
      id: resource.id,
      bookingId: resource.bookingId,
      template: resource.template,
      language: resource.language,
      recipient: resource.recipient,
      subject: resource.subject,
      body: resource.body,
      status: resource.status,
      recordedAt: resource.recordedAt,
    });
  }
}

/**
 * Infrastructure gateway for the Communications bounded-context endpoints.
 */
@Injectable({ providedIn: 'root' })
export class CommunicationsApiService extends BaseApiService {
  private messagesUrl(bookingId: number): string {
    return `${this.baseUrl}${environment.bookingsEndpointPath}/${bookingId}/messages`;
  }

  /** @param bookingId - Booking whose messages are listed, the newest first. */
  getMessages(
    bookingId: number,
  ): Observable<HttpResponse<GuestMessageResource[]>> {
    return this.http.get<GuestMessageResource[]>(this.messagesUrl(bookingId), {
      observe: 'response',
    });
  }

  /**
   * Writes a message to the guest from a template; it is recorded, not sent.
   * @param bookingId - Booking whose guest receives the message.
   * @param resource - Template, language, and staff member who records it.
   */
  recordMessage(
    bookingId: number,
    resource: RecordGuestMessageRequest,
  ): Observable<HttpResponse<GuestMessageResource>> {
    return this.http.post<GuestMessageResource>(
      this.messagesUrl(bookingId),
      resource,
      { observe: 'response' },
    );
  }
}
