import { isAxiosError } from 'axios';

/** The server's error message from a failed request, or a fallback. */
export function errorMessage(error: unknown, fallback: string) {
  if (isAxiosError(error)) {
    const msg = (error.response?.data as { error?: string } | undefined)?.error;
    if (msg) return msg;
  }
  return fallback;
}
