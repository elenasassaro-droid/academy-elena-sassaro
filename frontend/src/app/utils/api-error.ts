import { HttpErrorResponse } from '@angular/common/http';

/** Estrae un messaggio leggibile da un errore HTTP del nostro backend */
export function getErrorMessage(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) return 'Server non raggiungibile';
    return err.error?.message ?? err.message;
  }
  return 'Errore imprevisto';
}
