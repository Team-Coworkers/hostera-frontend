import { computed, Injectable, signal } from '@angular/core';

/** Signed-in user kept between page reloads. */
export interface Session {
  userId: number;
  username: string;
  /** Full name shown in the account menu. */
  fullName: string;
  /** Role of the user in its organization, such as OperationsManager or Operator. */
  role: string;
  /** Organization whose properties the user operates. */
  organizationId: number;
  token: string;
}

const storageKey = 'hostera.session';

/**
 * Application state of the IAM context: the current session and its JWT. It survives
 * reloads through localStorage and is cleared when the user signs out or the API answers 401.
 */
@Injectable({ providedIn: 'root' })
export class SessionStore {
  private readonly current = signal<Session | null>(SessionStore.read());

  readonly session = this.current.asReadonly();
  readonly isAuthenticated = computed(() => this.current() !== null);
  readonly token = computed(() => this.current()?.token ?? null);
  readonly username = computed(() => this.current()?.username ?? '');
  readonly fullName = computed(() => this.current()?.fullName ?? '');
  readonly role = computed(() => this.current()?.role ?? '');
  /** Staff member recorded as the operator of the changes; the demo maps each account to its property staff. */
  readonly userId = computed(() => this.current()?.userId ?? null);

  /** Stores the session returned by the sign-in endpoint. */
  start(session: Session): void {
    this.current.set(session);
    try {
      localStorage.setItem(storageKey, JSON.stringify(session));
    } catch {
      // Storage can be unavailable (private mode); the session then lasts until reload.
    }
  }

  /** Forgets the session and its token. */
  end(): void {
    this.current.set(null);
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // Nothing stored.
    }
  }

  private static read(): Session | null {
    try {
      const raw = localStorage.getItem(storageKey);
      const value = raw ? (JSON.parse(raw) as Partial<Session>) : null;
      // A session saved before users had a profile is discarded, so the user signs in again
      return value?.token &&
        value.username &&
        value.fullName &&
        typeof value.userId === 'number' &&
        typeof value.organizationId === 'number'
        ? (value as Session)
        : null;
    } catch {
      return null;
    }
  }
}
