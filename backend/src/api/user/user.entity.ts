// I due ruoli previsti dalla traccia: il tipo accetta solo queste due stringhe
export type Ruolo = 'Dipendente' | 'Referente';
export const RUOLI: Ruolo[] = ['Dipendente', 'Referente'];

export type User = {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string; // campo virtuale, calcolato da firstName + lastName
  email: string;
  ruolo: Ruolo;
};
