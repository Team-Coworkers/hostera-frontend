import { HttpErrorResponse } from '@angular/common/http';

/**
 * Problem detail (RFC 9457) that the Hostera Platform API answers on errors. `title` is the code
 * of the error, such as `RoomNotFound`, and `detail` explains it in the language of the request.
 */
export interface ProblemDetails {
  status: number;
  title: string;
  detail: string;
  /** Extra members of some errors, such as `allowedTransitions` of a refused status change. */
  [member: string]: unknown;
}

/** @returns the problem detail of a failed request, or null when the answer has none. */
export function problemDetailsOf(error: unknown): ProblemDetails | null {
  if (!(error instanceof HttpErrorResponse)) return null;
  const body = error.error as Partial<ProblemDetails> | null;
  if (!body || typeof body !== 'object' || typeof body.title !== 'string')
    return null;
  return {
    ...body,
    status: error.status,
    title: body.title,
    detail: typeof body.detail === 'string' ? body.detail : body.title,
  };
}

/** @returns the error code of a failed request, such as `RoomUnavailable`, or null. */
export function errorCodeOf(error: unknown): string | null {
  return problemDetailsOf(error)?.title ?? null;
}
