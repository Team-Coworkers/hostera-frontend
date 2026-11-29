import { inject, Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { errorCodeOf } from '../../shared/infrastructure/problem-details';
import {
  GuestMessage,
  GuestMessageTemplate,
} from '../domain/model/guest-message.entity';
import {
  CommunicationsApiService,
  GuestMessageAssembler,
} from '../infrastructure/communications-api.service';

/**
 * Application store of the Communications bounded context: the messages to the guest of the
 * booking being viewed.
 */
@Injectable({ providedIn: 'root' })
export class CommunicationsStore {
  private readonly api = inject(CommunicationsApiService);

  /** Booking whose messages are loaded. */
  readonly bookingId = signal<number | null>(null);
  /** Messages of the booking, the newest first. */
  readonly messages = signal<GuestMessage[]>([]);
  readonly loading = signal(false);
  readonly saving = signal(false);
  /** Kebab-case code of the last error, or null. */
  readonly errorCode = signal<string | null>(null);

  /** @param bookingId - Booking whose messages are read. */
  fetchMessages(bookingId: number): void {
    this.bookingId.set(bookingId);
    this.messages.set([]);
    this.errorCode.set(null);
    this.loading.set(true);
    firstValueFrom(this.api.getMessages(bookingId))
      .then((response) => {
        if (this.bookingId() !== bookingId) return;
        this.messages.set(
          (response.body ?? []).map(GuestMessageAssembler.toEntityFromResource),
        );
      })
      .catch((error) => this.errorCode.set(CommunicationsStore.toCode(error)))
      .finally(() => this.loading.set(false));
  }

  /**
   * Writes a message to the guest of the booking from a template, in the booking's language.
   * @param bookingId - Booking whose guest receives the message.
   * @param template - Template to write.
   */
  recordMessage(
    bookingId: number,
    template: GuestMessageTemplate,
  ): Promise<GuestMessage | null> {
    this.errorCode.set(null);
    this.saving.set(true);
    return firstValueFrom(
      this.api.recordMessage(bookingId, {
        template,
        recordedBy: environment.demoOperatorId,
      }),
    )
      .then((response) => {
        const message = GuestMessageAssembler.toEntityFromResource(
          response.body!,
        );
        this.messages.update((messages) => [message, ...messages]);
        return message;
      })
      .catch((error) => {
        this.errorCode.set(CommunicationsStore.toCode(error));
        return null;
      })
      .finally(() => this.saving.set(false));
  }

  /**
   * @param error - Error of a request.
   * @returns The kebab-case code of its problem, such as template-not-applicable, or connection.
   */
  private static toCode(error: unknown): string {
    const code = errorCodeOf(error);
    return code
      ? code.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()
      : 'connection';
  }
}
