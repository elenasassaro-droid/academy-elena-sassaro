import { BadRequestError, NotFoundError } from '../../errors';
import { CorsoModel } from '../corso/corso.model';
import { User } from '../user/user.entity';
import { UserModel } from '../user/user.model';
import { CreateAssegnazioneDto, ListAssegnazioniQueryDto, UpdateAssegnazioneDto } from './assegnazione.dto';
import { AssegnazioneModel } from './assegnazione.model';

/** Il giorno di una data come stringa 'yyyy-MM-dd': serve a confrontare solo il giorno, senza l'ora */
const giorno = (d: Date) => new Date(d).toISOString().slice(0, 10);

export class AssegnazioneService {
  /**
   * Stato "Scaduto" automatico: ogni assegnazione ancora "Assegnato"
   * con la scadenza passata (prima di oggi) diventa "Scaduto".
   * Lo chiamo prima di ogni lettura, così liste, filtri e statistiche sono sempre aggiornati.
   */
  async aggiornaScadute() {
    const oggi = new Date(giorno(new Date())); // oggi a mezzanotte
    await AssegnazioneModel.updateMany({ stato: 'Assegnato', dataScadenza: { $lt: oggi } }, { stato: 'Scaduto' });
  }

  /** Il Dipendente vede solo le sue assegnazioni, il Referente tutte */
  private filtroPerUtente(user: User): Record<string, any> {
    return user.ruolo === 'Dipendente' ? { dipendente: user.id } : {};
  }

  async find(user: User, query: ListAssegnazioniQueryDto = {}) {
    await this.aggiornaScadute();
    const filter = this.filtroPerUtente(user);

    if (query.dipendente && user.ruolo === 'Referente') filter.dipendente = query.dipendente;
    if (query.stato) filter.stato = query.stato;
    if (query.scadenzaEntro) filter.dataScadenza = { $lte: query.scadenzaEntro };

    // corso e categoria riguardano entrambi il campo "corso": li metto in $and
    const condizioniCorso: Record<string, any>[] = [];
    if (query.corso) condizioniCorso.push({ corso: query.corso });
    if (query.categoria) {
      const idCorsi = await CorsoModel.find({ categoria: query.categoria }).distinct('_id');
      condizioniCorso.push({ corso: { $in: idCorsi } });
    }
    if (condizioniCorso.length) filter.$and = condizioniCorso;

    return AssegnazioneModel.find(filter).sort({ dataScadenza: 1 }).populate('corso').populate('dipendente');
  }

  async getById(id: string, user: User) {
    await this.aggiornaScadute();
    return AssegnazioneModel.findOne({ _id: id, ...this.filtroPerUtente(user) }).populate('corso').populate('dipendente');
  }

  // ----- controlli comuni a creazione e modifica -----
  private async controllaCorso(corsoId: string) {
    const corso = await CorsoModel.findById(corsoId);
    if (!corso) throw new BadRequestError('Corso non trovato');
    if (!corso.attivo) throw new BadRequestError('Il corso non è attivo: non si può assegnare');
  }

  private async controllaDipendente(dipendenteId: string) {
    const dip = await UserModel.findById(dipendenteId);
    if (!dip || dip.ruolo !== 'Dipendente') throw new BadRequestError('Dipendente non trovato');
  }

  private controllaDate(dataAssegnazione: Date, dataScadenza: Date) {
    if (giorno(dataScadenza) < giorno(dataAssegnazione)) {
      throw new BadRequestError('La data di scadenza non può essere precedente alla data di assegnazione');
    }
  }

  async add(data: CreateAssegnazioneDto) {
    await this.controllaCorso(data.corso);
    await this.controllaDipendente(data.dipendente);
    const dataAssegnazione = data.dataAssegnazione ?? new Date();
    this.controllaDate(dataAssegnazione, data.dataScadenza);

    const creata = await AssegnazioneModel.create({ ...data, dataAssegnazione, stato: 'Assegnato' });
    return creata.populate(['corso', 'dipendente']);
  }

  async update(id: string, data: UpdateAssegnazioneDto) {
    const ass = await AssegnazioneModel.findById(id);
    if (!ass) throw new NotFoundError('Assegnazione non trovata');
    if (ass.stato === 'Completato' || ass.stato === 'Annullato') {
      throw new BadRequestError(`Un'assegnazione in stato ${ass.stato} non si può modificare`);
    }

    // cambio solo le date arrivate (non uso ass.set(data): i campi undefined
    // del DTO cancellerebbero corso e dipendente)
    if (data.dataAssegnazione) ass.dataAssegnazione = data.dataAssegnazione;
    if (data.dataScadenza) ass.dataScadenza = data.dataScadenza;
    this.controllaDate(ass.dataAssegnazione, ass.dataScadenza);

    // se la nuova scadenza non è ancora passata, un corso "Scaduto" torna "Assegnato"
    if (ass.stato === 'Scaduto' && giorno(ass.dataScadenza) >= giorno(new Date())) {
      ass.stato = 'Assegnato';
    }
    await ass.save();
    return ass.populate(['corso', 'dipendente']);
  }

  async completa(id: string, user: User) {
    await this.aggiornaScadute();
    const ass = await AssegnazioneModel.findOne({ _id: id, ...this.filtroPerUtente(user) });
    if (!ass) throw new NotFoundError('Assegnazione non trovata');
    if (ass.stato !== 'Assegnato' && ass.stato !== 'Scaduto') {
      throw new BadRequestError(`Un'assegnazione in stato ${ass.stato} non si può completare`);
    }

    const adesso = new Date();
    if (giorno(adesso) < giorno(ass.dataAssegnazione)) {
      throw new BadRequestError('La data di completamento non può essere precedente alla data di assegnazione');
    }
    ass.stato = 'Completato';
    ass.dataCompletamento = adesso;
    await ass.save();
    return ass.populate(['corso', 'dipendente']);
  }

  async annulla(id: string) {
    const ass = await AssegnazioneModel.findById(id);
    if (!ass) throw new NotFoundError('Assegnazione non trovata');
    if (ass.stato === 'Completato' || ass.stato === 'Annullato') {
      throw new BadRequestError(`Un'assegnazione in stato ${ass.stato} non si può annullare`);
    }
    ass.stato = 'Annullato';
    await ass.save();
    return ass.populate(['corso', 'dipendente']);
  }

  async remove(id: string) {
    return AssegnazioneModel.findByIdAndDelete(id);
  }
}

export default new AssegnazioneService();
