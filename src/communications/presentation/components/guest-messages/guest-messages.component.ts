import { Component, effect, inject, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { formatDateTime } from '../../../../shared/presentation/calendar-format';
import { MessageComponent } from '../../../../shared/presentation/components/message/message.component';
import { I18nService } from '../../../../shared/presentation/i18n.service';
import { ToastService } from '../../../../shared/presentation/services/toast.service';
import { CommunicationsStore } from '../../../application/communications.store';
import {
  GuestMessage,
  GuestMessageTemplate,
} from '../../../domain/model/guest-message.entity';

/**
 * Messages to the guest of a booking: writes the booking confirmation or the arrival reminder
 * from its template and lists the recorded messages. No email is sent.
 */
@Component({
  selector: 'app-guest-messages',
  imports: [MatButtonModule, MatIconModule, MessageComponent],
  template: `
    <section
      class="flex flex-column gap-3 p-4 surface-card border-1 surface-border border-round-xl"
      aria-labelledby="guest-messages-title"
    >
      <h3
        id="guest-messages-title"
        class="flex align-items-center gap-2 m-0 text-base font-semibold"
      >
        <mat-icon class="text-color-secondary" aria-hidden="true"
          >mail</mat-icon
        >
        {{ i18n.t('communications.guest-messages.title') }}
      </h3>
      <p class="m-0 text-sm text-color-secondary line-height-3">
        {{ i18n.t('communications.guest-messages.help') }}
      </p>
      <div class="flex flex-wrap gap-2">
        @for (template of templates; track template) {
          <button
            mat-stroked-button
            type="button"
            [disabled]="store.saving() || !applies(template)"
            (click)="record(template)"
          >
            {{ i18n.t('communications.guest-messages.templates.' + template) }}
          </button>
        }
      </div>
      @if (store.errorCode(); as code) {
        <app-message severity="error">
          {{ i18n.t('communications.guest-messages.errors.' + code) }}
        </app-message>
      }
      @if (store.messages().length) {
        <ul class="list-none m-0 p-0 flex flex-column gap-2">
          @for (message of store.messages(); track message.id) {
            <li class="p-2 surface-50 border-round-lg">
              <details>
                <summary class="cursor-pointer">
                  <span class="font-semibold">{{ message.subject }}</span>
                  <span class="block text-sm text-color-secondary">
                    {{ dateTime(message.recordedAt) }} · {{ message.recipient }}
                  </span>
                </summary>
                <p class="mt-2 mb-0 text-sm line-height-3 white-space-pre-line">
                  {{ message.body }}
                </p>
              </details>
            </li>
          }
        </ul>
      } @else if (!store.loading()) {
        <span class="text-sm text-color-secondary">{{
          i18n.t('communications.guest-messages.empty')
        }}</span>
      }
    </section>
  `,
})
export class GuestMessagesComponent {
  protected readonly i18n = inject(I18nService);
  protected readonly store = inject(CommunicationsStore);
  private readonly toast = inject(ToastService);

  /** Booking whose guest receives the messages. */
  readonly bookingId = input.required<number>();
  /** Status of the booking, which decides the templates that apply. */
  readonly bookingStatus = input.required<string>();

  protected readonly templates = GuestMessage.templates;

  constructor() {
    effect(() => this.store.fetchMessages(this.bookingId()));
  }

  protected applies(template: GuestMessageTemplate): boolean {
    return GuestMessage.appliesTo(template, this.bookingStatus());
  }

  protected async record(template: GuestMessageTemplate): Promise<void> {
    const message = await this.store.recordMessage(this.bookingId(), template);
    if (message)
      this.toast.add({
        severity: 'success',
        summary: this.i18n.t('communications.guest-messages.recorded'),
      });
  }

  protected dateTime(value: string): string {
    return formatDateTime(value, this.i18n.locale());
  }
}
