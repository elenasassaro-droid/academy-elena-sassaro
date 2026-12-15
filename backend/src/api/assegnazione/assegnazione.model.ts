import { model, Schema } from 'mongoose';
import { BadRequestError } from '../../errors/bad-request.error';
import { setToJSON } from '../../lib/to-json';
import { Assegnazione, STATI } from './assegnazione.entity';

const assegnazioneSchema = new Schema<Assegnazione>(
  {
    // ref: dice a populate() in quale collezione cercare l'id
    corso: { type: Schema.Types.ObjectId, ref: 'Corso', required: true },
    dipendente: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    dataAssegnazione: { type: Date, required: true, default: Date.now },
    dataScadenza: { type: Date, required: true },
    // enum: lo stato deve essere uno di quelli previsti
    stato: { type: String, enum: STATI, required: true, default: 'Assegnato' },
    dataCompletamento: { type: Date, default: null },
  },
  { timestamps: true },
);

// Regole sulle date controllate prima di ogni salvataggio (create/save), così valgono ovunque.
// Confronto solo il giorno (yyyy-MM-dd), non l'ora. BadRequestError -> risposta 400.
const giorno = (d: Date) => d.toISOString().slice(0, 10);
assegnazioneSchema.pre('validate', function () {
  if (this.dataScadenza && this.dataAssegnazione && giorno(this.dataScadenza) < giorno(this.dataAssegnazione)) {
    throw new BadRequestError('La data di scadenza non può essere precedente alla data di assegnazione');
  }
  if (this.dataCompletamento && giorno(this.dataCompletamento) < giorno(this.dataAssegnazione)) {
    throw new BadRequestError('La data di completamento non può essere precedente alla data di assegnazione');
  }
});

setToJSON(assegnazioneSchema);

// il terzo parametro è il nome della collezione (altrimenti Mongoose la chiamerebbe "assegnaziones")
export const AssegnazioneModel = model<Assegnazione>('Assegnazione', assegnazioneSchema, 'assegnazioni');
