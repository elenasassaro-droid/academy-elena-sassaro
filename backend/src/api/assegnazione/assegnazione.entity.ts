import { Types } from 'mongoose';
import { Corso } from '../corso/corso.entity';
import { User } from '../user/user.entity';

// Gli unici stati ammessi. "as const" fa sì che il tipo sia proprio l'unione di queste stringhe.
export const STATI = ['Assegnato', 'Completato', 'Scaduto', 'Annullato'] as const;
export type StatoAssegnazione = (typeof STATI)[number];

// Assegnazione di un corso a un dipendente.
// corso e dipendente nel DB sono id; con populate() diventano gli oggetti completi.
export type Assegnazione = {
  id: string;
  corso: Types.ObjectId | string | Corso;
  dipendente: Types.ObjectId | string | User;
  dataAssegnazione: Date;
  dataScadenza: Date;
  stato: StatoAssegnazione;
  dataCompletamento?: Date | null;
};
