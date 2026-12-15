import { StatoAssegnazione } from '../models/models';

export const STATI: StatoAssegnazione[] = ['Assegnato', 'Completato', 'Scaduto', 'Annullato'];

/** Classi del badge "a pillola" per ogni stato (colori in styles.css), es. 'stato stato-scaduto' */
export function statoClass(stato: StatoAssegnazione): string {
  return 'stato stato-' + stato.toLowerCase();
}

/** Si può segnare come completato solo un corso ancora da fare (anche se in ritardo) */
export function completabile(stato: StatoAssegnazione): boolean {
  return stato === 'Assegnato' || stato === 'Scaduto';
}
