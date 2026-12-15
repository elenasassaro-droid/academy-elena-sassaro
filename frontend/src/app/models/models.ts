// Tipi condivisi: devono combaciare con quello che restituisce il backend

// Gli stessi due ruoli del backend
export type Ruolo = 'Dipendente' | 'Referente';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  ruolo: Ruolo;
}

// ---------- Academy ----------
export interface Corso {
  id: string;
  titolo: string;
  descrizione: string;
  categoria: string;
  durataOre: number;
  obbligatorio: boolean;
  attivo: boolean;
}

export type StatoAssegnazione = 'Assegnato' | 'Completato' | 'Scaduto' | 'Annullato';

// Il backend fa populate(): corso e dipendente arrivano come oggetti completi
export interface Assegnazione {
  id: string;
  corso: Corso;
  dipendente: User;
  dataAssegnazione: string; // date in formato ISO (stringa)
  dataScadenza: string;
  stato: StatoAssegnazione;
  dataCompletamento?: string | null;
}

export interface AssegnazioneFilters {
  stato?: StatoAssegnazione | null;
  categoria?: string | null;
  corso?: string | null;
  dipendente?: string | null;
  scadenzaEntro?: string | null; // 'yyyy-MM-dd'
}

// Una riga del riepilogo statistiche (come la risposta d'esempio della traccia)
export interface RigaStatistica {
  mese: string; // 'yyyy-MM'
  categoria: string;
  numeroAssegnazioni: number;
  numeroCompletamenti: number;
  percentualeCompletamento: number;
}

export interface StatisticheFilters {
  mese?: string | null; // 'yyyy-MM'
  categoria?: string | null;
  dipendente?: string | null;
}

export interface LoginResponse {
  user: User;
  token: string;
}

export interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}
