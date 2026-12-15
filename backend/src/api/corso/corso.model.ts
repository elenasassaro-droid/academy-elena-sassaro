import { model, Schema } from 'mongoose';
import { setToJSON } from '../../lib/to-json';
import { Corso } from './corso.entity';

const corsoSchema = new Schema<Corso>(
  {
    titolo: { type: String, required: true, trim: true },
    descrizione: { type: String, default: '' },
    categoria: { type: String, required: true, trim: true },
    // la durata deve essere maggiore di zero
    durataOre: { type: Number, required: true, validate: { validator: (v: number) => v > 0, message: 'la durata deve essere maggiore di zero' } },
    obbligatorio: { type: Boolean, default: false },
    attivo: { type: Boolean, default: true },
  },
  { timestamps: true },
);

setToJSON(corsoSchema);

// il terzo parametro è il nome della collezione (altrimenti Mongoose la chiamerebbe "corsos")
export const CorsoModel = model<Corso>('Corso', corsoSchema, 'corsi');
